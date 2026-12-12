"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileUpdateSchema, type ProfileUpdateInput } from "@/lib/validations/auth";
import { updateProfileAction } from "@/actions/auth.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export function ProfileForm({ initialName }: { initialName: string }) {
  const router = useRouter();
  const { update } = useSession();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileUpdateInput>({
    resolver: zodResolver(profileUpdateSchema),
    defaultValues: { name: initialName },
  });

  const onSubmit = async (values: ProfileUpdateInput) => {
    const res = await updateProfileAction(values);
    if (!res.success) {
      toast.error("Update failed", res.message);
      return;
    }
    await update({ name: values.name });
    toast.success("Profile updated");
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input
        label="Display Name"
        error={errors.name?.message}
        {...register("name")}
      />
      <Button type="submit" loading={isSubmitting}>
        Save Profile
      </Button>
    </form>
  );
}
