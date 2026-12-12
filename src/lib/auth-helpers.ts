import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import type { UserRole } from "@/lib/order-status";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  image?: string | null;
  role: UserRole;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const session = await auth();
  if (!session?.user?.id) return null;
  return {
    id: session.user.id,
    name: session.user.name || "Customer",
    email: session.user.email || "",
    image: session.user.image,
    role: session.user.role || "USER",
  };
}

export async function requireAuth(callbackUrl?: string): Promise<SessionUser> {
  const user = await getCurrentUser();
  if (!user) {
    const target = callbackUrl ? `/login?callbackUrl=${encodeURIComponent(callbackUrl)}` : "/login";
    redirect(target);
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireAuth("/admin");
  if (user.role !== "ADMIN") {
    redirect("/");
  }
  return user;
}

export async function requireApiAuth(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const user = await getCurrentUser();
  if (!user) {
    return {
      error: NextResponse.json({ error: "Authentication required" }, { status: 401 }),
    };
  }
  return { user };
}

export async function requireApiAdmin(): Promise<
  { user: SessionUser; error?: never } | { user?: never; error: NextResponse }
> {
  const authResult = await requireApiAuth();
  if (authResult.error) return authResult;

  if (authResult.user.role !== "ADMIN") {
    return {
      error: NextResponse.json({ error: "Admin privileges required" }, { status: 403 }),
    };
  }

  return { user: authResult.user };
}
