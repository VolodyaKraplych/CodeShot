# CodeShot

Local-first code screenshot studio powered by **Bun 1.4.5**, **Svelte 5**, **CodeMirror 6**, and **Shiki**.

## Highlights

- **Catppuccin UI synced to OS**: Catppuccin Latte (light) and Catppuccin Mocha (dark) with automatic `prefers-color-scheme` tracking and manual `OS / Light / Dark` override.
- **OS locale detection**: Detects Ukrainian (`uk*`) automatically and falls back to English (`en`).
- **Flexible backgrounds**: Transparent (default for clean pasting into documents), pure White, Solid color, Gradient, or curated presets.
- **High-DPI Export**: One-click Copy PNG to clipboard, PNG download (`1x` / `2x` / `3x`), and vector SVG export.
- **Cloudflare Pages ready**: Includes `wrangler.jsonc`.

## Quick Start (Bun 1.4.5)

```bash
bun install
bun run dev
```

## Build & Test

```bash
bun run test
bun run typecheck
bun run build
```
