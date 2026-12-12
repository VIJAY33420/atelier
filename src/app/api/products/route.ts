import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireApiAdmin, getCurrentUser } from "@/lib/auth-helpers";
import { parseJsonBody, handleApiError } from "@/lib/api-utils";
import { listProducts, createProduct } from "@/lib/services/product.service";
import { productSchema } from "@/lib/validations/product";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const includeInactiveParam = searchParams.get("includeInactive") === "true";

    let includeInactive = false;
    if (includeInactiveParam) {
      const user = await getCurrentUser();
      includeInactive = user?.role === "ADMIN";
    }

    const result = await listProducts({
      search: searchParams.get("search") || undefined,
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 12),
      sort: searchParams.get("sort") || undefined,
      category: searchParams.get("category") || undefined,
      subCategory: searchParams.get("subCategory") || undefined,
      brand: searchParams.get("brand") || undefined,
      minPrice: searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined,
      maxPrice: searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined,
      featured: searchParams.get("featured") === "true" ? true : undefined,
      includeInactive,
    });

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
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
    const product = await createProduct(validated.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
