import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { handleApiError } from "@/lib/api-utils";
import { getUserReviewEligibility } from "@/lib/services/review.service";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json(
        { authenticated: false, hasDeliveredPurchase: false, existingReview: null },
        { status: 200 }
      );
    }

    const { id } = await context.params;
    const eligibility = await getUserReviewEligibility(user.id, id);
    return NextResponse.json(
      {
        authenticated: true,
        userId: user.id,
        ...eligibility,
      },
      { status: 200 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
