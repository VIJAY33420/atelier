"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";
import { revalidatePath } from "next/cache";
import { signIn, signOut } from "@/auth";
import { connectDB } from "@/lib/mongodb";
import { requireAuth } from "@/lib/auth-helpers";
import { User } from "@/models/User";
import {
  loginSchema,
  profileUpdateSchema,
  registerSchema,
} from "@/lib/validations/auth";

export interface ActionResult<T = undefined> {
  success: boolean;
  message?: string;
  fieldErrors?: Record<string, string[] | undefined>;
  data?: T;
}

export async function registerAction(input: unknown): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await connectDB();
    const existing = await User.findOne({ email: parsed.data.email }).lean();
    if (existing) {
      return {
        success: false,
        message: "An account with this email already exists.",
        fieldErrors: { email: ["This email is already registered"] },
      };
    }

    const hashedPassword = await bcrypt.hash(parsed.data.password, 12);

    // Strictly enforce USER role regardless of any client input
    await User.create({
      name: parsed.data.name,
      email: parsed.data.email,
      password: hashedPassword,
      role: "USER",
    });

    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });

    revalidatePath("/");
    return { success: true, message: "Account created successfully." };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, message: "Account created, please sign in." };
    }
    return {
      success: false,
      message: "Unable to create account right now. Please check database configuration.",
    };
  }
}

export async function loginWithCredentialsAction(input: unknown): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      message: "Please enter a valid email and password.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
    revalidatePath("/");
    return { success: true, message: "Signed in successfully." };
  } catch (error) {
    if (error instanceof AuthError) {
      return {
        success: false,
        message: "Invalid email or password.",
      };
    }
    return {
      success: false,
      message: "Sign in failed. Please try again.",
    };
  }
}

export async function loginWithGoogleAction(callbackUrl = "/") {
  await signIn("google", { redirectTo: callbackUrl });
}

export async function logoutAction() {
  await signOut({ redirectTo: "/" });
}

export async function updateProfileAction(input: unknown): Promise<ActionResult> {
  const user = await requireAuth("/profile");
  const parsed = profileUpdateSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: "Invalid profile details.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  try {
    await connectDB();
    await User.updateOne({ _id: user.id }, { $set: { name: parsed.data.name } });
    revalidatePath("/profile");
    return { success: true, message: "Profile updated successfully." };
  } catch {
    return { success: false, message: "Failed to update profile." };
  }
}
