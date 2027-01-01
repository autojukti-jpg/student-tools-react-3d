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
          border: 'var(--border-subtle)',
          text: 'var(--text-primary)',
          subtext: 'var(--text-secondary)',
          primary: '#2563EB',
          indigo: '#4F46E5',
          emerald: '#10B981',
          amber: '#F59E0B',
        },
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 23, 42, 0.06), 0 8px 24px -8px rgba(15, 23, 42, 0.08)',
        'card-hover': '0 10px 30px -10px rgba(37, 99, 235, 0.18)',
      },
    },
  },
  plugins: [],
};
