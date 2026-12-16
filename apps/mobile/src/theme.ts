import { useColorScheme } from "react-native";

// Colour tokens, copied from src/app/globals.css (values documented in
// DESIGN.md). Components read colours from here and never use hex.

const light = {
  ground: "#e9d7b8",
  paper: "#f5f0e7",
  card: "#fbf8f4",
  ink: "#2a2119",
  ink2: "#4b4036",
  muted: "#6a5a49",
  line: "#c9b896",
  moss: "#46622a",
  mossSoft: "#e3e6c9",
  clay: "#9e4320",
  claySoft: "#f3dcc8",
  // `line` at 70%, as the web's `border-line/70`.
  lineSoft: "#c9b896b3",
};

const dark: typeof light = {
  ground: "#16110d",
  paper: "#1f1814",
  card: "#271f19",
  ink: "#f1e9dc",
  ink2: "#d6c8b4",
  muted: "#a8977f",
  line: "#3d3128",
  moss: "#9dba6c",
  mossSoft: "#263019",
  clay: "#e5915f",
  claySoft: "#36221a",
  lineSoft: "#3d3128b3",
};

export type Colors = typeof light;

// Font family names registered in the root layout with useFonts.
export const fonts = {
  serif: "SourceSerif4-Medium",
  sans: "Inter-Regular",
  sansMedium: "Inter-Medium",
  mono: "IBMPlexMono-Regular",
} as const;

export const radius = { button: 6, card: 12 } as const;

export function useColors(): Colors {
  return useColorScheme() === "dark" ? dark : light;
}

export const themes = { light, dark };
