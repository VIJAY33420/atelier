"use server";

import { revalidatePath } from "next/cache";
import { requireAuth } from "@/lib/auth-helpers";
import { reviewSchema } from "@/lib/validations/review";
import {
  createReview,
  deleteReview,
  updateReview,
} from "@/lib/services/review.service";
import { toSafeErrorMessage } from "@/lib/services/errors";
import type { ActionResult } from "@/actions/auth.actions";
import type { ReviewDTO } from "@/types";

export async function createReviewAction(
  productId: string,
  input: unknown
): Promise<ActionResult<ReviewDTO>> {
  const user = await requireAuth(`/products/${productId}`);
  const parsed = reviewSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your rating and comment.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const review = await createReview(user.id, productId, parsed.data);
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Thank you for your review!", data: review };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}

export async function updateReviewAction(
  productId: string,
  reviewId: string,
  input: unknown
): Promise<ActionResult<ReviewDTO>> {
  const user = await requireAuth(`/products/${productId}`);
  const parsed = reviewSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Please check your rating and comment.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const review = await updateReview(user.id, reviewId, parsed.data);
    revalidatePath(`/products/${productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review updated.", data: review };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}

export async function deleteReviewAction(
  reviewId: string,
  productPathId?: string
): Promise<ActionResult> {
  const user = await requireAuth();

  try {
    const { productId } = await deleteReview(user.id, user.role, reviewId);
    revalidatePath(`/products/${productPathId || productId}`);
    revalidatePath("/products");
    revalidatePath("/admin/reviews");
    return { success: true, message: "Review deleted." };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}
