# Static Portfolio

This portfolio is fully static and content-driven.

## Structure

- `index.html` – semantic shell with no hardcoded personal content
- `css/styles.css` – responsive layout and visual system
- `js/app.js` – bootstrap, theme toggle, navigation, SEO, scroll reveal
- `js/renderers.js` – dynamic section renderers
- `data/portfolio.json` – single source of truth for all content
- `assets/` – optional images, resume PDF, icons, and social previews

## Editing

Update only `data/portfolio.json` to change content.

Sections render only when the matching JSON data exists.
Empty arrays are hidden automatically.

## Notes

- Replace the placeholder social links with real URLs.
- Put the downloadable resume URL in `data/portfolio.json` and point the CTA to it.
- Add an Open Graph image in `assets/` if needed.

## Local run

Because this is a static site, open it through any static server or hosting platform.

Examples:

- VS Code Live Server
- Python `http.server`
- GitHub Pages
- Netlify
- Cloudflare Pages
