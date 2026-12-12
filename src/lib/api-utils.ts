import { NextResponse } from "next/server";
import { toSafeErrorMessage } from "@/lib/services/errors";

export async function parseJsonBody(
  request: Request
): Promise<{ data: unknown; error?: never } | { data?: never; error: NextResponse }> {
  try {
    const data = await request.json();
    return { data };
  } catch {
    return {
      error: NextResponse.json(
        { error: "Malformed JSON request body" },
        { status: 400 }
      ),
    };
  }
}

export function handleApiError(error: unknown): NextResponse {
  const { message, statusCode } = toSafeErrorMessage(error);
  return NextResponse.json({ error: message }, { status: statusCode });
}
