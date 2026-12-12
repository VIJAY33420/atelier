"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { z } from "zod";
import { createProductAction, updateProductAction } from "@/actions/admin.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Input, Textarea } from "@/components/ui/Input";
import type { ProductDTO } from "@/types";

const productFormSchema = z.object({
  name: z.string().trim().min(2, "Product name must be at least 2 characters").max(140),
  description: z.string().trim().min(10, "Description must be at least 10 characters").max(4000),
  price: z.coerce.number({ invalid_type_error: "Enter a valid price" }).min(1, "Price must be >= 1"),
  stock: z.coerce
    .number({ invalid_type_error: "Enter a valid stock quantity" })
    .int("Stock must be an integer")
    .min(0, "Stock cannot be negative"),
  category: z.string().trim().min(2, "Category is required").max(60),
  subCategory: z.string().trim().min(2, "Subcategory is required").max(60),
  brand: z.string().trim().min(2, "Brand is required").max(80),
  variantsText: z.string().trim().min(1, "Provide at least one variant (comma separated)"),
  isActive: z.boolean(),
  isFeatured: z.boolean(),
});

type ProductFormValues = z.infer<typeof productFormSchema>;

export function ProductForm({ initialProduct }: { initialProduct?: ProductDTO }) {
  const router = useRouter();
  const isEditing = Boolean(initialProduct);

  const [images, setImages] = React.useState<string[]>(
    initialProduct?.images?.length
      ? initialProduct.images
      : ["https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80"]
  );
  const [newImageUrl, setNewImageUrl] = React.useState("");
  const [imageError, setImageError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: initialProduct?.name ?? "",
      description: initialProduct?.description ?? "",
      price: initialProduct?.price ?? 0,
      stock: initialProduct?.stock ?? 0,
      category: initialProduct?.category ?? "",
      subCategory: initialProduct?.subCategory ?? "",
      brand: initialProduct?.brand ?? "",
      variantsText: initialProduct?.variants?.join(", ") ?? "S, M, L, XL",
      isActive: initialProduct?.isActive ?? true,
      isFeatured: initialProduct?.isFeatured ?? false,
    },
  });

  const handleAddImage = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("https://") && !trimmed.startsWith("http://") && !trimmed.startsWith("/")) {
      setImageError("Image URL must start with https://, http://, or /");
      return;
    }
    setImageError(null);
    setImages((prev) => [...prev, trimmed]);
    setNewImageUrl("");
  };

  const handleRemoveImage = (index: number) => {
    setImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const onSubmit = async (values: ProductFormValues) => {
    if (images.length === 0) {
      setImageError("Please add at least one product image URL.");
      return;
    }

    const variants = values.variantsText
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    if (variants.length === 0) {
      toast.error("Validation error", "Please add at least one variant.");
      return;
    }

    const payload = {
      name: values.name,
      description: values.description,
      price: values.price,
      stock: values.stock,
      category: values.category,
      subCategory: values.subCategory,
      brand: values.brand,
      images,
      variants,
      isActive: values.isActive,
      isFeatured: values.isFeatured,
    };

    const res = isEditing && initialProduct
      ? await updateProductAction(initialProduct._id, payload)
      : await createProductAction(payload);

    if (!res.success) {
      toast.error("Save failed", res.message);
      return;
    }

    toast.success(isEditing ? "Product updated" : "Product created", res.message);
    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="space-y-6 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label="Product Name"
          placeholder="Merino Wool Structured Overcoat"
          error={errors.name?.message}
          {...register("name")}
        />
        <Input
          label="Brand"
          placeholder="Atelier Studio"
          error={errors.brand?.message}
          {...register("brand")}
        />
      </div>

      <Textarea
        label="Description"
        placeholder="Detailed material, silhouette, and craftsmanship description..."
        error={errors.description?.message}
        {...register("description")}
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <Input
          label="Price (₹)"
          type="number"
          min={1}
          error={errors.price?.message}
          {...register("price")}
        />
        <Input
          label="Stock Quantity"
          type="number"
          min={0}
          error={errors.stock?.message}
          {...register("stock")}
        />
        <Input
          label="Category"
          placeholder="Apparel"
          error={errors.category?.message}
          {...register("category")}
        />
        <Input
          label="Subcategory"
          placeholder="Outerwear"
          error={errors.subCategory?.message}
          {...register("subCategory")}
        />
      </div>

      <Input
        label="Variants (comma-separated)"
        placeholder="S, M, L, XL"
        hint="Separate multiple options with commas, e.g. S, M, L or Espresso, Obsidian"
        error={errors.variantsText?.message}
        {...register("variantsText")}
      />

      {/* Image Manager */}
      <div className="space-y-3">
        <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--color-ink-muted)]">
          Product Images
        </span>
        <div className="flex gap-2">
          <input
            type="url"
            value={newImageUrl}
            onChange={(e) => setNewImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="h-10 flex-1 rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-3.5 text-sm"
          />
          <Button type="button" variant="outline" onClick={handleAddImage}>
            <Plus className="h-4 w-4" />
            Add URL
          </Button>
        </div>
        {imageError && (
          <p role="alert" className="text-xs font-medium text-[var(--color-danger)]">
            {imageError}
          </p>
        )}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className="group relative aspect-square overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-muted)]"
            >
              <img src={url} alt={`Product preview ${idx + 1}`} className="h-full w-full object-cover" />
              <button
                type="button"
                aria-label="Remove image"
                onClick={() => handleRemoveImage(idx)}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-[var(--color-danger)] shadow-xs hover:bg-white cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Toggles */}
      <div className="flex flex-wrap gap-6 border-t border-[var(--color-border)] pt-4">
        <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-ink)] cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--color-primary)]"
            {...register("isActive")}
          />
          Active (visible on storefront)
        </label>
        <label className="inline-flex items-center gap-2 text-sm font-medium text-[var(--color-ink)] cursor-pointer">
          <input
            type="checkbox"
            className="h-4 w-4 accent-[var(--color-primary)]"
            {...register("isFeatured")}
          />
          Featured on Home Page
        </label>
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-[var(--color-border)] pt-5">
        <Link href="/admin/products">
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </Link>
        <Button type="submit" loading={isSubmitting}>
          {isEditing ? "Save Changes" : "Create Product"}
        </Button>
      </div>
    </form>
  );
}
