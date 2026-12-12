import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getOrderById } from "@/lib/services/order.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    const order = await getOrderById(id, auth.user.id, auth.user.role);
    return NextResponse.json({ order }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
