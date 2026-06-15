/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        agil: {
          yellow: '#FFD100',
          black: '#1A1A1A',
          red: '#E30613',
        },
        primary: '#2D4F53',
        accent: '#FFD100',
        muted: '#F1F5F9',
        border: '#E2E8F0',
        input: '#E2E8F0',
        card: '#FFFFFF',
        destructive: '#EF4444',
        success: '#22C55E',
        warning: '#F59E0B',
      },
      fontFamily: {
        sans: ['DM Sans', 'sans-serif'],
      },
      borderRadius: {
        lg: '0.875rem',
      },
    },
  },
  plugins: [],
}

