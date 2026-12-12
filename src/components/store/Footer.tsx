import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] bg-[var(--color-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded bg-[var(--color-primary)] text-[11px] font-bold text-white">
                A
              </span>
              <span className="font-display text-xl text-[var(--color-ink)]">ATELIER</span>
            </div>
            <p className="text-sm leading-relaxed text-[var(--color-ink-muted)]">
              Curated essentials across tailored apparel, architectural footwear, everyday leather goods, and handcrafted home objects.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
              Shop
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-muted)]">
              <li>
                <Link href="/products" className="hover:text-[var(--color-ink)]">
                  All Products
                </Link>
              </li>
              <li>
                <Link href="/categories/apparel" className="hover:text-[var(--color-ink)]">
                  Apparel
                </Link>
              </li>
              <li>
                <Link href="/categories/footwear" className="hover:text-[var(--color-ink)]">
                  Footwear
                </Link>
              </li>
              <li>
                <Link href="/categories/accessories" className="hover:text-[var(--color-ink)]">
                  Accessories
                </Link>
              </li>
              <li>
                <Link href="/categories/home-living" className="hover:text-[var(--color-ink)]">
                  Home &amp; Living
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
              Customer Care
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-muted)]">
              <li>
                <Link href="/orders" className="hover:text-[var(--color-ink)]">
                  Track Orders
                </Link>
              </li>
              <li>
                <Link href="/wishlist" className="hover:text-[var(--color-ink)]">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link href="/cart" className="hover:text-[var(--color-ink)]">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--color-ink)]">
                  Contact Support
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink)]">
              Company &amp; Policies
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-[var(--color-ink-muted)]">
              <li>
                <Link href="/about" className="hover:text-[var(--color-ink)]">
                  About Atelier
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[var(--color-ink)]">
                  Terms &amp; Returns Policy
                </Link>
              </li>
              <li className="text-xs text-[var(--color-ink-subtle)] pt-1">
                Cash on Delivery across India. 7-day hassle-free return requests on delivered orders.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6 text-xs text-[var(--color-ink-subtle)] sm:flex-row">
          <p>&copy; {new Date().getFullYear()} Atelier Commerce. All rights reserved.</p>
          <p>Crafted with Next.js App Router, MongoDB, Auth.js &amp; Zustand.</p>
        </div>
      </div>
    </footer>
  );
}
