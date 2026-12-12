import mongoose from "mongoose";
import { connectDB, isDatabaseConfigured } from "@/lib/mongodb";
import { Order } from "@/models/Order";
import { Product } from "@/models/Product";
import { Review, type IReview } from "@/models/Review";
import { ServiceError } from "@/lib/services/errors";
import type { UserRole } from "@/lib/order-status";
import type { ReviewDTO } from "@/types";
import type { ReviewInput } from "@/lib/validations/review";

export function serializeReview(
  doc: IReview | (Record<string, unknown> & { _id: unknown })
): ReviewDTO {
  const raw = doc as unknown as Record<string, unknown>;
  const rawUser = raw.user as Record<string, unknown> | undefined;

  return {
    _id: String(raw._id),
    product: String(raw.product),
    user: {
      _id: rawUser && "_id" in rawUser ? String(rawUser._id) : String(raw.user),
      name: rawUser?.name ? String(rawUser.name) : "Verified Customer",
      image: rawUser?.image ? String(rawUser.image) : undefined,
    },
    rating: Number(raw.rating),
    comment: String(raw.comment),
    verifiedPurchase: Boolean(raw.verifiedPurchase ?? true),
    createdAt: raw.createdAt ? new Date(String(raw.createdAt)).toISOString() : new Date().toISOString(),
    updatedAt: raw.updatedAt ? new Date(String(raw.updatedAt)).toISOString() : new Date().toISOString(),
  };
}

export async function recalculateProductRating(productId: string): Promise<void> {
  await connectDB();
  const objectId = new mongoose.Types.ObjectId(productId);

  const stats = await Review.aggregate([
    { $match: { product: objectId } },
    {
      $group: {
        _id: "$product",
        avgRating: { $avg: "$rating" },
        numReviews: { $sum: 1 },
      },
    },
  ]);

  if (stats.length === 0) {
    await Product.updateOne({ _id: objectId }, { $set: { rating: 0, numReviews: 0 } });
  } else {
    const rounded = Math.round(Number(stats[0].avgRating) * 10) / 10;
    await Product.updateOne(
      { _id: objectId },
      { $set: { rating: rounded, numReviews: Number(stats[0].numReviews) } }
    );
  }
}

export async function getProductReviews(productId: string): Promise<ReviewDTO[]> {
  if (!isDatabaseConfigured() || !mongoose.Types.ObjectId.isValid(productId)) {
    return [];
  }
  await connectDB();

  const reviews = await Review.find({ product: productId })
    .populate("user", "name image")
    .sort({ createdAt: -1 })
    .lean();

  return reviews.map((r) => serializeReview(r as Record<string, unknown> & { _id: unknown }));
}

export async function getUserReviewEligibility(
  userId: string,
  productId: string
): Promise<{
  hasDeliveredPurchase: boolean;
  existingReview: ReviewDTO | null;
}> {
  if (!isDatabaseConfigured() || !mongoose.Types.ObjectId.isValid(productId)) {
    return { hasDeliveredPurchase: false, existingReview: null };
  }
  await connectDB();

  const [deliveredOrder, existing] = await Promise.all([
    Order.exists({
      user: userId,
      status: "DELIVERED",
      "items.product": productId,
    }),
    Review.findOne({ product: productId, user: userId }).populate("user", "name image").lean(),
  ]);

  return {
    hasDeliveredPurchase: Boolean(deliveredOrder),
    existingReview: existing
      ? serializeReview(existing as Record<string, unknown> & { _id: unknown })
      : null,
  };
}

export async function createReview(
  userId: string,
  productId: string,
  input: ReviewInput
): Promise<ReviewDTO> {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ServiceError("Product not found", 404);
  }
  await connectDB();

  const productExists = await Product.exists({ _id: productId });
  if (!productExists) {
    throw new ServiceError("Product not found", 404);
  }

  const deliveredOrder = await Order.exists({
    user: userId,
    status: "DELIVERED",
    "items.product": productId,
  });

  if (!deliveredOrder) {
    throw new ServiceError(
      "Only customers with a delivered order containing this product can leave a review.",
      403
    );
  }

  const existing = await Review.exists({ product: productId, user: userId });
  if (existing) {
    throw new ServiceError("You have already reviewed this product. Edit your review instead.", 409);
  }

  const created = await Review.create({
    product: productId,
    user: userId,
    rating: input.rating,
    comment: input.comment.trim(),
    verifiedPurchase: true,
  });

  await recalculateProductRating(productId);

  const populated = await Review.findById(created._id).populate("user", "name image").lean();
  return serializeReview(populated as Record<string, unknown> & { _id: unknown });
}

export async function updateReview(
  userId: string,
  reviewId: string,
  input: ReviewInput
): Promise<ReviewDTO> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Review not found", 404);
  }
  await connectDB();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found", 404);
  }

  if (String(review.user) !== userId) {
    throw new ServiceError("You can only edit your own review.", 403);
  }

  review.rating = input.rating;
  review.comment = input.comment.trim();
  await review.save();

  await recalculateProductRating(String(review.product));

  const populated = await Review.findById(review._id).populate("user", "name image").lean();
  return serializeReview(populated as Record<string, unknown> & { _id: unknown });
}

export async function deleteReview(
  actorId: string,
  actorRole: UserRole,
  reviewId: string
): Promise<{ productId: string }> {
  if (!mongoose.Types.ObjectId.isValid(reviewId)) {
    throw new ServiceError("Review not found", 404);
  }
  await connectDB();

  const review = await Review.findById(reviewId);
  if (!review) {
    throw new ServiceError("Review not found", 404);
  }

  if (actorRole !== "ADMIN" && String(review.user) !== actorId) {
    throw new ServiceError("You can only delete your own review.", 403);
  }

  const productId = String(review.product);
  await Review.deleteOne({ _id: reviewId });
  await recalculateProductRating(productId);

  return { productId };
}
