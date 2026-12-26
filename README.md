# La Strada Nuova: website redesign concept

A design concept for [lastradanuova.com](https://lastradanuova.com/). It is **not** the restaurant's official website and has not been approved by the restaurant. The name, logo, menus and photos belong to La Strada Nuova.

## Run it

Needs Node 22 or later.

```bash
npm install
npm run images   # makes the web-sized photos (a minute or two)
npm run build    # writes the site to dist/
npm run serve    # http://127.0.0.1:4173/
```

## Check it

```bash
npm run check         # content against the saved live pages, layout, interactions, accessibility
npm run check:speed   # Lighthouse, mobile settings (needs Google Chrome)
```

`npm run check` needs the Playwright browsers once: `npx playwright install chromium webkit`.

## Where things are

- `content/`: menus and settings (`site.json` has the sign-up address and photo notes switch)
- `src/`: templates, styles and scripts
- `source/`: saved copies of the live site's pages, photos and PDFs
- `CONTENT_REPORT.md`: wording changes, open questions and what is needed before launch
