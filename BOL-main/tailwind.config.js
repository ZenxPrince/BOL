/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
      },
      colors: {
        surface: {
          0: '#0f0f0f',
          1: '#141414',
          2: '#1a1a1a',
          3: '#222222',
        },
        amber: {
          DEFAULT: '#C8873A',
          light:   '#E8A050',
          dim:     'rgba(200,135,58,0.12)',
        },
      },
    },
  },
  plugins: [],
}
