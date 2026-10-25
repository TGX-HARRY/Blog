/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        dark: {
          bg: '#08090C',
          surface: '#0D0F14',
          card: '#11141B',
          elevated: '#171B24',
          border: '#272A35',
          text: '#F5F5F7',
          muted: '#A1A1AA',
          dim: '#71717A',
        },
        accent: {
          purple: '#A78BFA',
          cyan: '#67E8F9',
          violet: '#8B5CF6',
          fuchsia: '#C084FC',
        },
        status: {
          success: '#34D399',
          warning: '#FBBF24',
          error: '#FB7185',
        },
        // Semantic aliases
        ink: {
          50: '#F5F5F7',
          100: '#E4E4E7',
          200: '#D4D4D8',
          300: '#A1A1AA',
          400: '#71717A',
          500: '#52525B',
          600: '#3F3F46',
          700: '#272A35',
          800: '#171B24',
          900: '#11141B',
          950: '#08090C',
        },
        brand: {
          50: '#FAF5FF',
          100: '#F3E8FF',
          200: '#E9D5FF',
          300: '#D8B4FE',
          400: '#C084FC',
          500: '#A78BFA', // Primary accent
          600: '#8B5CF6',
          700: '#7C3AED',
          800: '#6D28D9',
          900: '#4C1D95',
          950: '#2E1065',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['Playfair Display', 'Newsreader', 'Georgia', 'serif'],
        display: ['Manrope', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      boxShadow: {
        'glow-purple': '0 0 30px -5px rgba(167, 139, 250, 0.15)',
        'glow-cyan': '0 0 30px -5px rgba(103, 232, 249, 0.15)',
        'dark-card': '0 8px 30px rgba(0, 0, 0, 0.45)',
        'dark-elevated': '0 12px 40px rgba(0, 0, 0, 0.6)',
      },
    },
  },
  plugins: [],
}
