export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        d="M8 24.5C8 15 17 20.5 21.6 11.6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="8" cy="24.5" r="2.8" fill="currentColor" />
      <circle cx="23.6" cy="8.6" r="4.2" fill="none" stroke="var(--signal)" strokeWidth="2.4" />
      <circle cx="23.6" cy="8.6" r="1.4" fill="var(--signal)" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-ink">
      <LogoMark className="size-7" />
      <span className="font-display text-[1.5rem] leading-none tracking-[-0.02em]">
        Show<em className="text-signal">my</em>
      </span>
    </span>
  );
}
