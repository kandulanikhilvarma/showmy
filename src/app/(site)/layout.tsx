import { Footer, Header } from "@/components/site-chrome";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <div className="curtain-page grain flex flex-1 flex-col">
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
      </div>
      <Footer />
    </>
  );
}
