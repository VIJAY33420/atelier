"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ShoppingCart,
  Store,
  Users,
  X,
} from "lucide-react";
import { useCartStore } from "@/lib/stores/cart.store";
import { cn } from "@/lib/utils";

const ADMIN_LINKS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/admin/products", label: "Products", icon: Package, exact: false },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, exact: false },
  { href: "/admin/users", label: "Users", icon: Users, exact: false },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquareText, exact: false },
];

export function AdminSidebar({
  adminName,
  adminEmail,
}: {
  adminName: string;
  adminEmail: string;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const handleLogout = async () => {
    useCartStore.getState().clearCart();
    if (typeof window !== "undefined") {
      sessionStorage.removeItem("atelier-cart-synced-user");
    }
    await signOut({ callbackUrl: "/" });
  };

  const navContent = (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 py-5">
          <Link href="/admin" className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[var(--color-primary)] text-xs font-bold text-white">
              A
            </span>
            <div>
              <span className="block font-display text-xl leading-none text-[var(--color-ink)]">
                ATELIER
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-[var(--color-accent)]">
                Admin Console
              </span>
            </div>
          </Link>
        </div>

        <nav className="space-y-1 p-3" aria-label="Admin navigation">
          {ADMIN_LINKS.map((link) => {
            const Icon = link.icon;
            const active = link.exact
              ? pathname === link.href
              : pathname === link.href || pathname.startsWith(`${link.href}/`);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-[var(--radius-md)] px-3 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[var(--color-primary)] text-white"
                    : "text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[var(--color-border)] p-4">
        <div className="rounded-[var(--radius-md)] bg-[var(--color-bg)] px-3 py-2">
          <p className="truncate text-xs font-semibold text-[var(--color-ink)]">{adminName}</p>
          <p className="truncate text-[11px] text-[var(--color-ink-muted)]">{adminEmail}</p>
        </div>
        <Link
          href="/"
          className="flex items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium text-[var(--color-ink-muted)] hover:bg-[var(--color-surface-muted)] hover:text-[var(--color-ink)]"
        >
          <Store className="h-3.5 w-3.5" />
          View Storefront
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-left text-xs font-medium text-[var(--color-danger)] hover:bg-[var(--color-danger-soft)] cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Header */}
      <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3 lg:hidden">
        <Link href="/admin" className="font-display text-xl text-[var(--color-ink)]">
          ATELIER Admin
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((p) => !p)}
          aria-label="Toggle admin menu"
          className="rounded-md p-2 text-[var(--color-ink)] hover:bg-[var(--color-surface-muted)]"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-b border-[var(--color-border)] bg-[var(--color-surface)] lg:hidden">
          {navContent}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)] lg:block">
        <div className="sticky top-0 h-screen">{navContent}</div>
      </aside>
    </>
  );
}
