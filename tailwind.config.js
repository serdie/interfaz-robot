/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        hud: {
          bg: '#05080d',
          panel: '#0a1220',
          panel2: '#0f1a2e',
          border: '#1e3a5f',
          accent: '#00e5ff',
          accent2: '#00ff9d',
          warn: '#ffb300',
          danger: '#ff3b5c',
          text: '#c8e6ff',
          mute: '#5f7a9e',
        },
      },
      fontFamily: {
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
        display: ['"Rajdhani"', '"Orbitron"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        hud: '0 0 0 1px rgba(0,229,255,.18), 0 0 24px rgba(0,229,255,.08)',
        glow: '0 0 20px rgba(0,229,255,.35)',
      },
      backgroundImage: {
        grid:
          'linear-gradient(rgba(0,229,255,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(0,229,255,.06) 1px, transparent 1px)',
        scan:
          'repeating-linear-gradient(0deg, rgba(0,229,255,.03) 0px, rgba(0,229,255,.03) 1px, transparent 1px, transparent 3px)',
      },
      animation: {
        pulse2: 'pulse2 2s ease-in-out infinite',
        blink: 'blink 1.2s steps(2, start) infinite',
        sweep: 'sweep 4s linear infinite',
      },
      keyframes: {
        pulse2: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '.35' },
        },
        blink: {
          '0%,100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        sweep: {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
      },
    },
  },
  plugins: [],
};
