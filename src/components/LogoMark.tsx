export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} role="img" aria-label="KlinikaNavbat">
      <rect width="40" height="40" rx="12" fill="var(--color-forest)" />
      <path
        d="M20 10.5c-3.1 0-5.6 2.5-5.6 5.6 0 2 .9 3.3 2.1 4.6 1.4 1.5 2.3 2.4 2.3 4.2v.8h2.4v-1c0-1.4.6-2.2 1.9-3.6 1.5-1.6 2.6-3 2.6-5 0-3.1-2.4-5.6-5.7-5.6Z"
        fill="var(--color-paper)"
      />
      <rect x="18.4" y="27.4" width="3.2" height="3.2" rx="1" fill="var(--color-clay)" />
    </svg>
  );
}
