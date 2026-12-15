/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0B0B0D",
        surface: "#151519",
        card: "#1C1C21",
        gold: "#D6AD55",
        paper: "#F5F3EF",
        muted: "#AAA8A3",
      },
    },
  },
  plugins: [],
};
