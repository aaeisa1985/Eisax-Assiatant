# مصروفي — Design Direction & Token System

## Direction Note
- **Audience:** Single user on mobile (iOS Safari / Android Chrome installed as a PWA, plus a centered mobile-proportioned frame on desktop). Egyptian Arabic RTL interface with natural `dir="auto"` support for Arabic and English transaction descriptions.
- **Mood:** Calm, precise, trustworthy — modern private-banking restraint with flat elevated surfaces, 1px hairline borders, zero emojis, and zero decorative gradient blobs.
- **Theme:** Light and Dark modes (`data-theme="light"` / `data-theme="dark"`), defaulting to `prefers-color-scheme`, persisted in `localStorage` (`masrofi.theme`), and applied before first paint.
- **Type:** `IBM Plex Sans Arabic` + `Inter` (with `font-display: swap` and system fallbacks). All amounts, counts, dates, and times use `.num` (`font-variant-numeric: tabular-nums lining-nums`). Mobile inputs are `>= 16px` to prevent Safari auto-zoom.
- **Accent:** Deep Teal (`#0F766E`) used strictly for the primary CTA, active tab indicator, selected account/chip state, and focus rings.

## Token Layers
1. **Primitives (`tokens.css`):** Raw palette values (`--slate-*`, `--teal-*`, `--emerald-*`, `--rose-*`, `--amber-*`). Never referenced directly in components.
2. **Semantic (`tokens.css`):** Meaning-based variables (`--bg`, `--surface-1`, `--surface-2`, `--surface-3`, `--border`, `--border-strong`, `--text-1`, `--text-2`, `--text-3`, `--accent`, `--accent-hover`, `--on-accent`, `--accent-soft`, `--accent-text`, `--up`, `--up-soft`, `--down`, `--down-soft`, `--warning`, `--warning-soft`, `--focus`, `--shadow-1`, `--shadow-sheet`, plus `--cat-food` through `--cat-other` for spending categories).

## Smart AI Assistant UX Rules
- **No AI slop:** No sparkle icons, glowing borders, or chat bubbles. The smart input bar sits cleanly as a standard hairline card (`--surface-1`, `1px solid var(--border)`).
- **Preview before commit:** Every AI-parsed text, bank SMS, or voice transcription opens `#aiPreviewSheet` so the user verifies or edits amount, category, and account before saving.
- **Key isolation:** The Groq API key lives solely in `localStorage` (`masrofi.groq.key`) and is never written into source files or JSON backups.

## Do / Don't
- **Do:** Use `var(--...)` tokens for every color, font size, spacing (`4/8px` scale), radius (`6–16px`), motion (`120–200ms`), and z-index.
- **Do:** Keep numbers, currency values, and LTR strings isolated with `direction: ltr; unicode-bidi: isolate;` inside RTL layouts.
- **Do:** Maintain `>= 44×44px` touch targets on mobile and visible `:focus-visible` outlines.
- **Don't:** Put raw hex colors or `rgb()` values in `styles.css` or inline styles.
- **Don't:** Use emojis as icons, glowing drop shadows on dark mode, or native `window.confirm()` dialogs.
