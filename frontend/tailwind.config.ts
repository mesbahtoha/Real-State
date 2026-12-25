import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Named after what they are drawn from: pond water, morning mist, and Dhaka's flowering street trees.
        ink: { DEFAULT: '#12302E', soft: '#47615E' },
        pond: { DEFAULT: '#17695E', dark: '#0F4F47', light: '#D6E8E2' },
        mist: { DEFAULT: '#EDF4F1', deep: '#DEEAE5' },
        sun: { DEFAULT: '#F8BD1C', dark: '#E9AA00', light: '#FEF0C4' },
        flame: { DEFAULT: '#BE3519', light: '#FBE3DC' },
        jarul: { DEFAULT: '#6D4E97', light: '#E9E1F3' },
        line: '#C8D9D3',
      },
      fontFamily: {
        sans: ['var(--font-body)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'var(--font-body)', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        hero: ['clamp(2.5rem, 1.5rem + 3.6vw, 4.25rem)', { lineHeight: '0.98', letterSpacing: '-0.02em' }],
        title: ['clamp(1.75rem, 1.35rem + 1.6vw, 2.75rem)', { lineHeight: '1.06', letterSpacing: '-0.015em' }],
      },
      maxWidth: { page: '80rem' },
    },
  },
  plugins: [],
};

export default config;
