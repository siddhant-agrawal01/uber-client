/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'uber-black': '#000000',
        'uber-white': '#FFFFFF',
        'uber-gray-50': '#F6F6F6',
        'uber-gray-100': '#EEEEEE',
        'uber-blue': '#276EF1',
        'uber-green': '#05A357',
      },
      fontFamily: {
        'uber-move': ['Uber Move', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
