import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/RegisterForm";

export const dynamic = "force-dynamic";

export default function RegisterPage() {
  const googleEnabled = Boolean(
    process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
  );

  return (
    <Suspense fallback={null}>
      <RegisterForm googleEnabled={googleEnabled} />
    </Suspense>
  );
}
