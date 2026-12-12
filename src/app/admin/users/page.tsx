import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await connectDB();
  const users = await User.find({})
    .select("name email role createdAt")
    .sort({ createdAt: -1 })
    .limit(100)
    .lean();

  return (
    <div className="space-y-6">
      <div className="border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Directory
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Users</h1>
        <p className="mt-1 text-xs text-[var(--color-ink-muted)]">
          {users.length} registered accounts.
        </p>
      </div>

      <div className="overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)]">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-[var(--color-border)] bg-[var(--color-bg)] text-xs uppercase tracking-wider text-[var(--color-ink-muted)]">
              <tr>
                <th className="px-4 py-3.5">Name</th>
                <th className="px-4 py-3.5">Email</th>
                <th className="px-4 py-3.5">Role</th>
                <th className="px-4 py-3.5">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {users.map((u) => (
                <tr key={String(u._id)} className="hover:bg-[var(--color-bg)]/60">
                  <td className="px-4 py-3 font-medium text-[var(--color-ink)]">{u.name}</td>
                  <td className="px-4 py-3 text-[var(--color-ink-muted)]">{u.email}</td>
                  <td className="px-4 py-3">
                    <Badge tone={u.role === "ADMIN" ? "accent" : "neutral"}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-[var(--color-ink-muted)]">
                    {formatDate(u.createdAt)}
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-10 text-center text-sm text-[var(--color-ink-muted)]">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
