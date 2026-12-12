import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getCurrentUser, requireApiAdmin } from "@/lib/auth-helpers";
import { parseJsonBody, handleApiError } from "@/lib/api-utils";
import {
  deleteProduct,
  getProductById,
  updateProduct,
} from "@/lib/services/product.service";
import { productPatchSchema, productSchema } from "@/lib/validations/product";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const user = await getCurrentUser();
    const product = await getProductById(id, {
      includeInactive: user?.role === "ADMIN",
    });
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const parsedBody = await parseJsonBody(request);
  if (parsedBody.error) return parsedBody.error;

  const validated = productSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      {
        error: "Product validation failed",
        fieldErrors: validated.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const product = await updateProduct(id, validated.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  const parsedBody = await parseJsonBody(request);
  if (parsedBody.error) return parsedBody.error;

  const validated = productPatchSchema.safeParse(parsedBody.data);
  if (!validated.success) {
    return NextResponse.json(
      {
        error: "Product validation failed",
        fieldErrors: validated.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  try {
    const { id } = await context.params;
    const product = await updateProduct(id, validated.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    return NextResponse.json({ product }, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiAdmin();
  if (auth.error) return auth.error;

  try {
    const { id } = await context.params;
    await deleteProduct(id);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${id}`);
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    return handleApiError(error);
  }
}
