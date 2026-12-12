export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
        Our Philosophy
      </span>
      <h1 className="mt-2 text-4xl font-normal text-[var(--color-ink)] sm:text-5xl">
        Built around longevity, honest materials, and quiet utility.
      </h1>
      <div className="mt-8 space-y-5 text-base leading-relaxed text-[var(--color-ink-muted)]">
        <p>
          ATELIER brings together independent mills, small-batch ceramicists, and specialist footwear workshops into a focused collection designed for daily repetition.
        </p>
        <p>
          Every garment and object in our catalog is evaluated for repairability, tactile durability, and timeless proportion—avoiding disposable seasonal trends in favor of enduring staples.
        </p>
        <p>
          Orders ship nationwide with transparent status tracking, Cash on Delivery convenience, and verified customer reviews tied exclusively to delivered purchases.
        </p>
      </div>
    </div>
  );
}
