/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#d96923", // dreamy neon copper/orange
        secondary: "#e85d04", // bright glowing orange
        dark: "#100c08", // deep espresso black
        card: "#1a130c", // dark brown card
        gold: "#c5a059", // legacy
        white: "#f4f0ec", // warm dreamy white
      }
    },
  },
  plugins: [],
}
