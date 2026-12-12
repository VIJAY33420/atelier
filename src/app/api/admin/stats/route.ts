import { NextResponse } from "next/server";
import { requireApiAdmin } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getAdminDashboardStats } from "@/lib/services/stats.service";

export async function GET() {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const stats = await getAdminDashboardStats();
    return NextResponse.json(stats, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
