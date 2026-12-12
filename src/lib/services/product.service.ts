import mongoose from "mongoose";
import { connectDB, isDatabaseConfigured } from "@/lib/mongodb";
import { Product, type IProduct } from "@/models/Product";
import { Order } from "@/models/Order";
import { ServiceError } from "@/lib/services/errors";
import { slugify } from "@/lib/utils";
import type { PaginatedResult, ProductDTO } from "@/types";
import type { ProductInput, ProductPatchInput } from "@/lib/validations/product";

export interface ProductQueryFilters {
  search?: string;
  page?: number;
  limit?: number;
  sort?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  featured?: boolean;
  includeInactive?: boolean;
}

export function serializeProduct(doc: IProduct | (Record<string, unknown> & { _id: unknown })): ProductDTO {
  const raw = doc as unknown as Record<string, unknown>;
  return {
    _id: String(raw._id),
    name: String(raw.name),
    description: String(raw.description),
    price: Number(raw.price),
    stock: Number(raw.stock),
    category: String(raw.category),
    subCategory: String(raw.subCategory),
    brand: String(raw.brand),
    images: Array.isArray(raw.images) ? raw.images.map(String) : [],
    variants: Array.isArray(raw.variants) ? raw.variants.map(String) : ["Standard"],
    rating: Number(raw.rating ?? 0),
    numReviews: Number(raw.numReviews ?? 0),
    isActive: Boolean(raw.isActive ?? true),
    isFeatured: Boolean(raw.isFeatured ?? false),
    salesCount: Number(raw.salesCount ?? 0),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : undefined,
    updatedAt: raw.updatedAt ? new Date(String(raw.updatedAt)).toISOString() : undefined,
  };
}

export async function listProducts(
  filters: ProductQueryFilters = {}
): Promise<PaginatedResult<ProductDTO>> {
  if (!isDatabaseConfigured()) {
    return { items: [], total: 0, page: 1, limit: 12, totalPages: 0 };
  }

  await connectDB();

  const page = Math.max(1, Math.floor(filters.page || 1));
  const limit = Math.min(48, Math.max(1, Math.floor(filters.limit || 12)));
  const skip = (page - 1) * limit;

  const query: Record<string, unknown> = {};

  if (!filters.includeInactive) {
    query.isActive = true;
  }

  if (filters.search && filters.search.trim()) {
    const escaped = filters.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    query.$or = [
      { name: regex },
      { description: regex },
      { brand: regex },
      { category: regex },
      { subCategory: regex },
    ];
  }

  if (filters.category && filters.category !== "all") {
    const escapedCat = filters.category.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.category = new RegExp(`^${escapedCat}$`, "i");
  }

  if (filters.subCategory && filters.subCategory !== "all") {
    const escapedSub = filters.subCategory.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.subCategory = new RegExp(`^${escapedSub}$`, "i");
  }

  if (filters.brand && filters.brand !== "all") {
    const escapedBrand = filters.brand.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    query.brand = new RegExp(`^${escapedBrand}$`, "i");
  }

  if (filters.featured) {
    query.isFeatured = true;
  }

  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    const priceQuery: Record<string, number> = {};
    if (filters.minPrice !== undefined && !Number.isNaN(filters.minPrice)) {
      priceQuery.$gte = Math.max(0, filters.minPrice);
    }
    if (filters.maxPrice !== undefined && !Number.isNaN(filters.maxPrice)) {
      priceQuery.$lte = Math.max(0, filters.maxPrice);
    }
    if (Object.keys(priceQuery).length > 0) {
      query.price = priceQuery;
    }
  }

  let sortStage: Record<string, 1 | -1> = { createdAt: -1 };
  switch (filters.sort) {
    case "price_asc":
    case "price-asc":
      sortStage = { price: 1, createdAt: -1 };
      break;
    case "price_desc":
    case "price-desc":
      sortStage = { price: -1, createdAt: -1 };
      break;
    case "rating":
      sortStage = { rating: -1, numReviews: -1 };
      break;
    case "bestselling":
      sortStage = { salesCount: -1, rating: -1 };
      break;
    case "newest":
    default:
      sortStage = { createdAt: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(query).sort(sortStage).skip(skip).limit(limit).lean(),
    Product.countDocuments(query),
  ]);

  return {
    items: docs.map((d) => serializeProduct(d as Record<string, unknown> & { _id: unknown })),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export async function getProductFacets() {
  if (!isDatabaseConfigured()) {
    return { categories: [] as string[], subCategories: [] as string[], brands: [] as string[] };
  }
  await connectDB();

  const [categories, subCategories, brands] = await Promise.all([
    Product.distinct("category", { isActive: true }),
    Product.distinct("subCategory", { isActive: true }),
    Product.distinct("brand", { isActive: true }),
  ]);

  return {
    categories: (categories as string[]).sort(),
    subCategories: (subCategories as string[]).sort(),
    brands: (brands as string[]).sort(),
  };
}

export async function getCategoryTree(): Promise<
  Array<{
    category: string;
    slug: string;
    productCount: number;
    image: string;
    subCategories: Array<{ name: string; slug: string; productCount: number }>;
  }>
> {
  if (!isDatabaseConfigured()) return [];
  await connectDB();

  const agg = await Product.aggregate([
    { $match: { isActive: true } },
    {
      $group: {
        _id: { category: "$category", subCategory: "$subCategory" },
        count: { $sum: 1 },
        sampleImage: { $first: { $arrayElemAt: ["$images", 0] } },
      },
    },
    { $sort: { "_id.category": 1, "_id.subCategory": 1 } },
  ]);

  const map = new Map<
    string,
    {
      category: string;
      slug: string;
      productCount: number;
      image: string;
      subCategories: Array<{ name: string; slug: string; productCount: number }>;
    }
  >();

  for (const row of agg) {
    const cat = String(row._id.category);
    const sub = String(row._id.subCategory);
    const count = Number(row.count);
    const existing = map.get(cat);
    if (!existing) {
      map.set(cat, {
        category: cat,
        slug: slugify(cat),
        productCount: count,
        image: String(row.sampleImage || ""),
        subCategories: [{ name: sub, slug: slugify(sub), productCount: count }],
      });
    } else {
      existing.productCount += count;
      existing.subCategories.push({ name: sub, slug: slugify(sub), productCount: count });
    }
  }

  return Array.from(map.values());
}

export async function getProductById(
  id: string,
  options: { includeInactive?: boolean } = {}
): Promise<ProductDTO> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Product not found", 404);
  }
  await connectDB();

  const query: Record<string, unknown> = { _id: id };
  if (!options.includeInactive) {
    query.isActive = true;
  }

  const product = await Product.findOne(query).lean();
  if (!product) {
    throw new ServiceError("Product not found", 404);
  }

  return serializeProduct(product as Record<string, unknown> & { _id: unknown });
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  if (!isDatabaseConfigured()) return [];
  await connectDB();

  const docs = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .sort({ rating: -1, salesCount: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d as Record<string, unknown> & { _id: unknown }));
}

export async function getStorefrontHighlights(): Promise<{
  featured: ProductDTO[];
  newArrivals: ProductDTO[];
  bestSellers: ProductDTO[];
  recommended: ProductDTO[];
}> {
  if (!isDatabaseConfigured()) {
    return { featured: [], newArrivals: [], bestSellers: [], recommended: [] };
  }
  await connectDB();

  const [featured, newArrivals, bestSellers, recommended] = await Promise.all([
    Product.find({ isActive: true, isFeatured: true }).sort({ rating: -1 }).limit(4).lean(),
    Product.find({ isActive: true }).sort({ createdAt: -1 }).limit(4).lean(),
    Product.find({ isActive: true }).sort({ salesCount: -1, rating: -1 }).limit(4).lean(),
    Product.find({ isActive: true, stock: { $gt: 0 } })
      .sort({ rating: -1, numReviews: -1 })
      .limit(4)
      .lean(),
  ]);

  const mapList = (arr: unknown[]) =>
    arr.map((d) => serializeProduct(d as Record<string, unknown> & { _id: unknown }));

  return {
    featured: mapList(featured),
    newArrivals: mapList(newArrivals),
    bestSellers: mapList(bestSellers),
    recommended: mapList(recommended),
  };
}

export async function getAllActiveProductIds(): Promise<string[]> {
  if (!isDatabaseConfigured()) return [];
  await connectDB();
  const docs = await Product.find({ isActive: true }).select("_id").limit(100).lean();
  return docs.map((d) => String(d._id));
}

export async function createProduct(input: ProductInput): Promise<ProductDTO> {
  await connectDB();
  const created = await Product.create({
    ...input,
    rating: 0,
    numReviews: 0,
    salesCount: 0,
  });
  return serializeProduct(created);
}

export async function updateProduct(id: string, input: ProductPatchInput): Promise<ProductDTO> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectDB();

  const updated = await Product.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new ServiceError("Product not found", 404);
  }

  return serializeProduct(updated as Record<string, unknown> & { _id: unknown });
}

export async function deleteProduct(
  id: string
): Promise<{ deleted: true; softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectDB();

  const existing = await Product.findById(id);
  if (!existing) {
    throw new ServiceError("Product not found", 404);
  }

  const referencedInOrder = await Order.exists({ "items.product": id });
  if (referencedInOrder) {
    existing.isActive = false;
    await existing.save();
    return { deleted: true, softDeleted: true };
  }

  await Product.deleteOne({ _id: id });
  return { deleted: true, softDeleted: false };
}
