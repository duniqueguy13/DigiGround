/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './app/**/*.{ts,tsx,js,jsx}',
    './components/**/*.{ts,tsx,js,jsx}',
    './Drop.tsx',
  ],
  theme: {
    extend: {
      colors: {
        dg: {
          accent:  '#c0392b',
          accentH: '#e74c3c',
          dim:     '#7a1f17',
          bg:      '#000000',
          panel:   '#0d0d0d',
          card:    '#111111',
          border:  '#1f1f1f',
          text:    '#f0f0f0',
          muted:   '#666666',
        },
      },
      animation: {
        'spin-slow': 'spin 20s linear infinite',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
