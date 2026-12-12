"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";
import { registerAction } from "@/actions/auth.actions";
import { toast } from "@/lib/stores/toast.store";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card";

export function RegisterForm({ googleEnabled }: { googleEnabled: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [formError, setFormError] = React.useState<string | null>(null);
  const [googleLoading, setGoogleLoading] = React.useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values: RegisterInput) => {
    setFormError(null);
    const res = await registerAction(values);

    if (!res.success) {
      setFormError(res.message || "Could not create account.");
      toast.error("Registration failed", res.message);
      return;
    }

    toast.success("Account created", "Welcome to ATELIER.");
    router.push(callbackUrl);
    router.refresh();
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    await signIn("google", { callbackUrl });
  };

  return (
    <Card className="w-full max-w-md shadow-sm">
      <CardHeader>
        <CardTitle className="font-display text-3xl font-normal">Create Account</CardTitle>
        <CardDescription>
          Join Atelier to save orders, track deliveries, and sync your bag across devices.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        {formError && (
          <div
            role="alert"
            className="rounded-[var(--radius-md)] border border-red-200 bg-[var(--color-danger-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--color-danger)]"
          >
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <Input
            label="Full Name"
            autoComplete="name"
            placeholder="Aarav Mehta"
            error={errors.name?.message}
            {...register("name")}
          />
          <Input
            label="Email Address"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            error={errors.email?.message}
            {...register("email")}
          />
          <Input
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimum 6 characters"
            error={errors.password?.message}
            {...register("password")}
          />
          <Input
            label="Confirm Password"
            type="password"
            autoComplete="new-password"
            placeholder="Re-enter password"
            error={errors.confirmPassword?.message}
            {...register("confirmPassword")}
          />

          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Create Account
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[var(--color-border)]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[var(--color-surface)] px-2 text-[var(--color-ink-subtle)]">
              or
            </span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full"
          disabled={!googleEnabled}
          loading={googleLoading}
          onClick={handleGoogleLogin}
        >
          {googleEnabled
            ? "Continue with Google"
            : "Google OAuth (configure AUTH_GOOGLE_ID/SECRET)"}
        </Button>

        <p className="text-center text-xs text-[var(--color-ink-muted)]">
          Already have an account?{" "}
          <Link
            href={`/login${callbackUrl !== "/" ? `?callbackUrl=${encodeURIComponent(callbackUrl)}` : ""}`}
            className="font-semibold text-[var(--color-ink)] underline"
          >
            Sign in
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
