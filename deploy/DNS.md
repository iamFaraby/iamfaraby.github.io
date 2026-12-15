# Custom domain setup (free static hosting)

Everything the site needs is already in this repo. Pick a host, buy a domain, paste two
records, done.

> The domain must be **yours** first. `fingerprint.site`, `footprint.to` and `fingerprint.com`
> are all taken (the first two are parked and for sale; the third is an active company site).

---

## Recommended: Cloudflare Pages

Best for a custom domain: free DNS, free hosting, automatic HTTPS, and apex (`example.com`)
works without extra tricks.

1. **Register the domain** at Cloudflare Registrar (at-cost pricing, no markup) or any
   registrar and add it to Cloudflare (free plan, change nameservers to the two Cloudflare
   gives you).
2. **Create the Pages project** — Cloudflare dashboard → *Workers & Pages* → *Create* →
   *Pages* → *Connect to Git* → pick the repo. Build command: **empty**. Output directory:
   **`/`**.
3. **Attach the domain** — project → *Custom domains* → *Set up a custom domain* → enter your
   apex. Cloudflare creates the records for you. If you'd rather add them by hand:

   | Type | Name | Target | Proxy |
   | --- | --- | --- | --- |
   | `CNAME` | `@` | `YOUR-PROJECT.pages.dev` | Proxied (orange cloud) |
   | `CNAME` | `www` | `YOUR-PROJECT.pages.dev` | Proxied (orange cloud) |

   (Cloudflare flattens the apex `CNAME`, which is why no `A` record is needed.)
4. HTTPS is issued automatically; enable *Always Use HTTPS* under SSL/TLS → Edge Certificates.

---

## Alternative: GitHub Pages

The repo is already a git repo on `main` — no build step, so Pages serves it as-is.

1. **Push to GitHub** (create an empty repo, then):
   ```bash
   git remote add origin https://github.com/YOUR-USER/fingerprint-replica.git
   git push -u origin main
   ```
2. **Enable Pages** — repo → *Settings* → *Pages* → Source: *Deploy from a branch* →
   `main` / `/ (root)` → Save.
3. **Set the domain** — either type it into *Custom domain* in Settings → Pages, or run:
   ```bash
   ./scripts/set-domain.sh example.com
   ```
   That writes the `CNAME` file GitHub reads and prints the records below.
4. **Add DNS at your registrar** — for the apex:

   | Type | Name | Value |
   | --- | --- | --- |
   | `A` | `@` | `185.199.108.153` |
   | `A` | `@` | `185.199.109.153` |
   | `A` | `@` | `185.199.110.153` |
   | `A` | `@` | `185.199.111.153` |
   | `AAAA` | `@` | `2606:50c0:8000::153` |
   | `AAAA` | `@` | `2606:50c0:8001::153` |
   | `AAAA` | `@` | `2606:50c0:8002::153` |
   | `AAAA` | `@` | `2606:50c0:8003::153` |

   And for `www` (replace `YOUR-USER` with your GitHub username):

   | Type | Name | Value |
   | --- | --- | --- |
   | `CNAME` | `www` | `YOUR-USER.github.io` |

   If you only use `www`, a single `CNAME` record pointing at `YOUR-USER.github.io` is enough
   and you can skip the `A`/`AAAA` rows.
5. Back in *Settings → Pages*, wait for the DNS check to go green and tick **Enforce HTTPS**.

---

## Alternative: Netlify / Vercel

Both work with zero config. Connect the repo (no build command, publish directory `.`), then
add the domain in the dashboard. Netlify tells you to use a `CNAME` to
`YOUR-SITE.netlify.app`; Vercel wants `A` → `76.76.21.21` for the apex and `CNAME` →
`cname.vercel-dns.com` for `www`. HTTPS is automatic on both.

---

## Verify after DNS propagates

```bash
dig +short example.com A          # should show the host's IPs
dig +short www.example.com CNAME  # should show the host's target
curl -sI https://example.com | head -1   # HTTP/2 200
```

Then open `https://example.com` and `https://example.com/demo.html` and confirm both load.

---

## Which name should I buy?

All of these were unregistered as of 15 Dec 2026 (check again before buying — status can
change):

| Name | Notes |
| --- | --- |
| `fingerprint-replica.site` | Clearest signal that it's a replica, not the real product |
| `fingerprint-replica.com` | Same, `.com` — usually ~$10–12/yr, no first-year promo games |
| `fingerprint-clone.com` | Shorter, `.com` |
| `fp-replica.site` | Shortest; avoids putting the brand in the domain (lowest trademark exposure) |
| `getfingerprint.site` | Product-style, but closer to the original brand — riskier |

Typical pricing: `.site` and `.xyz` first-year promos run about $1–5 with renewals around
$10–20; `.com` is about $10–12/year flat. Registrar renewal price matters more than the
first-year discount. Prefer Cloudflare Registrar or Namecheap/Porkbun over GoDaddy renewals.

Trademark note: the site is an unaffiliated replica. Putting `fingerprint` in the domain is
fine for a non-commercial educational project, but a neutral name like `fp-replica.site`
carries less risk if you ever plan to keep it long-term.
