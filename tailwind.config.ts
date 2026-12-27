import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        // --- Sun City palette ---------------------------------------------
        // Paper + ink
        sand: '#FBFAF7',          // page background
        'sand-deep': '#F1EFEA',   // alternating sections
        'sand-line': '#E4E0D8',   // hairlines
        ink: '#17201F',           // primary text
        'ink-soft': '#3E4A48',    // secondary text
        'ink-faint': '#5F6B69',   // captions, metadata

        // Accents
        sun: '#B5462A',           // terracotta, primary accent (5.4:1 on white)
        'sun-deep': '#933620',    // hover / pressed
        chile: '#9E2B25',         // deep red, serious accent
        gold: '#E0A43B',          // star on the mountain
        sage: '#0B6B6A',          // teal, second accent (6.3:1 on white)
        teal: '#0B6B6A',
        'teal-deep': '#084F4E',
        'teal-soft': '#E3F1EF',
        dusk: '#17201F',          // dark sections
        'dusk-deep': '#0F1615',

        // Legacy aliases (kept so nothing silently breaks)
        terracotta: '#C2603F',
        'desert-sage': '#7F9A80',
        'light-bg': '#FBFAF7',
      },
      fontFamily: {
        sans: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        outfit: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        heading: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        lora: ['var(--font-jakarta)', 'system-ui', 'sans-serif'],
        mono: ['ui-monospace', 'IBM Plex Mono', 'Menlo', 'monospace'],
      },
      maxWidth: {
        prose: '68ch',
      },
      borderRadius: {
        card: '1.25rem',
        xl2: '1.75rem',
      },
      boxShadow: {
        card: '0 1px 2px rgba(23,32,31,0.04), 0 10px 30px -18px rgba(23,32,31,0.35)',
        lift: '0 2px 4px rgba(23,32,31,0.05), 0 18px 40px -20px rgba(23,32,31,0.45)',
      },
      backgroundImage: {
        'sun-fade': 'linear-gradient(180deg, #FBFAF7 0%, #EEF5F3 100%)',
        'dusk-fade': 'linear-gradient(180deg, #17201F 0%, #0F1615 100%)',
      },
      keyframes: {
        rise: {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        menuIn: {
          '0%': { opacity: '0', transform: 'translateY(-6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        rise: 'rise 0.6s ease-out both',
        fadeIn: 'fadeIn 0.8s ease-out both',
        menuIn: 'menuIn 160ms ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
