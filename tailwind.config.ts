import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F9F8F5",
        surface: "#F1EFEA",
        ink: "#171614",
        muted: "#6B6760",
        line: "#E5E1D8",
        accent: "#B85D3B",
        "accent-dark": "#97482B",
        forest: "#263A32",
      },
      fontFamily: {
        serif: ["var(--font-serif)", "Georgia", "Cambria", "Times New Roman", "serif"],
        sans: ["var(--font-sans)", "-apple-system", "BlinkMacSystemFont", "Segoe UI", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
