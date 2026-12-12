import { requireAuth } from "@/lib/auth-helpers";
import { getUserCart } from "@/lib/services/cart.service";
import { CheckoutForm } from "@/components/orders/CheckoutForm";

export const dynamic = "force-dynamic";

export default async function CheckoutPage() {
  const user = await requireAuth("/checkout");
  const dbItems = await getUserCart(user.id);

  return (
    <div className="space-y-8">
      <div className="border-b border-[var(--color-border)] pb-5">
        <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
          Cash on Delivery
        </span>
        <h1 className="mt-1 text-4xl font-normal text-[var(--color-ink)]">Checkout</h1>
      </div>

      <CheckoutForm initialName={user.name} initialDbItems={dbItems} />
    </div>
  );
}
