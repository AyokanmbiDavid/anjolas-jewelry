/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        zlit: {
          bg: "#171719",
          surface: "#242427",
          hover: "#303034",
          white: "#F4F4F4",
          muted: "#929296",
          red: "#C8102E",
        },

        luxury: {
          bg: "#111110",
          surface: "#191917",
          card: "#1E1D1A",
          gold: "#C5A46D",
          goldLight: "#E0C18B",
          cream: "#EEE9DF",
          muted: "#96918A",
          border: "rgba(197,164,109,0.2)",
        },
      },

      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        display: ["Playfair Display", "serif"],
      },

      borderRadius: {
        card: "28px",
        modal: "32px",
        pill: "9999px",
      },
    },
  },
  plugins: [],
};