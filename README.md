# fingerprint-replica — open-source UI replica of fingerprint.to

**Live: https://iamfaraby.github.io/ · https://iamfaraby.github.io/demo.html**

A faithful, dependency-free static rebuild of the **fingerprint.to** landing page and demo
search experience, released under the MIT License and free for anyone, anywhere, forever.

> **Not affiliated with Fingerprint Technologies LLC.** This is an independent, educational
> and research-oriented UI reconstruction. All trademarks, branding and original copy remain
> the property of their respective owners. The demo search runs on a deterministic local
> mock-data engine — it performs no real lookups and collects no data.

## What's inside

| Path | Purpose |
| --- | --- |
| `index.html` | Landing page: hero, how-it-works, capability bento, profile card, security, API reference with 5 language tabs, testimonials, FAQ, CTA |
| `demo.html` | Search demo: streaming result grid/table, platform filters, view switcher, JSON export, profile detail drawer |
| `css/styles.css` | All styles and design tokens, recovered from the original site's compiled CSS |
| `js/app.js` | Landing behaviour: hero search, FAQ accordion, coverage grid, live-bar animation, API snippet highlighter + copy |
| `js/demo.js` | Deterministic mock search engine (seeded PRNG), filtering, export, drawer, history |

No build step, no bundler, no npm dependencies, no tracking. Five files.

## Run locally

```bash
# any static file server works
python -m http.server 8123
# → http://localhost:8123
```

Or just open `index.html` in a browser. The demo page is also reachable directly at
`demo.html?type=username&q=john_doe`.

## Deploy your own copy (free)

The site is plain static files, so every static host works out of the box:

**GitHub Pages** — push the repo, then in *Settings → Pages* pick branch `main`, folder `/`.

**Cloudflare Pages** — connect the repo, framework preset "None", build command empty,
output directory `/`. Free tier includes HTTPS and a custom domain.

**Netlify / Vercel** — drag-and-drop the folder, or connect the repo with no build command
and publish directory `.`.

### Using a custom domain

Full record-by-record instructions (Cloudflare Pages, GitHub Pages, Netlify, Vercel) are in
[`deploy/DNS.md`](deploy/DNS.md). For GitHub Pages there's also a helper:

```bash
./scripts/set-domain.sh your-domain.site   # writes CNAME and prints the DNS records
```

1. Buy the domain (or use one you already own).
2. Add it in your host's dashboard and follow the DNS instructions (usually a `CNAME` for
   `www` and an `A`/`ALIAS` for the apex).
3. HTTPS is issued automatically by GitHub Pages, Cloudflare Pages, Netlify and Vercel.

> `fingerprint.site`, `footprint.to` and `fingerprint.com` are all taken — the first two are
> parked and for sale by third parties, the third is an active company site. None of them
> belong to this project. Use your own domain instead.

## Customising

Design tokens live at the top of `css/styles.css`:

```css
:root {
  --bg:#171717; --surface:#2f2f2f; --surface-hover:#3a3a3a;
  --border:#424242; --text:#ececec; --text-secondary:#a8a8a8;
  --accent:#1e6dd5; --accent-hover:#1759b3;
  --accent-text:#60a5fa; --accent-text-hover:#93c5fd;
  --font-sans:"DM Sans",system-ui,sans-serif;
  --font-mono:"JetBrains Mono",ui-monospace,monospace;
}
```

The mock engine is seeded from the query, so the same search always returns the same
profiles — handy for screenshots and tests. Swap `buildProfiles()` in `js/demo.js` if you
want to plug in a real data source.

## Contributing

Issues and pull requests are welcome. Keep the project dependency-free: plain HTML, CSS and
vanilla JS only. Please do not add real scraping, real personal data, or anything that would
turn this into a working people-search service.

## License

[MIT](LICENSE) © 2026 fingerprint.site replica contributors. Use it, fork it, ship it,
sell it — no permission needed.
