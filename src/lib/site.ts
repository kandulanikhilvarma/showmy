export const site = {
  name: "ShowMy",
  tagline: "Pick a direction. Your feed follows.",
  description:
    "ShowMy turns YouTube, podcasts and books into a daily path toward who you want to become. Choose a direction and get five picks a day, ordered so each one builds on the last.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://showmy.vercel.app").replace(/\/$/, ""),
  repo: "https://github.com/kandulanikhilvarma/showmy",
} as const;

export const founder = {
  name: "Kandula Nikhil Varma",
  role: "Founder & AI engineer",
  location: "Germany & India",
  motto: "I build the thing, then I ship it.",
  links: {
    studio: "https://kandula.studio",
    about: "https://kandula.studio/about/",
    ruruma: "https://ruruma.me",
    github: "https://github.com/kandulanikhilvarma",
    linkedin: "https://www.linkedin.com/in/nikhilvarmakandula",
  },
} as const;

export { paths, type Path } from "../shared/paths.ts";

export const faq: readonly { q: string; a: string }[] = [
  {
    q: "What is ShowMy?",
    a: "ShowMy is a feed that starts from your goal. You choose a path, such as becoming a founder or getting into wildlife photography, and each day you get five videos, podcast episodes or books chosen for that path and ordered from foundations to depth.",
  },
  {
    q: "Where does the content come from?",
    a: "From public sources: YouTube, podcast directories and open book catalogues. ShowMy links to the original or plays it through the official player, so creators keep their views, listens and credit. Nothing is re-uploaded.",
  },
  {
    q: "Does it work with Netflix or Prime Video?",
    a: "No. Those services do not offer a public catalogue that other apps can build on, so ShowMy does not pretend to sort them.",
  },
  {
    q: "Why five a day?",
    a: "Five is small enough to finish and large enough to make progress. An endless feed has no finish line; a short, ordered list does.",
  },
  {
    q: "Can I change my path?",
    a: "Yes, at any time. Your shelf and finished items stay with you when you switch.",
  },
  {
    q: "What happens to my email?",
    a: "It is used to tell you when early access opens, and for nothing else. It is never sold or shared. Write to us and it is deleted.",
  },
  {
    q: "Who is building ShowMy?",
    a: "Kandula Nikhil Varma, a founder and AI engineer working between Germany and India, who also runs Ruruma, an AI engineering studio.",
  },
  {
    q: "Is there an app?",
    a: "The web version comes first. iPhone and Android apps follow on the same account once the web version is working well.",
  },
];
