import { Faq, Founder, Hero, HowItWorks, Paths, PathsStrip, Principles, Problem, Sources } from "@/components/sections";
import { jsonLdHtml, siteGraph } from "@/lib/jsonld";

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(siteGraph())} />
      <Hero />
      <PathsStrip />
      <Problem />
      <HowItWorks />
      <Sources />
      <Paths />
      <Principles />
      <Founder />
      <Faq />
    </>
  );
}
