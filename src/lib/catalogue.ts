// Search terms per path, by stage: 1 foundations, 2 practice, 3 depth.
// The ingestion job runs each term against every source and tags what it
// finds with that stage. Edit here to steer a path's content.

export type Stage = 1 | 2 | 3;

export const stageNames: Record<Stage, string> = { 1: "basics", 2: "build", 3: "depth" };

// Open Library subjects for books. Free-text search pulled in novels that
// merely mention a word; subjects plus reader counts keep books on topic.
export const bookSubjects: Record<string, Record<Stage, string[]>> = {
  founder: { 1: ["entrepreneurship"], 2: ["new business enterprises"], 3: ["venture capital"] },
  doctor: { 1: ["human anatomy"], 2: ["physicians"], 3: ["clinical medicine"] },
  habits: { 1: ["habit breaking"], 2: ["self-control"], 3: ["behavior modification"] },
  reading: { 1: ["books and reading"], 2: ["best books"], 3: ["literature, history and criticism"] },
  psychology: { 1: ["psychology"], 2: ["cognitive psychology"], 3: ["social psychology"] },
  wildlife: { 1: ["wildlife photography"], 2: ["nature photography"], 3: ["photography of animals"] },
  design: { 1: ["graphic design"], 2: ["typography"], 3: ["industrial design"] },
  fitness: { 1: ["physical fitness"], 2: ["weight training"], 3: ["exercise physiology"] },
  investing: { 1: ["personal finance"], 2: ["investments"], 3: ["stocks"] },
  writing: { 1: ["authorship"], 2: ["english language, rhetoric"], 3: ["creative writing"] },
};

export const searchTerms: Record<string, Record<Stage, string[]>> = {
  founder: {
    1: ["how to start a startup", "startup idea validation"],
    2: ["customer discovery interviews", "finding product market fit"],
    3: ["startup fundraising strategy", "scaling a startup team"],
  },
  doctor: {
    1: ["how the human body works", "becoming a doctor medical school"],
    2: ["clinical reasoning explained", "anatomy and physiology lecture"],
    3: ["evidence based medicine", "diagnosis case discussion"],
  },
  habits: {
    1: ["how habits form", "building a morning routine"],
    2: ["habit tracking consistency", "deep work focus"],
    3: ["behavior change science", "willpower and self control research"],
  },
  reading: {
    1: ["how to read more books", "reading habit"],
    2: ["how to read a book well", "classic literature guide"],
    3: ["literary criticism", "great books discussion"],
  },
  psychology: {
    1: ["introduction to psychology", "how the mind works"],
    2: ["cognitive biases explained", "social psychology"],
    3: ["neuroscience of behavior", "psychology research conversation"],
  },
  wildlife: {
    1: ["wildlife photography for beginners", "camera settings for wildlife"],
    2: ["bird photography fieldcraft", "wildlife photography composition"],
    3: ["professional wildlife photographer", "nature photography storytelling"],
  },
  design: {
    1: ["design fundamentals", "typography basics"],
    2: ["user interface design process", "design critique"],
    3: ["design systems", "design thinking philosophy"],
  },
  fitness: {
    1: ["strength training for beginners", "how to start running"],
    2: ["progressive overload program", "mobility and recovery"],
    3: ["exercise science", "endurance training physiology"],
  },
  investing: {
    1: ["personal finance basics", "index funds explained"],
    2: ["how to read financial statements", "long term investing strategy"],
    3: ["value investing", "behavioral finance"],
  },
  writing: {
    1: ["how to write clearly", "writing habit"],
    2: ["essay writing craft", "editing your own writing"],
    3: ["finding your writing voice", "writers on writing"],
  },
};
