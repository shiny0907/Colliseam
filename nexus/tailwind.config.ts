import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
    "node_modules/daisyui/dist/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        primary: "var(--primary)",
        cyan: "var(--cyan)",
        purple: "var(--purple)",

        black: "var(--black)",
        blackLight: "var(--blackLight)",

        white: "var(--white)",
        gray: "var(--gray)",
        gray2: "var(--gray2)",

        bodybg: "var(--bodybg)",

        inter: "var(--font-inter)",
        fira: "var(--font-fira)",
        futura: "var(--font-futura)",

        // Old
        borderColor: "var(--borderColor)",
        primaryLight: "var(--primaryLight)",
        primaryDark: "var(--primaryDark)",
      },

      dropShadow: {
        courses: "0px 0px 5px rgba(44, 62, 80, 0.30)",
        glow: "0px 0px 10px rgba(255, 255, 255, 0.30)",
      },
      darkMode: "class",
      plugins: [],
    },
    daisyUi: {},
  },
  plugins: [require("daisyui")],
};
export default config;
