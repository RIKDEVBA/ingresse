/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'background': '#050807', // Fundo Principal: Preto
        'surface': '#1A1A1A', // Superfícies (Cards, Modais): Grafite Escuro
        'primary': '#ffdb88', // Cor de Destaque Primária: Dourado Ancestral
        'secondary': '#84ffc7', // Cor de Destaque Secundária: Verde Pirata
        'text-primary': '#EFEFEF', // Texto Principal: Branco Suave
        'text-secondary': '#B3B3B3', // Texto Secundário: Cinza
      },
      fontFamily: {
        'teko': ['Teko', 'sans-serif'], // Títulos
        'inter': ['Inter', 'sans-serif'], // Corpo de texto
      },
      backdropFilter: {
        'blur': 'blur(10px)',
      },
      backgroundOpacity: {
        '85': '0.85',
        '90': '0.90',
      },
      animation: {
        'button-hover': 'button-hover 0.2s ease-in-out',
        'fade-in': 'fade-in 0.3s ease-in-out',
        'pulse-once': 'pulse-once 1s cubic-bezier(0.4, 0, 0.6, 1)',
      },
      keyframes: {
        'button-hover': {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-2px)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pulse-once': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.7' },
        }
      },
    },
  },
  plugins: [],
}
