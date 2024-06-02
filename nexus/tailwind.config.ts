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
      // use these like so: bg-primary, text-black, border-primary etc
      // .btn class can be used now to add our button classes
      // Check Global.css for the variable values
      colors: {
        primary: "var(--primary)",
        primaryLight: "var(--primaryLight)",
        primaryDark: "var(--primaryDark)",
        white: "var(--white)",
        gray: "var(--gray)",
        black: "var(--black)",

        bodyBackground: "var(--bodyBackground)",
        componentBackground: "var(--componentBackground)",
        textColor: "var(--textColor)",
        borderColor: "var(--borderColor)",
      },

      dropShadow: {
        courses: "0px 0px 5px rgba(44, 62, 80, 0.30)",
        glow: "0px 0px 10px rgba(255, 255, 255, 0.30)",
      },
      darkMode: "class",
      plugins: [],
    },
    daisyUi: {
      
    }
  },
  plugins: [require("daisyui")],
};
export default config;
