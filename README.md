# Webcom Media

The deployed homepage is the static, responsive Webcom Media agency site at the repository root. It includes Services, How We Work, AI automation, Team, Discovery, and Footer sections.

## Run locally

```sh
npm ci
npm run dev
```

## Build

```sh
npm run build
```

The Vite build copies the homepage and its assets from `public/` into `dist/`. GitHub Pages deploys `dist/` from the `main` branch. The original React source is retained under `src/` for reference; the current homepage is served from the root `index.html`.

The AI assistant widget is a scripted front-end demo and does not connect to a live AI service.
