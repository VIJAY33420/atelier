import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/order-status";

export const orderStatusTransitionSchema = z.object({
  status: z.enum(ORDER_STATUSES),
  reason: z.string().trim().max(500, "Reason cannot exceed 500 characters").optional(),
});

export type OrderStatusTransitionInput = z.infer<typeof orderStatusTransitionSchema>;
