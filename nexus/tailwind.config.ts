import type { Config } from "tailwindcss";
const { heroui } = require("@heroui/react");

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/ui/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@heroui/theme/dist/**/*.{js,ts,jsx,tsx}",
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
        primaryHover: "rgb(var(--primaryHover) / <alpha-value>)",
        cyan: "rgb(var(--cyan) / <alpha-value>)",
        purple: "rgb(var(--purple) / <alpha-value>)",

        black: "rgb(var(--black) / <alpha-value>)",
        blackLight: "rgb(var(--blackLight) / <alpha-value>)",
        blackLighter: "rgb(var(--blackLighter) / <alpha-value>)",

        white: "rgb(var(--white) / <alpha-value>)",

        danger: "rgb(var(--danger) / <alpha-value>)",
        dangerHover: "rgb(var(--dangerHover) / <alpha-value>)",

        bodybg: "rgb(var(--bodybg) / <alpha-value>)",

        // Sticky note related colors
        sticky: {
          default: {
            bg: "rgb(var(--sticky-default-bg) / <alpha-value>)",
            header: "rgb(var(--sticky-default-header) / <alpha-value>)",
            hover: "rgb(var(--sticky-default-hover) / <alpha-value>)",
          },
          purple: {
            bg: "rgb(var(--sticky-purple-bg) / <alpha-value>)",
            header: "rgb(var(--sticky-purple-header) / <alpha-value>)",
            hover: "rgb(var(--sticky-purple-hover) / <alpha-value>)",
          },
          blue: {
            bg: "rgb(var(--sticky-blue-bg) / <alpha-value>)",
            header: "rgb(var(--sticky-blue-header) / <alpha-value>)",
            hover: "rgb(var(--sticky-blue-hover) / <alpha-value>)",
          },
          red: {
            bg: "rgb(var(--sticky-red-bg) / <alpha-value>)",
            header: "rgb(var(--sticky-red-header) / <alpha-value>)",
            hover: "rgb(var(--sticky-red-hover) / <alpha-value>)",
          },
        },
      },

      dropShadow: {
        courses: "0px 0px 5px rgba(44, 62, 80, 0.30)",
        glow: "0px 0px 10px rgba(255, 255, 255, 0.30)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(10px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.5s ease-out forwards",
      },
      darkMode: "class",
      plugins: [heroui()],
    },
  },

  plugins: [heroui, require("@tailwindcss/typography"), require("tailwindcss-animate")],
};
export default config;
