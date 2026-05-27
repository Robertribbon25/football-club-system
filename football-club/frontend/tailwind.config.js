/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f4ff', 100: '#e0e9ff', 200: '#c0d1ff', 300: '#93b2ff',
          400: '#608bff', 500: '#3b67ff', 600: '#1a44f5', 700: '#1232e1',
          800: '#1429b4', 900: '#16278e', 950: '#111955',
        },
        accent: { 400: '#fb923c', 500: '#f97316', 600: '#ea6b0e' },
        dark: { 800: '#1e2139', 900: '#141627', 950: '#0d0f1e' },
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body: ['"DM Sans"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'gradient-dark': 'linear-gradient(135deg, #0d0f1e 0%, #141627 50%, #1e2139 100%)',
        'gradient-primary': 'linear-gradient(135deg, #1a44f5 0%, #3b67ff 100%)',
        'gradient-accent': 'linear-gradient(135deg, #f97316 0%, #fb923c 100%)',
      },
    },
  },
  plugins: [],
}
