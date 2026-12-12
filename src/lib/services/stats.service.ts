import { connectDB } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import { getRevenueDateRanges } from "@/lib/date-ranges";
import { serializeOrder } from "@/lib/services/order.service";
import { serializeProduct } from "@/lib/services/product.service";
import type { OrderDTO, ProductDTO } from "@/types";

export interface AdminStatsDTO {
  orders: {
    total: number;
    pending: number;
    confirmed: number;
    shipped: number;
    delivered: number;
    cancelled: number;
    rejected: number;
    returnRequested: number;
    returned: number;
    returnRejected: number;
  };
  catalog: {
    totalProducts: number;
    activeProducts: number;
    lowStockCount: number;
    outOfStockCount: number;
  };
  customers: {
    totalCustomers: number;
  };
  revenue: {
    today: number;
    yesterday: number;
    thisWeek: number;
    lastWeek: number;
    thisMonth: number;
    allTimeNet: number;
  };
  lowStockProducts: ProductDTO[];
  recentOrders: OrderDTO[];
}

export async function getAdminDashboardStats(): Promise<AdminStatsDTO> {
  await connectDB();

  const ranges = getRevenueDateRanges();

  const [
    statusCountsAgg,
    totalProducts,
    activeProducts,
    lowStockProductsDocs,
    outOfStockCount,
    totalCustomers,
    recentOrderDocs,
    revenueAgg,
  ] = await Promise.all([
    Order.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    Product.countDocuments({}),
    Product.countDocuments({ isActive: true }),
    Product.find({ isActive: true, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .lean(),
    Product.countDocuments({ isActive: true, stock: 0 }),
    User.countDocuments({ role: "USER" }),
    Order.find({}).populate("user", "name email").sort({ createdAt: -1 }).limit(6).lean(),
    RevenueEntry.aggregate([
      {
        $facet: {
          today: [
            { $match: { createdAt: { $gte: ranges.today.start, $lt: ranges.today.end } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          yesterday: [
            { $match: { createdAt: { $gte: ranges.yesterday.start, $lt: ranges.yesterday.end } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisWeek: [
            { $match: { createdAt: { $gte: ranges.thisWeek.start, $lt: ranges.thisWeek.end } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          lastWeek: [
            { $match: { createdAt: { $gte: ranges.lastWeek.start, $lt: ranges.lastWeek.end } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          thisMonth: [
            { $match: { createdAt: { $gte: ranges.thisMonth.start, $lt: ranges.thisMonth.end } } },
            { $group: { _id: null, total: { $sum: "$amount" } } },
          ],
          allTimeNet: [{ $group: { _id: null, total: { $sum: "$amount" } } }],
        },
      },
    ]),
  ]);

  const countsByStatus: Record<string, number> = {};
  let totalOrders = 0;
  for (const row of statusCountsAgg) {
    const count = Number(row.count);
    countsByStatus[String(row._id)] = count;
    totalOrders += count;
  }

  const revFacet = revenueAgg[0] || {};
  const extractFacetTotal = (arr?: Array<{ total?: number }>) =>
    arr && arr.length > 0 ? Number(arr[0].total ?? 0) : 0;

  return {
    orders: {
      total: totalOrders,
      pending: countsByStatus.PENDING ?? 0,
      confirmed: countsByStatus.CONFIRMED ?? 0,
      shipped: countsByStatus.SHIPPED ?? 0,
      delivered: countsByStatus.DELIVERED ?? 0,
      cancelled: countsByStatus.CANCELLED ?? 0,
      rejected: countsByStatus.REJECTED ?? 0,
      returnRequested: countsByStatus.RETURN_REQUESTED ?? 0,
      returned: countsByStatus.RETURNED ?? 0,
      returnRejected: countsByStatus.RETURN_REJECTED ?? 0,
    },
    catalog: {
      totalProducts,
      activeProducts,
      lowStockCount: lowStockProductsDocs.length,
      outOfStockCount,
    },
    customers: {
      totalCustomers,
    },
    revenue: {
      today: extractFacetTotal(revFacet.today),
      yesterday: extractFacetTotal(revFacet.yesterday),
      thisWeek: extractFacetTotal(revFacet.thisWeek),
      lastWeek: extractFacetTotal(revFacet.lastWeek),
      thisMonth: extractFacetTotal(revFacet.thisMonth),
      allTimeNet: extractFacetTotal(revFacet.allTimeNet),
    },
    lowStockProducts: lowStockProductsDocs.map((p) =>
      serializeProduct(p as Record<string, unknown> & { _id: unknown })
    ),
    recentOrders: recentOrderDocs.map((o) =>
      serializeOrder(o as Record<string, unknown> & { _id: unknown })
    ),
  };
}
