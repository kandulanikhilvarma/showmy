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
      <circle cx="23.6" cy="8.6" r="4.2" fill="none" stroke="var(--moss)" strokeWidth="2.4" />
      <circle cx="23.6" cy="8.6" r="1.4" fill="var(--moss)" />
    </svg>
  );
}

export function Logo({ className = "text-ink" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <LogoMark className="size-6" />
      <span className="font-serif text-[1.375rem] font-medium leading-none tracking-[-0.02em]">
        show<span className="text-moss">my</span>
      </span>
    </span>
  );
}
