import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        paper: "#F2EFE9",
        vellum: "#F8F6F1",
        ink: "#151615",
        graphite: "#5A5C58",
        "swatch-orange": "#EA5B25",
        "swatch-smoke": "#5C7365",
        "swatch-vermilion": "#D63324",
        "swatch-slate": "#26292B",
        "swatch-ochre": "#C87A28",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Helvetica Neue", "Arial", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
        jp: ["var(--font-jp)", "Hiragino Mincho ProN", "Yu Mincho", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
