import Link from "next/link";
import { requireAuth } from "@/lib/auth-helpers";
import { ProfileForm } from "@/components/account/ProfileForm";
import { Badge } from "@/components/ui/Badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const user = await requireAuth("/profile");

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div className="border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Account
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Your Profile</h1>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <div>
              <CardTitle>Personal Details</CardTitle>
              <CardDescription>Manage your account display name and role access.</CardDescription>
            </div>
            <Badge tone={user.role === "ADMIN" ? "accent" : "neutral"}>{user.role}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-bg)] px-4 py-3 text-sm">
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-subtle)]">
              Email Address
            </span>
            <p className="mt-0.5 font-medium text-[var(--color-ink)]">{user.email}</p>
          </div>

          <ProfileForm initialName={user.name} />
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Link href="/orders">
          <Button variant="outline">View Order History</Button>
        </Link>
        <Link href="/wishlist">
          <Button variant="outline">View Saved Wishlist</Button>
        </Link>
        {user.role === "ADMIN" && (
          <Link href="/admin">
            <Button variant="primary">Open Admin Panel</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
