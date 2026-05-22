import type { Config } from 'tailwindcss'

export default {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: 'var(--bg)',
        paper: 'var(--paper)',
        panel: 'var(--panel)',
        ink: 'var(--ink)',
        'ink-dim': 'var(--ink-dim)',
        'ink-mute': 'var(--ink-mute)',
        rule: 'var(--rule)',
        accent: 'var(--accent)',
        'tag-bg': 'var(--tag-bg)',
        'tag-ink': 'var(--tag-ink)',
        check: 'var(--check)',
        warn: 'var(--warn)',
        ready: 'var(--ready)',
        'code-bg': 'var(--code-bg)',
        selection: 'var(--selection)',
      },
      borderRadius: {
        sm: 'var(--rad-sm)',
        md: 'var(--rad-md)',
        lg: 'var(--rad-lg)',
        pill: 'var(--rad-pill)',
      },
      boxShadow: {
        card: 'var(--shadow)',
      },
      fontFamily: {
        serif: 'var(--serif)',
        display: 'var(--display)',
        sans: 'var(--sans)',
        mono: 'var(--mono)',
      },
    },
  },
  plugins: [],
} satisfies Config
