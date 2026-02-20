import type {Config} from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-ka)", "system-ui", "sans-serif"],
        en: ["var(--font-en)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-en)", "serif"],
      },
    },
  },
};

export default config;
