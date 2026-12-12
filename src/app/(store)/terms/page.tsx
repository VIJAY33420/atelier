export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
        Policies
      </span>
      <h1 className="mt-2 text-4xl font-normal text-[var(--color-ink)] sm:text-5xl">
        Terms of Service &amp; Return Policy
      </h1>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-[var(--color-ink-muted)]">
        <section>
          <h2 className="font-sans text-base font-semibold text-[var(--color-ink)]">
            1. Cash on Delivery Orders
          </h2>
          <p className="mt-1.5">
            All orders on ATELIER are settled via Cash on Delivery (COD). Standard shipping is ₹99 for orders below ₹1,999 and complimentary for orders ₹1,999 and above.
          </p>
        </section>

        <section>
          <h2 className="font-sans text-base font-semibold text-[var(--color-ink)]">
            2. Order Cancellation
          </h2>
          <p className="mt-1.5">
            Customers may cancel an order while its status is PENDING or CONFIRMED by providing a cancellation reason. Once an order is SHIPPED, cancellation is no longer available.
          </p>
        </section>

        <section>
          <h2 className="font-sans text-base font-semibold text-[var(--color-ink)]">
            3. 7-Day Returns
          </h2>
          <p className="mt-1.5">
            Delivered orders are eligible for a return request within 7 days of the delivery date. Return requests are reviewed by our team, and approved returns restore inventory and record a ledger refund.
          </p>
        </section>
      </div>
    </div>
  );
}
