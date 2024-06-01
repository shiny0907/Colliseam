import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./node_modules/@nextui-org/theme/dist/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // use these like so: bg-primary, text-black, border-primary etc
      colors: {
        primary: "var(--primary)",
        primaryLight: "var(--primaryLight)",
        white: "var(--white)",
        gray: "var(--gray)",
        black: "var(--black)",
      },

      dropShadow: {
        courses: "0px 0px 5px rgba(44, 62, 80, 0.30)",
      },
      darkMode: "class",
      plugins: [],
    },
  },
  plugins: [require("daisyui")],
};
export default config;
