import { z } from "zod";

export const reviewSchema = z.object({
  rating: z.coerce
    .number({ invalid_type_error: "Please select a rating" })
    .int("Rating must be a whole number")
    .min(1, "Minimum rating is 1 star")
    .max(5, "Maximum rating is 5 stars"),
  comment: z
    .string()
    .trim()
    .min(5, "Review comment must be at least 5 characters")
    .max(1500, "Review comment cannot exceed 1500 characters"),
});

export type ReviewInput = z.infer<typeof reviewSchema>;
