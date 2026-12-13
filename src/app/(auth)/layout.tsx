import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/logo";
import { site } from "@/lib/site";

export const metadata: Metadata = { robots: { index: false, follow: true } };

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grain flex min-h-dvh flex-1 flex-col">
      <header className="container-x pt-6">
        <Link href="/" aria-label={`${site.name} home`} className="inline-block rounded-sm">
          <Logo />
        </Link>
      </header>
      <main id="main" className="container-x flex flex-1 items-start justify-center pb-24 pt-16 sm:pt-24">
        {children}
      </main>
    </div>
  );
}
