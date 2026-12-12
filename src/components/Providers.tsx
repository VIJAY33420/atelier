"use client";

import * as React from "react";
import { SessionProvider } from "next-auth/react";
import { CartSyncProvider } from "@/components/cart/CartSyncProvider";
import { Toaster } from "@/components/ui/Toaster";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <CartSyncProvider />
      {children}
      <Toaster />
    </SessionProvider>
  );
}
