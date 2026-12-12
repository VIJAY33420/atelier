import { ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function GlobalLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <ProductGridSkeleton count={8} />
    </div>
  );
}
