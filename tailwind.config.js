/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./404.html",
    "./diensten/**/*.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Saira Variable", "Saira", "sans-serif"],
      },
      colors: {
        bakublue: "#065495",
        bakubluehover: "#48759c",
      },
    },
  },
  plugins: [],
};
