import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './emails/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: '#171717',
        ivory: '#F7F3EA',
        'ivory-soft': '#FAF7F2',
        'ivory-deep': '#EFE8DA',
        sand: '#EFE8DA',
        gold: '#B08D57',
        'gold-accessible': '#7D5F32',
        muted: '#6F6A62',
        white: '#FFFFFF',
      },
      fontFamily: {
        serif: [
          'var(--font-cormorant)',
          'var(--font-devanagari-serif, Georgia)',
          'Georgia',
          'serif',
        ],
        sans: [
          'var(--font-inter)',
          'var(--font-devanagari-sans, system-ui)',
          'system-ui',
          '-apple-system',
          'sans-serif',
        ],
      },
    },
  },
  plugins: [],
};

export default config;
