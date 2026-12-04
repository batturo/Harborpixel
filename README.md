# PixelHarbor

Marketing website for **PixelHarbor** — AI websites & apps, lead generation and automation for Canadian companies.

Live at **https://www.harborpixel.ca** (GitHub Pages, domain at GoDaddy).

## Stack
Plain HTML, CSS and JavaScript. No build step.

| File | Purpose |
| --- | --- |
| `index.html` | Home page (all sections) |
| `styles.css` | Styles |
| `script.js` | Menu, animations, use-case tabs, ROI calculator, contact form |
| `privacy.html` | Privacy policy |
| `CNAME` | Custom domain for GitHub Pages |

## Local preview
```bash
python3 -m http.server 8080
```
Then open http://localhost:8080.

## Contact form
By default the form opens the visitor's email app addressed to `hello@harborpixel.ca`.
To receive submissions directly, paste a Formspree form URL into `FORM_ENDPOINT` in `script.js`.

## DNS for harborpixel.ca (GoDaddy)
At your domain registrar add:

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `batturo.github.io` |

The repo's **Settings → Pages** has the custom domain `www.harborpixel.ca` with **Enforce HTTPS** on.
