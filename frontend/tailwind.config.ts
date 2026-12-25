import type { Config } from 'tailwindcss';

const token = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ['selector', '[data-theme="dark"]'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Named after what they are drawn from: pond water, morning mist, and Dhaka's flowering street trees.
        // These change with the theme; their values are in globals.css.
        ink: { DEFAULT: token('ink'), soft: token('ink-soft') },
        surface: token('surface'),
        pond: { DEFAULT: token('pond'), light: token('pond-light') },
        mist: { DEFAULT: token('mist'), deep: token('mist-deep') },
        sun: { DEFAULT: '#F8BD1C', dark: '#E9AA00', light: token('sun-light') },
        flame: { DEFAULT: token('flame'), light: token('flame-light') },
        line: token('line'),
        // These stay the same, because the text on them does too.
        onsun: '#12302E',
        pine: '#17695E',
        jarul: '#6D4E97',
        brick: '#BE3519',
        deep: token('deep'),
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
