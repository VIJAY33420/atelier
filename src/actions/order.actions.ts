"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAuth } from "@/lib/auth-helpers";
import { checkoutSchema } from "@/lib/validations/checkout";
import { orderStatusTransitionSchema } from "@/lib/validations/order";
import {
  placeOrderFromUserCart,
  transitionOrderStatus,
} from "@/lib/services/order.service";
import { toSafeErrorMessage } from "@/lib/services/errors";
import type { ActionResult } from "@/actions/auth.actions";
import type { OrderDTO } from "@/types";

export async function placeOrderAction(input: unknown): Promise<ActionResult> {
  const user = await requireAuth("/checkout");

  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please verify your shipping details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  let createdOrderId = "";
  try {
    const order = await placeOrderFromUserCart(user.id, parsed.data);
    createdOrderId = order._id;
    revalidatePath("/orders");
    revalidatePath("/products");
    revalidatePath("/");
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }

  redirect(`/orders/${createdOrderId}/success`);
}

export async function transitionOrderStatusAction(
  orderId: string,
  input: unknown
): Promise<ActionResult<OrderDTO>> {
  const user = await requireAuth(`/orders/${orderId}`);

  const parsed = orderStatusTransitionSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid status transition request.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    const updated = await transitionOrderStatus({
      orderId,
      toStatus: parsed.data.status,
      actorId: user.id,
      actorRole: user.role,
      reason: parsed.data.reason,
    });

    revalidatePath("/orders");
    revalidatePath(`/orders/${orderId}`);
    revalidatePath("/admin");
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${orderId}`);
    revalidatePath("/products");
    revalidatePath("/");

    return {
      success: true,
      message: `Order updated to ${updated.status}.`,
      data: updated,
    };
  } catch (error) {
    const { message } = toSafeErrorMessage(error);
    return { success: false, message };
  }
}
