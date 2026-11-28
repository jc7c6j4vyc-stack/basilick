import type { Config } from "tailwindcss";

// Colores como "R G B" en variables CSS para que funcione la opacidad (bg-card/50, etc.)
const v = (nombre: string) => `rgb(var(--${nombre}) / <alpha-value>)`;

const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      keyframes: {
        "shiny-text": {
          "0%, 90%, 100%": { "background-position": "calc(-100% - var(--shiny-width)) 0" },
          "30%, 60%": { "background-position": "calc(100% + var(--shiny-width)) 0" },
        },
      },
      animation: { "shiny-text": "shiny-text 8s infinite" },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jb)", "ui-monospace", "monospace"],
      },
      colors: {
        // Paleta Basilick
        bk: {
          bg: "#09090B",
          surface: "#111114",
          "surface-2": "#18181B",
          border: "#27272A",
          text: "#FAFAFA",
          muted: "#A1A1AA",
          brand: "#10B981",
          ok: "#34D399",
          warn: "#F59E0B",
          risk: "#F43F5E",
          info: "#38BDF8",
        },
        // Tokens que esperan los componentes de shadcn/ui
        background: v("background"),
        foreground: v("foreground"),
        card: { DEFAULT: v("card"), foreground: v("foreground") },
        primary: { DEFAULT: v("primary"), foreground: v("primary-foreground") },
        secondary: { DEFAULT: v("secondary"), foreground: v("foreground") },
        muted: { DEFAULT: v("secondary"), foreground: v("muted-foreground") },
        destructive: { DEFAULT: v("destructive"), foreground: v("foreground") },
        border: v("border"),
        ring: v("primary"),
      },
    },
  },
  plugins: [],
};
export default config;
