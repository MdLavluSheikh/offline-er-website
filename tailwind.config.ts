import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#f3f0ff", 100: "#e9e2ff", 200: "#d4c9ff", 300: "#b5a5f7",
          400: "#9480f0", 500: "#7c5ce7", 600: "#5E4B8B", 700: "#4a3a70",
          800: "#3b2d5c", 900: "#2e234a",
        },
        sidebar: { bg: "#2e234a", hover: "#3b2d5c", active: "#5E4B8B", text: "#d4c9ff" },
      },
    },
  },
  plugins: [],
};
export default config;
