/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--canvas-rgb) / <alpha-value>)',
        surface: 'rgb(var(--surface-rgb) / <alpha-value>)',
        ink: 'rgb(var(--ink-rgb) / <alpha-value>)',
        'ink-muted': 'rgb(var(--ink-muted-rgb) / <alpha-value>)',
        majolica: {
          DEFAULT: 'rgb(var(--majolica-rgb) / <alpha-value>)',
          deep: 'rgb(var(--majolica-deep-rgb) / <alpha-value>)',
          foreground: 'rgb(var(--majolica-fg-rgb) / <alpha-value>)',
        },
        saffron: {
          DEFAULT: 'rgb(var(--saffron-rgb) / <alpha-value>)',
          soft: 'rgb(var(--saffron-soft-rgb) / <alpha-value>)',
        },
        vine: 'rgb(var(--vine-rgb) / <alpha-value>)',
        line: 'rgb(var(--line-rgb) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['"Golos Text"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Philosopher"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
};
