import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/app/**/*.{ts,tsx}',
    './src/components/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: '#1e66f5',
          50: '#eef5ff',
          100: '#dbe8ff',
          200: '#b7d1ff',
          300: '#8bb7ff',
          400: '#5a97ff',
          500: '#1e66f5',
          600: '#184fbe',
          700: '#133e96',
          800: '#0e2f72',
          900: '#0a2356'
        }
      },
      borderRadius: {
        '2xl': '1rem'
      }
    }
  },
  plugins: []
};

export default config;
