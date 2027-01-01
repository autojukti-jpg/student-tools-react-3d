/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Noto Sans Bengali"', 'sans-serif'],
        sans: ['Inter', '"Noto Sans Bengali"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        horizon: {
          bg: 'var(--bg-primary)',
          surface: 'var(--bg-surface)',
          muted: 'var(--bg-muted)',
          navy: 'var(--navy-deep)',
          'navy-mid': 'var(--navy-primary)',
          border: 'var(--border-subtle)',
          heading: 'var(--text-heading)',
          text: 'var(--text-primary)',
          body: 'var(--text-body)',
          subtext: 'var(--text-secondary)',
          primary: 'var(--brand-blue)',
          indigo: '#173B70',
          emerald: 'var(--brand-emerald)',
          amber: '#F59E0B',
        },
      },
      boxShadow: {
        card: '0 1px 2px rgba(15, 23, 42, 0.04), 0 6px 20px -10px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 4px 12px rgba(15, 23, 42, 0.06), 0 14px 28px -12px rgba(37, 99, 235, 0.16)',
        hero: '0 24px 60px -20px rgba(11, 18, 32, 0.45)',
      },
    },
  },
  plugins: [],
};
