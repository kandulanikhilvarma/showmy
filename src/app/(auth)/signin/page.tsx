import type { Metadata } from "next";
import { Suspense } from "react";
import { SignInForm } from "./signin-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <div className="w-full max-w-md">
      <p className="font-mono text-[0.75rem] text-muted">Sign in</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.08] tracking-[-0.04em] text-ink">
        Your path is waiting.
        <br />
        <span className="text-muted">No password needed.</span>
      </h1>
      <p className="mt-4 text-[1.0625rem] leading-relaxed text-ink-2">
        Enter your email and we&apos;ll send a link. Open it on this device to sign in. New here? The same link
        creates your account.
      </p>
      <div className="btn-soft mt-8 rounded-xl border border-line/70 bg-card/85 p-5 sm:p-6">
        <Suspense>
          <SignInForm />
        </Suspense>
      </div>
    </div>
  );
}
