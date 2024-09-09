import type { Config } from "tailwindcss";
const { nextui } = require("@nextui-org/react");

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      screens: {
        xs: "480px",
        "2xl": "1400px",
        "3xl": "1800px",
        "4xl": "2500px",

        // These already exist
        // sm: "640px",
        // md: "768px",
        // lg: "1024px",
        // xl: "1280px",
      },

      colors: {
        primary: "rgb(var(--primary) / <alpha-value>)",
        cyan: "rgb(var(--cyan) / <alpha-value>)",
        purple: "rgb(var(--purple) / <alpha-value>)",

        black: "rgb(var(--black) / <alpha-value>)",
        blackLight: "rgb(var(--blackLight) / <alpha-value>)",
        blackLighter: "rgb(var(--blackLighter) / <alpha-value>)",

        white: "rgb(var(--white) / <alpha-value>)",
        gray: "rgb(var(--gray) / <alpha-value>)",
        gray2: "rgb(var(--gray2) / <alpha-value>)",

        danger: "rgb(var(--danger) / <alpha-value>)",

        bodybg: "rgb(var(--bodybg) / <alpha-value>)",
      },

      dropShadow: {
        courses: "0px 0px 5px rgba(44, 62, 80, 0.30)",
        glow: "0px 0px 10px rgba(255, 255, 255, 0.30)",
      },
      darkMode: "class",
      plugins: [nextui()],
    },
  },
  plugins: [require("autoprefixer")],
};
export default config;
