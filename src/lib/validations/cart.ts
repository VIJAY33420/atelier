import { z } from "zod";

export const cartItemInputSchema = z.object({
  productId: z.string().trim().min(1, "Product ID is required"),
  variant: z.string().trim().min(1, "Variant is required").max(60),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(99),
});

export const syncCartSchema = z.object({
  items: z.array(cartItemInputSchema).max(100),
});

export type CartItemInput = z.infer<typeof cartItemInputSchema>;
export type SyncCartInput = z.infer<typeof syncCartSchema>;
