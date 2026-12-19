# ChromaMood — Color Palette Generator

A production-grade, 100% client-side **Color Palette Generator** studio built with clean HTML, CSS, and vanilla JavaScript, styled with **Tailwind CSS (CDN)** and **Google Fonts (`Inter` & `JetBrains Mono`)**.

Enter any mood (such as `sunset`, `cyberpunk`, `calm study`, or `emerald luxury`) or pick a harmony mode to generate 5 cohesive UI colors with interactive swatch cards, a live UI preview, real-time WCAG 2.1 contrast calculation, and instant CSS/Tailwind code exports.

## Features

- **Mood & HSL Color Harmony Engine**
  - Maps mood keywords and curated presets to harmonious base hues, saturation profiles, and polarity.
  - Supports **4 Harmony Modes**: `Dark-UI`, `Analogous`, `Complementary`, and `Triadic`.
  - Deterministic hashing fallback ensures even custom moods generate cohesive palettes.
  - Press **Spacebar** (or click **Generate**) to cycle fresh variations while keeping locked colors fixed.
- **5 Interactive Swatch Cards**
  - Sleek tall swatch cards with smooth hover expansion on desktop and responsive grid layout on mobile/tablet.
  - Displays suggested **UI Role** (`Background`, `Surface`, `Primary Accent`, `Secondary Accent`, `Text`), creative color name, and HSL values.
  - Clickable **HEX** and **RGB** pills that copy to clipboard and trigger sleek toast notifications.
  - **Lock/Unlock** toggle per swatch so pinned colors persist during regeneration.
- **Live UI Preview & WCAG 2.1 Contrast Calculator**
  - Real-time sample profile/analytics card, chart, buttons, badges, and progress bar styled directly from the 5 active palette tokens.
  - Live **WCAG Contrast Ratio** badge comparing **Background vs. Text** (e.g., `16.8:1 · AAA`), plus **Surface vs. Text** ratio.
- **Export Code Modal**
  - One-click ready-to-copy snippets for **CSS Custom Properties (`:root`)**, **Tailwind Config**, and **JSON Tokens**.
- **Undo & Persistence**
  - Undo history stack restores previous palettes effortlessly.
  - Persists active palette, mood, harmony mode, and locks in `localStorage`.

## Tech Stack

- **HTML5** (semantic, accessible markup with ARIA labels and keyboard support)
- **CSS3** (`styles.css` — custom hover expansion transitions, ambient studio grid, modal & toast animations, reduced-motion support)
- **Vanilla JavaScript (ES6+)** (`app.js` — zero dependencies, zero build step, zero API keys)
- **Tailwind CSS** (via CDN)
- **Google Fonts** (`Inter` & `JetBrains Mono`)

## Folder Structure

```text
color-palette-generator/
├── index.html      # Studio layout, controls, Live UI Preview, and Export modal
├── styles.css      # Custom dark studio theme, swatch transitions, preview tokens, and animations
├── app.js          # Mood dictionary, HSL harmony engine, WCAG calculator, clipboard & export logic
├── .env.example    # Optional placeholder template (no secrets required)
├── .gitignore      # Standard exclusions for logs, OS files, env files, and build outputs
└── README.md       # Documentation and local setup instructions
```

## Getting Started

Because ChromaMood is 100% client-side with zero build step or backend dependencies, you can run it in seconds:

### Option 1: Open directly
Open `index.html` directly in any modern browser.

### Option 2: Run a local static server (recommended for clipboard API support)
```bash
# Using Python 3
python -m http.server 8080

# Or using Node.js (npx)
npx serve -l 8080
```
Then visit `http://localhost:8080` in your browser.

## Environment Variables

No environment variables or API keys are required. See `.env.example` for optional commented placeholders.

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Generate a new palette (respecting locked swatches) |
| `Esc` | Close the Export Code modal |
| `Enter` | Apply the typed mood keyword |

## License

MIT
