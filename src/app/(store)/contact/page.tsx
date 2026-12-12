import { Mail, MapPin, Phone } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <span className="text-xs font-semibold uppercase tracking-widest text-[var(--color-accent)]">
        Customer Concierge
      </span>
      <h1 className="mt-2 text-4xl font-normal text-[var(--color-ink)] sm:text-5xl">
        Get in Touch
      </h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-ink-muted)]">
        Questions about sizing, dispatch status, or return requests? Our studio support team responds within one business day.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <Mail className="h-5 w-5 text-[var(--color-accent)]" />
          <h2 className="mt-3 font-sans text-sm font-semibold text-[var(--color-ink)]">Email</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">vijaydiwniya@gmail.com</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <Phone className="h-5 w-5 text-[var(--color-accent)]" />
          <h2 className="mt-3 font-sans text-sm font-semibold text-[var(--color-ink)]">Phone</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">+91 7869436062</p>
        </div>
        <div className="rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface)] p-6">
          <MapPin className="h-5 w-5 text-[var(--color-accent)]" />
          <h2 className="mt-3 font-sans text-sm font-semibold text-[var(--color-ink)]">Studio</h2>
          <p className="mt-1 text-sm text-[var(--color-ink-muted)]">
            Ahmedabad, Gujarat
          </p>
        </div>
      </div>
    </div>
  );
}
