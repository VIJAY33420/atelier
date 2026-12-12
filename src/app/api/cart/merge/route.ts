import { NextResponse } from "next/server";
import { requireApiAuth } from "@/lib/auth-helpers";
import { parseJsonBody, handleApiError } from "@/lib/api-utils";
import { mergeGuestCartWithUserCart } from "@/lib/services/cart.service";
import { syncCartSchema } from "@/lib/validations/cart";

export async function POST(request: Request) {
  const auth = await requireApiAuth();
  if (auth.error) return auth.error;

  const parsedBody = await parseJsonBody(request);
  if (parsedBody.error) return parsedBody.error;

  const validated = syncCartSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      {
        error: "Invalid guest cart payload",
        fieldErrors: validated.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const items = await mergeGuestCartWithUserCart(auth.user.id, validated.data.items);
    return NextResponse.json({ items }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}
