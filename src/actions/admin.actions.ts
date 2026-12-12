"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { productPatchSchema, productSchema } from "@/lib/validations/product";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { toSafeErrorMessage } from "@/lib/services/errors";
import type { ActionResult } from "@/actions/auth.actions";
import type { ProductDTO } from "@/types";

export async function createProductAction(input: unknown): Promise<ActionResult<ProductDTO>> {
  await requireAdmin();

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await createProduct(parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return { success: true, message: "Product created successfully.", data: product };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}

export async function updateProductAction(
  productId: string,
  input: unknown
): Promise<ActionResult<ProductDTO>> {
  await requireAdmin();

  const parsed = productPatchSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the product form errors.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const product = await updateProduct(productId, parsed.data);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return { success: true, message: "Product updated successfully.", data: product };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}

export async function deleteProductAction(
  productId: string
): Promise<ActionResult<{ softDeleted: boolean }>> {
  await requireAdmin();

  try {
    const result = await deleteProduct(productId);
    revalidatePath("/");
    revalidatePath("/products");
    revalidatePath(`/products/${productId}`);
    revalidatePath("/categories");
    revalidatePath("/admin");
    revalidatePath("/admin/products");
    return {
      success: true,
      message: result.softDeleted
        ? "Product archived (referenced by existing orders)."
        : "Product deleted permanently.",
      data: { softDeleted: result.softDeleted },
    };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}
