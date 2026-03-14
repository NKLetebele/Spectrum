# SPECTRUM — Gradient Showcase

SPECTRUM is a React + Vite application for browsing, previewing, editing, and exporting curated CSS gradients.

Features
- Browse a curated gallery of gradients with live previews.
- Animated header preview showing a moving gradient.
- Edit gradient stops, exposure, contrast and phase in the inspector.
- Copy CSS, SVG, PNG or download images for any gradient.

Quick start

1. Install dependencies

```bash
npm install
```

2. Start dev server

```bash
npm run dev
```

Open http://localhost:8080/ to view the app.

Production build

```bash
npm run build
npm run preview
```

Data and editing
- Gradient data lives in `src/data/gradients.json`.
- Each gradient has: `id`, `name`, `description`, `css`, `stops`, `angle`, `author`, `category`.
- If a gradient is imported with only a `css` string and no `stops`, the editor falls back to the `css` string so the preview and exported CSS remain available.

Code stack
- Vite: ^5.4.19
- React: ^18.3.1
- TypeScript: ^5.8.3
- Tailwind CSS: ^3.4.17
- Fonts: @fontsource/montserrat, @fontsource/jetbrains-mono
- Notable deps: lucide-react, sonner, @tanstack/react-query, react-router-dom, zod

Troubleshooting
- If CSS fonts or imports are not taking effect, ensure `@import` rules appear before Tailwind `@tailwind` directives in `src/index.css`.
- If a gradient doesn't render in the inspector, check whether `stops` is empty; the editor now falls back to the `css` value when stops are absent.

Contact

Made by nkletebele.
