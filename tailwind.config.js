/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        void: '#FBF7EF',
        surface: {
          DEFAULT: '#FFFFFF',
          lowest: '#FFFFFF',
          low: '#FBF7EF',
          container: '#F1E8D8',
          high: '#F3E3B8',
          highest: '#E4CD9A',
          bright: '#FFFFFF',
        },
        velvet: {
          DEFAULT: '#8A6A2C',
          light: '#C6A15B',
          dark: '#6B5B45',
          glass: 'rgba(255, 255, 255, 0.65)',
        },
        gold: {
          DEFAULT: '#C6A15B',
          light: '#E4CD9A',
          shimmer: '#B8934C',
          dark: '#8A6A2C',
          border: 'rgba(198, 161, 91, 0.4)',
        },
        emerald: {
          DEFAULT: '#3E3428',
          light: '#E4CD9A',
          dark: '#6B5B45',
        },
        champagne: {
          DEFAULT: '#3E3428',
          muted: '#6B5B45',
          blush: '#9C7A35',
        },
      },
      backgroundColor: {
        velvet: '#F3E3B8',
      },
      textColor: {
        void: '#3E3428',
        gold: {
          DEFAULT: '#6B5B45',
          light: '#3E3428',
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'serif'],
        sans: ['Poppins', 'Arial', 'sans-serif'],
      },
      letterSpacing: {
        widest: '0.25em',
        extrawide: '0.35em',
      },
      boxShadow: {
        'gold-glow': 'inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 6px 20px rgba(198, 161, 91, 0.25)',
        'gold-subtle': '0 0 10px rgba(198, 161, 91, 0.15)',
        'velvet-depth': '0 12px 40px -10px rgba(107, 91, 69, 0.18)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2.5s infinite linear',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
