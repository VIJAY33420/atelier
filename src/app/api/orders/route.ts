import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getAllOrdersAdmin, getUserOrders } from "@/lib/services/order.service";

export async function GET(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);
    const scope = searchParams.get("scope");

    if (auth.user.role === "ADMIN" && scope === "all") {
      const result = await getAllOrdersAdmin({
        status: searchParams.get("status") || "ALL",
        search: searchParams.get("search") || undefined,
        page,
        limit,
      });
      return NextResponse.json(result, { status: 200 });
    }

    const result = await getUserOrders(auth.user.id, page, limit);
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
