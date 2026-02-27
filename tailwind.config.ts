import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ['Oswald', 'sans-serif'],
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        midnight: '#080f08',
        navy: '#0d1a0d',
        'navy-light': '#142414',
        'green-brand': '#16a34a',
        'green-glow': '#4ade80',
        'green-muted': '#86efac',
        teal: '#14b8a6',
        'teal-glow': '#2dd4bf',
        'star-white': '#e2e8f0',
        'mist': '#94a3b8',
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'night-sky': 'radial-gradient(ellipse at top, #142414 0%, #080f08 70%)',
      },
      boxShadow: {
        'glow-green': '0 0 20px rgba(74, 222, 128, 0.25)',
        'glow-teal': '0 0 20px rgba(45, 212, 191, 0.3)',
        'glow-sm': '0 0 10px rgba(74, 222, 128, 0.15)',
      },
      animation: {
        'twinkle': 'twinkle 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        twinkle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.2' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
}
export default config
