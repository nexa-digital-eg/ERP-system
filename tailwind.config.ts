import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef8ff",
          100: "#d9efff",
          500: "#0f8bd6",
          600: "#0872b5",
          700: "#075b92",
        },
      },
    },
  },
  plugins: [],
};

export default config;
