import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";
import type { CartItemInput } from "@/lib/validations/cart";

async function normalizeAndSaveCartItems(
  userId: string,
  desiredItems: Array<{ productId: string; variant: string; quantity: number }>
): Promise<CartItemDTO[]> {
  await connectDB();

  const mergedMap = new Map<string, { productId: string; variant: string; quantity: number }>();

  for (const item of desiredItems) {
    if (!mongoose.Types.ObjectId.isValid(item.productId)) continue;
    const qty = Math.max(1, Math.floor(item.quantity));
    const variant = item.variant.trim();
    if (!variant) continue;

    const key = `${item.productId}::${variant}`;
    const existing = mergedMap.get(key);
    if (existing) {
      existing.quantity += qty;
    } else {
      mergedMap.set(key, {
        productId: item.productId,
        variant,
        quantity: qty,
      });
    }
  }

  const uniqueProductIds = Array.from(
    new Set(Array.from(mergedMap.values()).map((entry) => entry.productId))
  );

  if (uniqueProductIds.length === 0) {
    await Cart.findOneAndUpdate(
      { user: userId },
      { $set: { items: [] } },
      { upsert: true, new: true }
    );
    return [];
  }

  const products = await Product.find({
    _id: { $in: uniqueProductIds },
    isActive: true,
    stock: { $gt: 0 },
  }).lean();

  const productById = new Map(products.map((p) => [String(p._id), p]));

  const sanitizedDbItems: Array<{
    product: mongoose.Types.ObjectId;
    variant: string;
    quantity: number;
  }> = [];

  const resultItems: CartItemDTO[] = [];

  for (const entry of mergedMap.values()) {
    const product = productById.get(entry.productId);
    if (!product) continue;

    const validVariant = product.variants.includes(entry.variant)
      ? entry.variant
      : product.variants[0] || "Standard";

    // Merge again in case fallback variant collided
    const cappedQty = Math.min(entry.quantity, product.stock);
    if (cappedQty < 1) continue;

    const existingResult = resultItems.find(
      (r) => r.productId === entry.productId && r.variant === validVariant
    );

    if (existingResult) {
      existingResult.quantity = Math.min(existingResult.quantity + cappedQty, product.stock);
      const dbEntry = sanitizedDbItems.find(
        (d) => String(d.product) === entry.productId && d.variant === validVariant
      );
      if (dbEntry) {
        dbEntry.quantity = existingResult.quantity;
      }
    } else {
      sanitizedDbItems.push({
        product: new mongoose.Types.ObjectId(entry.productId),
        variant: validVariant,
        quantity: cappedQty,
      });

      resultItems.push({
        productId: entry.productId,
        name: product.name,
        price: product.price,
        image: product.images[0] || "",
        variant: validVariant,
        quantity: cappedQty,
        stock: product.stock,
      });
    }
  }

  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: sanitizedDbItems } },
    { upsert: true, new: true }
  );

  return resultItems;
}

export async function getUserCart(userId: string): Promise<CartItemDTO[]> {
  await connectDB();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || !cart.items || cart.items.length === 0) {
    return [];
  }

  return normalizeAndSaveCartItems(
    userId,
    cart.items.map((item) => ({
      productId: String(item.product),
      variant: item.variant,
      quantity: item.quantity,
    }))
  );
}

export async function replaceUserCart(
  userId: string,
  items: CartItemInput[]
): Promise<CartItemDTO[]> {
  return normalizeAndSaveCartItems(userId, items);
}

export async function mergeGuestCartWithUserCart(
  userId: string,
  guestItems: CartItemInput[]
): Promise<CartItemDTO[]> {
  await connectDB();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const existingItems =
    existingCart?.items.map((item) => ({
      productId: String(item.product),
      variant: item.variant,
      quantity: item.quantity,
    })) ?? [];

  const combined = [...existingItems, ...guestItems];
  return normalizeAndSaveCartItems(userId, combined);
}

export async function clearUserCart(userId: string): Promise<void> {
  await connectDB();
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [] } },
    { upsert: true }
  );
}
