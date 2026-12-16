export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <path
        d="M22 10A6 6 0 1 0 16 16A6 6 0 1 1 10 22"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <circle cx="10" cy="22" r="3" fill="var(--moss)" />
    </svg>
  );
}

export function Logo({ className = "text-ink" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <LogoMark className="size-6" />
      <span className="font-display text-[1.375rem] font-semibold leading-none tracking-[-0.05em]">
        show<span className="text-moss">my</span>
      </span>
    </span>
  );
}
