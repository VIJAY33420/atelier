"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BadgeCheck, Pencil, Star, Trash2 } from "lucide-react";
import { reviewSchema, type ReviewInput } from "@/lib/validations/review";
import {
  createReviewAction,
  deleteReviewAction,
  updateReviewAction,
} from "@/actions/review.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Input";
import { Badge } from "@/components/ui/Badge";
import { cn, formatDate } from "@/lib/utils";
import type { ReviewDTO } from "@/types";

interface ProductReviewsSectionProps {
  productId: string;
  averageRating: number;
  numReviews: number;
  reviews: ReviewDTO[];
}

export function ProductReviewsSection({
  productId,
  averageRating,
  numReviews,
  reviews,
}: ProductReviewsSectionProps) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const currentUserId = session?.user?.id || null;

  const [hasDeliveredPurchase, setHasDeliveredPurchase] = React.useState(false);
  const [existingUserReview, setExistingUserReview] = React.useState<ReviewDTO | null>(null);
  const [eligibilityLoaded, setEligibilityLoaded] = React.useState(false);
  const [editing, setEditing] = React.useState(false);
  const [deletingId, setDeletingId] = React.useState<string | null>(null);

  const loadEligibility = React.useCallback(async () => {
    if (status !== "authenticated") {
      setHasDeliveredPurchase(false);
      setExistingUserReview(null);
      setEligibilityLoaded(true);
      return;
    }

    try {
      const res = await fetch(`/api/products/${productId}/review-eligibility`);
      if (res.ok) {
        const data = (await res.json()) as {
          hasDeliveredPurchase: boolean;
          existingReview: ReviewDTO | null;
        };
        setHasDeliveredPurchase(data.hasDeliveredPurchase);
        setExistingUserReview(data.existingReview);
      }
    } finally {
      setEligibilityLoaded(true);
    }
  }, [productId, status]);

  React.useEffect(() => {
    loadEligibility();
  }, [loadEligibility]);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ReviewInput>({
    resolver: zodResolver(reviewSchema),
    defaultValues: {
      rating: existingUserReview?.rating ?? 5,
      comment: existingUserReview?.comment ?? "",
    },
  });

  const selectedRating = watch("rating");

  React.useEffect(() => {
    if (existingUserReview) {
      reset({
        rating: existingUserReview.rating,
        comment: existingUserReview.comment,
      });
    } else {
      reset({ rating: 5, comment: "" });
    }
  }, [existingUserReview, reset]);

  const onSubmit = async (values: ReviewInput) => {
    const res = existingUserReview
      ? await updateReviewAction(productId, existingUserReview._id, values)
      : await createReviewAction(productId, values);

    if (!res.success) {
      toast.error("Review failed", res.message);
      return;
    }

    toast.success(res.message || "Review saved");
    setEditing(false);
    await loadEligibility();
    router.refresh();
  };

  const handleDelete = async (reviewId: string) => {
    setDeletingId(reviewId);
    try {
      const res = await deleteReviewAction(reviewId, productId);
      if (!res.success) {
        toast.error("Delete failed", res.message);
        return;
      }
      toast.success("Review removed");
      setEditing(false);
      await loadEligibility();
      router.refresh();
    } finally {
      setDeletingId(null);
    }
  };

  const showCreateForm =
    eligibilityLoaded && currentUserId && hasDeliveredPurchase && !existingUserReview;
  const showEditForm =
    eligibilityLoaded && currentUserId && existingUserReview && editing;

  return (
    <section className="mt-16 border-t border-[var(--color-border)] pt-12" id="reviews">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
            Customer Feedback
          </span>
          <h2 className="mt-1 text-3xl font-normal text-[var(--color-ink)]">
            Verified Reviews
          </h2>
        </div>
        <div className="flex items-center gap-2 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5">
          <Star className="h-5 w-5 fill-amber-500 text-amber-500" />
          <span className="text-lg font-semibold text-[var(--color-ink)]">
            {averageRating > 0 ? averageRating.toFixed(1) : "—"}
          </span>
          <span className="text-sm text-[var(--color-ink-muted)]">
            / 5 ({numReviews} {numReviews === 1 ? "review" : "reviews"})
          </span>
        </div>
      </div>

      <div className="mt-8">
        {status !== "authenticated" && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm text-[var(--color-ink-muted)]">
            <Link
              href={`/login?callbackUrl=/products/${productId}`}
              className="font-semibold text-[var(--color-ink)] underline"
            >
              Sign in
            </Link>{" "}
            after receiving your delivered order to leave a verified purchase review.
          </div>
        )}

        {eligibilityLoaded && currentUserId && !hasDeliveredPurchase && !existingUserReview && (
          <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 text-sm text-[var(--color-ink-muted)]">
            Verified purchase required: you can submit a review once an order containing this product reaches{" "}
            <strong className="text-[var(--color-ink)]">DELIVERED</strong> status.
          </div>
        )}

        {(showCreateForm || showEditForm) && (
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-4 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-sans text-base font-semibold text-[var(--color-ink)]">
                {editing ? "Edit Your Review" : "Write a Verified Review"}
              </h3>
              {editing && (
                <Button type="button" variant="ghost" size="sm" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              )}
            </div>

            <div>
              <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
                Rating
              </span>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setValue("rating", star, { shouldValidate: true })}
                    className="rounded p-1 transition-transform hover:scale-110 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-6 w-6",
                        star <= selectedRating
                          ? "fill-amber-500 text-amber-500"
                          : "text-zinc-300"
                      )}
                    />
                  </button>
                ))}
              </div>
              {errors.rating && (
                <p role="alert" className="mt-1 text-xs font-medium text-[var(--color-danger)]">
                  {errors.rating.message}
                </p>
              )}
            </div>

            <Textarea
              label="Your Review"
              placeholder="Share details on fit, materials, craftsmanship, or everyday use..."
              error={errors.comment?.message}
              {...register("comment")}
            />

            <Button type="submit" loading={isSubmitting}>
              {editing ? "Save Changes" : "Publish Review"}
            </Button>
          </form>
        )}
      </div>

      <div className="mt-8 space-y-4">
        {reviews.length === 0 ? (
          <p className="text-sm text-[var(--color-ink-muted)]">
            No reviews yet. Be the first verified customer to review this item.
          </p>
        ) : (
          reviews.map((review) => {
            const isOwner = currentUserId === review.user._id;
            return (
              <article
                key={review._id}
                className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--color-ink)]">
                        {review.user.name}
                      </span>
                      {review.verifiedPurchase && (
                        <Badge tone="success">
                          <BadgeCheck className="h-3 w-3" />
                          Verified Purchase
                        </Badge>
                      )}
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={cn(
                              "h-3.5 w-3.5",
                              star <= review.rating
                                ? "fill-amber-500 text-amber-500"
                                : "text-zinc-300"
                            )}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-[var(--color-ink-subtle)]">
                        {formatDate(review.createdAt)}
                      </span>
                    </div>
                  </div>

                  {isOwner && (
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setEditing(true)}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        loading={deletingId === review._id}
                        onClick={() => handleDelete(review._id)}
                        className="text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </Button>
                    </div>
                  )}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-ink-muted)]">
                  {review.comment}
                </p>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
