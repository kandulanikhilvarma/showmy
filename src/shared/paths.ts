// The ten paths. Shared by the web app and the phone app, so a slug means the
// same thing everywhere.

export type Path = { slug: string; title: string; line: string };

export const paths: readonly Path[] = [
  { slug: "founder", title: "Founder", line: "Ideas, customers, the first hundred users." },
  { slug: "doctor", title: "Doctor", line: "Medicine explained by people who practise it." },
  { slug: "habits", title: "Daily habits", line: "Small routines, kept long enough to matter." },
  { slug: "reading", title: "Better reading", line: "Books worth your evenings, and how to read them." },
  { slug: "psychology", title: "Psychology", line: "Why people do what they do, in long conversations." },
  { slug: "wildlife", title: "Wildlife photography", line: "Fieldcraft, light, patience, and the animals." },
  { slug: "design", title: "Design", line: "Taste, craft, and the reasons behind good work." },
  { slug: "fitness", title: "Fitness", line: "Strength and stamina without the noise." },
  { slug: "investing", title: "Investing", line: "Money basics before money opinions." },
  { slug: "writing", title: "Writing", line: "Clear sentences, then a voice of your own." },
];
