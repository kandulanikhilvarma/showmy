import type { ReactNode } from "react";

export function PageHead({ label, title, quiet, children }: { label: string; title: ReactNode; quiet?: ReactNode; children?: ReactNode }) {
  return (
    <header className="max-w-2xl">
      <p className="font-mono text-[0.75rem] text-muted">{label}</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,4.2vw,3rem)] font-semibold leading-[1.06] tracking-[-0.04em] text-ink">
        {title}
        {quiet ? (
          <>
            <br />
            <span className="text-muted">{quiet}</span>
          </>
        ) : null}
      </h1>
      {children ? <div className="mt-4 text-[1.0625rem] leading-relaxed text-ink-2">{children}</div> : null}
    </header>
  );
}

export function Skeleton({ rows = 3 }: { rows?: number }) {
  return (
    <div aria-hidden="true" className="mt-10 grid gap-3">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-xl border border-line/50 bg-card/60" />
      ))}
    </div>
  );
}
