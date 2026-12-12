import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[var(--color-surface-muted)] text-[var(--color-ink-muted)]">
        <Compass className="h-6 w-6" />
      </div>
      <h1 className="mt-4 text-4xl font-normal text-[var(--color-ink)]">Page not found</h1>
      <p className="mt-2 max-w-md text-sm text-[var(--color-ink-muted)]">
        The item or page you are looking for may have been moved or is no longer available.
      </p>
      <div className="mt-6 flex items-center gap-3">
        <Link href="/products">
          <Button>Browse Products</Button>
        </Link>
        <Link href="/">
          <Button variant="outline">Return Home</Button>
        </Link>
      </div>
    </div>
  );
}
