import Link from "next/link";
import { BadgeCheck, Star } from "lucide-react";
import { connectDB } from "@/lib/mongodb";
import { Review } from "@/models/Review";
import { AdminDeleteReviewButton } from "@/components/admin/AdminDeleteReviewButton";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await connectDB();
  const reviews = await Review.find({})
    .populate("user", "name email")
    .populate("product", "name")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Moderation
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Customer Reviews</h1>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
          All verified purchase reviews across the catalog.
        </p>
      </div>

      <div className="space-y-3">
        {reviews.length === 0 ? (
          <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-10 text-center text-sm text-[var(--color-ink-muted)]">
            No customer reviews submitted yet.
          </div>
        ) : (
          reviews.map((review) => {
            const productObj = review.product as unknown as { _id?: unknown; name?: string } | null;
            const userObj = review.user as unknown as { name?: string; email?: string } | null;
            const productId = productObj?._id ? String(productObj._id) : "";

            return (
              <div
                key={String(review._id)}
                className="flex flex-col justify-between gap-4 rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-5 sm:flex-row sm:items-start"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={productId ? `/products/${productId}` : "/products"}
                      className="text-sm font-semibold text-[var(--color-ink)] hover:text-[var(--color-accent)]"
                    >
                      {productObj?.name || "Product"}
                    </Link>
                    <Badge tone="success">
                      <BadgeCheck className="h-3 w-3" />
                      Verified
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600">
                      <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                      {review.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-[var(--color-ink-muted)]">{review.comment}</p>
                  <p className="text-xs text-[var(--color-ink-subtle)]">
                    By {userObj?.name || "Customer"} ({userObj?.email || ""}) ·{" "}
                    {formatDate(review.createdAt)}
                  </p>
                </div>

                <AdminDeleteReviewButton
                  reviewId={String(review._id)}
                  productId={productId}
                />
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
