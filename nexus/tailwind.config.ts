import type { Config } from "tailwindcss";
const {nextui} = require("@nextui-org/react");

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
        "3xl": "1800px",
      },

      colors: {
        primary: "var(--primary)",
        cyan: "var(--cyan)",
        purple: "var(--purple)",

        black: "var(--black)",
        blackLight: "var(--blackLight)",
        blackLighter: "var(--blackLighter)",

        white: "var(--white)",
        gray: "var(--gray)",
        gray2: "var(--gray2)",

        bodybg: "var(--bodybg)",
      },

      dropShadow: {
        courses: "0px 0px 5px rgba(44, 62, 80, 0.30)",
        glow: "0px 0px 10px rgba(255, 255, 255, 0.30)",
      },
      darkMode: "class",
      plugins: [nextui()],
    },
  },
  plugins: [],
};
export default config;
