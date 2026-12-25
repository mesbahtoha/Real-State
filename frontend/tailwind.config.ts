import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef6ff',
          100: '#d9eaff',
          500: '#0e63c9',
          600: '#0b52a8',
          700: '#0a4488',
          DEFAULT: '#0e63c9',
          foreground: '#ffffff',
        },
        secondary: { DEFAULT: '#0f172a', foreground: '#ffffff' },
        background: '#ffffff',
        surface: '#f8fafc',
        foreground: '#0f172a',
        muted: { DEFAULT: '#f1f5f9', foreground: '#64748b' },
        border: '#e2e8f0',
        success: '#16a34a',
        warning: '#d97706',
        danger: '#dc2626',
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
