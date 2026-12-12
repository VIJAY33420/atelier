import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function ProductsLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-2">
        <div className="h-3 w-28 animate-pulse rounded bg-[var(--color-surface-muted)]" />
        <div className="h-10 w-56 animate-pulse rounded bg-[var(--color-surface-muted)]" />
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
