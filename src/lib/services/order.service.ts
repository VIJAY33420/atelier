import crypto from "crypto";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Order, type IOrder } from "@/models/Order";
import { Product } from "@/models/Product";
import { RevenueEntry } from "@/models/RevenueEntry";
import { User } from "@/models/User";
import {
  validateTransition,
  type OrderStatus,
  type UserRole,
} from "@/lib/order-status";
import { calculateShippingFee } from "@/lib/utils";
import { ServiceError } from "@/lib/services/errors";
import type { OrderDTO, PaginatedResult } from "@/types";
import type { ShippingAddressInput } from "@/lib/validations/checkout";

function generateOrderNumber(): string {
  const now = new Date();
  const datePart = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(
    now.getDate()
  ).padStart(2, "0")}`;
  const randomPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `ATL-${datePart}-${randomPart}`;
}

export function serializeOrder(doc: IOrder | (Record<string, unknown> & { _id: unknown })): OrderDTO {
  const raw = doc as unknown as Record<string, unknown>;
  const rawUser = raw.user as Record<string, unknown> | string;

  const user =
    rawUser && typeof rawUser === "object" && "_id" in rawUser
      ? {
          _id: String(rawUser._id),
          name: String(rawUser.name || "Customer"),
          email: String(rawUser.email || ""),
        }
      : String(rawUser);

  const items = Array.isArray(raw.items)
    ? raw.items.map((item: Record<string, unknown>) => ({
        product: String(item.product),
        name: String(item.name),
        price: Number(item.price),
        image: String(item.image || ""),
        variant: String(item.variant),
        quantity: Number(item.quantity),
      }))
    : [];

  const statusHistory = Array.isArray(raw.statusHistory)
    ? raw.statusHistory.map((h: Record<string, unknown>) => ({
        status: h.status as OrderStatus,
        reason: h.reason ? String(h.reason) : undefined,
        changedBy: h.changedBy ? String(h.changedBy) : undefined,
        changedByRole: h.changedByRole as UserRole | undefined,
        timestamp: h.timestamp ? new Date(String(h.timestamp)).toISOString() : new Date().toISOString(),
      }))
    : [];

  const addr = (raw.shippingAddress || {}) as Record<string, unknown>;

  return {
    _id: String(raw._id),
    orderNumber: String(raw.orderNumber),
    user,
    items,
    shippingAddress: {
      fullName: String(addr.fullName || ""),
      phone: String(addr.phone || ""),
      addressLine: String(addr.addressLine || ""),
      city: String(addr.city || ""),
      state: String(addr.state || ""),
      pincode: String(addr.pincode || ""),
    },
    subtotal: Number(raw.subtotal),
    shippingFee: Number(raw.shippingFee),
    total: Number(raw.total),
    paymentMethod: "COD",
    status: raw.status as OrderStatus,
    statusHistory,
    deliveredAt: raw.deliveredAt ? new Date(String(raw.deliveredAt)).toISOString() : null,
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: raw.updatedAt ? new Date(String(raw.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

function isTransactionUnsupportedError(err: unknown): boolean {
  const message = err instanceof Error ? err.message : String(err);
  return (
    message.includes("Transaction numbers are only allowed on a replica set") ||
    message.includes("replica set") ||
    message.includes("Transaction")
  );
}

async function executePlaceOrder(
  userId: string,
  shippingAddress: ShippingAddressInput,
  session: mongoose.ClientSession | null
): Promise<OrderDTO> {
  const cartQuery = Cart.findOne({ user: userId });
  if (session) cartQuery.session(session);
  const cart = await cartQuery;

  if (!cart || cart.items.length === 0) {
    throw new ServiceError("Your cart is empty. Add items before placing an order.", 400);
  }

  const productIds = cart.items.map((item) => item.product);
  const productsQuery = Product.find({ _id: { $in: productIds } });
  if (session) productsQuery.session(session);
  const products = await productsQuery;
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const orderItems: Array<{
    product: mongoose.Types.ObjectId;
    name: string;
    price: number;
    image: string;
    variant: string;
    quantity: number;
  }> = [];

  let subtotal = 0;

  for (const cartItem of cart.items) {
    const product = productMap.get(String(cartItem.product));
    if (!product || !product.isActive) {
      throw new ServiceError("One or more items in your cart are no longer available.", 400);
    }
    if (cartItem.quantity < 1) {
      throw new ServiceError(`Invalid quantity for ${product.name}.`, 400);
    }
    if (product.stock < cartItem.quantity) {
      throw new ServiceError(
        `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
        409
      );
    }

    const lineTotal = product.price * cartItem.quantity;
    subtotal += lineTotal;

    orderItems.push({
      product: product._id,
      name: product.name,
      price: product.price,
      image: product.images[0] || "",
      variant: cartItem.variant,
      quantity: cartItem.quantity,
    });
  }

  const decremented: Array<{ productId: mongoose.Types.ObjectId; quantity: number }> = [];

  try {
    for (const item of orderItems) {
      const updated = await Product.findOneAndUpdate(
        {
          _id: item.product,
          isActive: true,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity, salesCount: item.quantity },
        },
        { new: true, session: session ?? undefined }
      );

      if (!updated) {
        throw new ServiceError(
          `Insufficient stock for ${item.name}. Please review your cart.`,
          409
        );
      }

      decremented.push({ productId: item.product, quantity: item.quantity });
    }

    const shippingFee = calculateShippingFee(subtotal);
    const total = subtotal + shippingFee;

    const orderDocs = await Order.create(
      [
        {
          orderNumber: generateOrderNumber(),
          user: new mongoose.Types.ObjectId(userId),
          items: orderItems,
          shippingAddress,
          subtotal,
          shippingFee,
          total,
          paymentMethod: "COD",
          status: "PENDING",
          statusHistory: [
            {
              status: "PENDING",
              reason: "Order placed via Cash on Delivery",
              changedBy: new mongoose.Types.ObjectId(userId),
              changedByRole: "USER",
              timestamp: new Date(),
            },
          ],
        },
      ],
      session ? { session } : undefined
    );

    await Cart.updateOne(
      { user: userId },
      { $set: { items: [] } },
      session ? { session } : undefined
    );

    return serializeOrder(orderDocs[0]);
  } catch (err) {
    // Compensating rollback when running without a MongoDB replica set transaction
    if (!session && decremented.length > 0) {
      for (const dec of decremented) {
        await Product.updateOne(
          { _id: dec.productId },
          { $inc: { stock: dec.quantity, salesCount: -dec.quantity } }
        );
      }
    }
    throw err;
  }
}

export async function placeOrderFromUserCart(
  userId: string,
  shippingAddress: ShippingAddressInput
): Promise<OrderDTO> {
  await connectDB();

  const session = await mongoose.startSession();
  try {
    let createdOrder: OrderDTO | null = null;
    await session.withTransaction(async () => {
      createdOrder = await executePlaceOrder(userId, shippingAddress, session);
    });
    if (!createdOrder) {
      throw new ServiceError("Failed to place order.", 500);
    }
    return createdOrder;
  } catch (err) {
    if (err instanceof ServiceError) throw err;
    if (isTransactionUnsupportedError(err)) {
      return executePlaceOrder(userId, shippingAddress, null);
    }
    throw err;
  } finally {
    await session.endSession();
  }
}

export async function getUserOrders(
  userId: string,
  page = 1,
  limit = 10
): Promise<PaginatedResult<OrderDTO>> {
  await connectDB();

  const safePage = Math.max(1, page);
  const safeLimit = Math.min(50, Math.max(1, limit));
  const skip = (safePage - 1) * safeLimit;

  const [docs, total] = await Promise.all([
    Order.find({ user: userId }).sort({ createdAt: -1 }).skip(skip).limit(safeLimit).lean(),
    Order.countDocuments({ user: userId }),
  ]);

  return {
    items: docs.map((d) => serializeOrder(d as Record<string, unknown> & { _id: unknown })),
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit),
  };
}

export async function getAllOrdersAdmin(params: {
  status?: string;
  search?: string;
  page?: number;
  limit?: number;
}): Promise<PaginatedResult<OrderDTO>> {
  await connectDB();

  const page = Math.max(1, params.page || 1);
  const limit = Math.min(50, Math.max(1, params.limit || 12));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};

  if (params.status && params.status !== "ALL") {
    query.status = params.status;
  }

  if (params.search && params.search.trim()) {
    const trimmed = params.search.trim();
    const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");

    const matchingUsers = await User.find({ email: regex }).select("_id").lean();
    const userIds = matchingUsers.map((u) => u._id);

    query.$or = [{ orderNumber: regex }, ...(userIds.length > 0 ? [{ user: { $in: userIds } }] : [])];
  }

  const [docs, total] = await Promise.all([
    Order.find(query)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Order.countDocuments(query),
  ]);

  return {
    items: docs.map((d) => serializeOrder(d as Record<string, unknown> & { _id: unknown })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getOrderById(
  orderId: string,
  requesterId: string,
  requesterRole: UserRole
): Promise<OrderDTO> {
  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Order not found", 404);
  }
  await connectDB();

  const order = await Order.findById(orderId).populate("user", "name email").lean();
  if (!order) {
    throw new ServiceError("Order not found", 404);
  }

  const rawUser = order.user as unknown as { _id?: mongoose.Types.ObjectId } | mongoose.Types.ObjectId;
  const ownerId =
    rawUser && typeof rawUser === "object" && "_id" in rawUser
      ? String(rawUser._id)
      : String(rawUser);

  if (requesterRole !== "ADMIN" && ownerId !== requesterId) {
    throw new ServiceError("You are not authorized to view this order.", 403);
  }

  return serializeOrder(order as Record<string, unknown> & { _id: unknown });
}

export async function transitionOrderStatus(params: {
  orderId: string;
  toStatus: OrderStatus;
  actorId: string;
  actorRole: UserRole;
  reason?: string;
}): Promise<OrderDTO> {
  const { orderId, toStatus, actorId, actorRole, reason } = params;

  if (!mongoose.Types.ObjectId.isValid(orderId)) {
    throw new ServiceError("Order not found", 404);
  }
  await connectDB();

  const existing = await Order.findById(orderId);
  if (!existing) {
    throw new ServiceError("Order not found", 404);
  }

  if (actorRole !== "ADMIN" && String(existing.user) !== actorId) {
    throw new ServiceError("You are not authorized to modify this order.", 403);
  }

  const check = validateTransition({
    from: existing.status,
    to: toStatus,
    role: actorRole,
    reason,
    deliveredAt: existing.deliveredAt,
  });

  if (!check.valid) {
    const statusCode = check.error.includes("not permitted") ? 403 : 400;
    throw new ServiceError(check.error, statusCode);
  }

  const now = new Date();
  const updateSet: Record<string, unknown> = { status: toStatus };
  if (check.rule.setsDeliveredAt) {
    updateSet.deliveredAt = now;
  }

  const updated = await Order.findOneAndUpdate(
    { _id: orderId, status: existing.status },
    {
      $set: updateSet,
      $push: {
        statusHistory: {
          status: toStatus,
          reason: reason?.trim() || undefined,
          changedBy: new mongoose.Types.ObjectId(actorId),
          changedByRole: actorRole,
          timestamp: now,
        },
      },
    },
    { new: true }
  ).populate("user", "name email");

  if (!updated) {
    throw new ServiceError(
      "Order status was modified by another request. Please refresh and try again.",
      409
    );
  }

  if (check.rule.restoresStock) {
    for (const item of updated.items) {
      await Product.updateOne(
        { _id: item.product },
        [
          {
            $set: {
              stock: { $add: ["$stock", item.quantity] },
              salesCount: { $max: [0, { $subtract: ["$salesCount", item.quantity] }] },
            },
          },
        ]
      );
    }
  }

  if (toStatus === "DELIVERED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "SALE" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "SALE",
          amount: updated.total,
        },
      },
      { upsert: true }
    );
  } else if (toStatus === "RETURNED") {
    await RevenueEntry.updateOne(
      { order: updated._id, type: "REFUND" },
      {
        $setOnInsert: {
          order: updated._id,
          type: "REFUND",
          amount: -updated.total,
        },
      },
      { upsert: true }
    );
  }

  return serializeOrder(updated);
}
