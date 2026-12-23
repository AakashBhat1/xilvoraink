import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        page: '#FFFFFF',
        surface: '#F7F7F7',
        'surface-soft': '#F6F3F2',
        'surface-container': '#F0EDED',
        lime: '#D8FD34',
        'lime-hover': '#CDF126',
        'lime-dim': '#B2D400',
        olive: '#546500',
        ink: '#050505',
        charcoal: '#303030',
        muted: '#6B6B6B',
        border: '#E8E8E8',
        'dark-band': '#050505',
        'dark-surface': '#1B1C1C',
        'dark-muted': '#C6C6C7',
        success: '#3F6A00',
        warning: '#B45309',
        error: '#FF3B30',
        // Compatibility aliases so existing semantic utilities map cleanly to DESIGN.md
        primary: '#050505',
        navy: '#050505',
        secondary: '#303030',
        lightBlue: '#F6F3F2',
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', '-apple-system', 'sans-serif'],
        editorial: ['Newsreader', 'Georgia', 'Cambria', 'serif'],
        serif: ['Newsreader', 'Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
      },
      fontSize: {
        'display-hero': ['3.5rem', { lineHeight: '4rem', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-hero-mobile': ['2.25rem', { lineHeight: '2.625rem', letterSpacing: '-0.02em', fontWeight: '700' }],
        'headline-lg': ['2.5rem', { lineHeight: '3rem', letterSpacing: '-0.015em', fontWeight: '700' }],
        'headline-md': ['1.625rem', { lineHeight: '2rem', letterSpacing: '-0.01em', fontWeight: '500' }],
        'headline-sm': ['1.125rem', { lineHeight: '1.5rem', letterSpacing: '0px', fontWeight: '500' }],
        'book-title': ['1.25rem', { lineHeight: '1.625rem', letterSpacing: '-0.01em', fontWeight: '500' }],
        'abstract-body': ['1.0625rem', { lineHeight: '1.6875rem', letterSpacing: '0px', fontWeight: '400' }],
      },
      maxWidth: {
        container: '1280px',
        reading: '680px',
      },
      borderRadius: {
        cover: '4px',
        editorial: '4px',
        card: '12px',
      },
      boxShadow: {
        ambient: '0 4px 16px rgba(5, 5, 5, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
