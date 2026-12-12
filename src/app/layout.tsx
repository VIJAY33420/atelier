import type { Metadata } from "next";
import { Providers } from "@/components/Providers";
import { Preloader } from "@/components/ui/Preloader";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "ATELIER — Modern Lifestyle & Curated Essentials",
    template: "%s | ATELIER",
  },
  description:
    "Curated full-stack e-commerce storefront featuring tailored apparel, footwear, accessories, and living objects with Cash on Delivery.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--color-bg)] text-[var(--color-ink)] antialiased">
        <Preloader />
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
