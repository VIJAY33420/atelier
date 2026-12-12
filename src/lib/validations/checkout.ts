import { z } from "zod";

export const shippingAddressSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name cannot exceed 80 characters"),
  phone: z
    .string()
    .trim()
    .regex(/^[0-9+\-\s()]{7,15}$/, "Please enter a valid phone number (7–15 digits)"),
  addressLine: z
    .string()
    .trim()
    .min(5, "Address line must be at least 5 characters")
    .max(200, "Address line cannot exceed 200 characters"),
  city: z
    .string()
    .trim()
    .min(2, "City is required")
    .max(60, "City cannot exceed 60 characters"),
  state: z
    .string()
    .trim()
    .min(2, "State is required")
    .max(60, "State cannot exceed 60 characters"),
  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{5,6}$/, "Please enter a valid 5 or 6 digit pincode"),
});

export const checkoutSchema = shippingAddressSchema;

export type ShippingAddressInput = z.infer<typeof shippingAddressSchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
