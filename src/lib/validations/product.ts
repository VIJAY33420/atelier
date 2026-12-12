import { z } from "zod";

const imageUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val.startsWith("https://") || val.startsWith("http://") || val.startsWith("/"),
    "Must be a valid http(s) URL or relative path"
  );

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Product name must be at least 2 characters")
    .max(140, "Product name cannot exceed 140 characters"),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(4000, "Description cannot exceed 4000 characters"),
  price: z.coerce
    .number({ invalid_type_error: "Price must be a valid number" })
    .min(1, "Price must be at least 1")
    .max(10000000, "Price is too large"),
  stock: z.coerce
    .number({ invalid_type_error: "Stock must be a valid integer" })
    .int("Stock must be a whole number")
    .min(0, "Stock cannot be negative")
    .max(100000, "Stock is too large"),
  category: z
    .string()
    .trim()
    .min(2, "Category is required")
    .max(60, "Category cannot exceed 60 characters"),
  subCategory: z
    .string()
    .trim()
    .min(2, "Subcategory is required")
    .max(60, "Subcategory cannot exceed 60 characters"),
  brand: z
    .string()
    .trim()
    .min(2, "Brand is required")
    .max(80, "Brand cannot exceed 80 characters"),
  images: z
    .array(imageUrlSchema)
    .min(1, "At least one product image URL is required")
    .max(8, "Maximum 8 images allowed"),
  variants: z
    .array(z.string().trim().min(1, "Variant cannot be empty").max(40))
    .min(1, "At least one variant is required (e.g. Standard or One Size)")
    .max(20, "Maximum 20 variants allowed"),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export const productPatchSchema = productSchema.partial().refine(
  (data) => Object.keys(data).length > 0,
  "At least one field must be provided for update"
);

export type ProductInput = z.infer<typeof productSchema>;
export type ProductPatchInput = z.infer<typeof productPatchSchema>;
