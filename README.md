# PixelHarbor

Marketing website for **PixelHarbor** — AI websites & apps, lead generation and automation for Canadian companies.

Live at **https://www.pixelharbor.ca** (GitHub Pages).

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
By default the form opens the visitor's email app addressed to `hello@pixelharbor.ca`.
To receive submissions directly, create a form at Formspree (or similar) and paste its URL into `FORM_ENDPOINT` in `script.js`.

## DNS for pixelharbor.ca
At your domain registrar add:

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | `<your-github-username>.github.io` |

Then in the repo: **Settings → Pages → Custom domain** = `www.pixelharbor.ca`, and tick **Enforce HTTPS** once the certificate is issued.
