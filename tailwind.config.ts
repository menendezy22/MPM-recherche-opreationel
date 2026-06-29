import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0F2438",
          deep: "#0A1C2C",
          soft: "#1B3A55",
        },
        paper: {
          DEFAULT: "#EEF1EF",
          panel: "#F7F8F6",
          line: "#D7DEDA",
        },
        critical: {
          DEFAULT: "#E2542D",
          soft: "#F6D9CC",
        },
        slack: {
          DEFAULT: "#3E8E7E",
          soft: "#D7EAE4",
        },
        grid: "#33536D",
      },
      fontFamily: {
        display: ["Space Grotesk", "Inter", "system-ui", "sans-serif"],
        body: ["IBM Plex Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      backgroundImage: {
        blueprint:
          "linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px)",
      },
      backgroundSize: {
        grid: "28px 28px",
      },
    },
  },
  plugins: [],
};

export default config;
