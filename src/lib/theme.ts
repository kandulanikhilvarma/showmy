export const THEME_KEY = "showmy-theme";

export const themes = ["light", "system", "dark"] as const;
export type Theme = (typeof themes)[number];
