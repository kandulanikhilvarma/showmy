import { faq, founder, site } from "./site.ts";

const id = (frag: string) => `${site.url}/#${frag}`;

export function siteGraph() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": id("org"),
        name: site.name,
        url: site.url,
        logo: `${site.url}/icon.svg`,
        slogan: site.tagline,
        description: site.description,
        founder: { "@id": id("founder") },
        sameAs: [site.repo],
      },
      {
        "@type": "Person",
        "@id": id("founder"),
        name: founder.name,
        jobTitle: founder.role,
        homeLocation: founder.location,
        url: founder.links.studio,
        image: `${site.url}${founder.portrait}`,
        worksFor: [
          { "@id": id("org") },
          { "@type": "Organization", name: "Ruruma", url: founder.links.ruruma },
        ],
        sameAs: Object.values(founder.links),
      },
      {
        "@type": "WebSite",
        "@id": id("website"),
        url: site.url,
        name: site.name,
        inLanguage: "en",
        publisher: { "@id": id("org") },
      },
      {
        "@type": "FAQPage",
        "@id": id("faq"),
        mainEntity: faq.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

export function jsonLdHtml(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
