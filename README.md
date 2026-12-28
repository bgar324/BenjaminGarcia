# Benjamin Garcia

My personal portfolio, with selected writing, experience, campus clubs, and projects.

**[bentgarcia.com](https://www.bentgarcia.com)**

## Stack

Static HTML, CSS, and vanilla JavaScript served directly from `public/` on Vercel. No framework or build step.

## Structure

```text
BenjaminGarcia/
├── public/                 # Deployed site root
│   ├── index.html          # Homepage and interactive sheets
│   ├── 404.html            # Not-found page
│   ├── blog/               # Standalone articles (annie, logit, policyc)
│   ├── projects/           # Project archive
│   ├── styles/             # Stylesheets
│   ├── scripts/            # Client-side modules
│   └── assets/             # Images, videos, fonts, icons, documents
├── scripts/                # Local preview server and asset generators
├── tests/                  # Playwright regression tests
├── resume/                 # LaTeX résumé source
├── package.json
└── vercel.json             # Output directory, redirects, rewrites, cache headers
```

## Local development

Python 3 is enough to run the local server:

```bash
python3 scripts/serve.py
```

Open [localhost:8765](http://127.0.0.1:8765). Pass `--port 8770` to use a different port.

`scripts/serve.py` mirrors Vercel's `public/` root, clean URLs, redirects, and document rewrites (`/resume.pdf`, `/policyc.pdf`, `/perspectevolver.pdf`).

## Tests

Requires Node.js 20 or newer:

```bash
npm ci
npx playwright install chromium
npm test
```

Run against Firefox or WebKit by installing their Playwright browsers and setting `BROWSER`:

```bash
npx playwright install firefox webkit
BROWSER=firefox npm test
BROWSER=webkit npm test
```

## Deployment

Pushes to `main` deploy automatically to Vercel. `vercel.json` serves `public/` with explicit `null` build settings and preserves legacy routes (`/ben` → `/`, `/archive` → `/projects`, `/resume` → `/resume.pdf`).

Asset generation notes live in [`scripts/README.md`](scripts/README.md). Earlier portfolio versions are preserved in Git tags (`portfolio-pre-cleanup-2026-12-27`, `portfolio-snoopy-launch-2026-10-05`, `portfolio-before-snoopy-2026-10-05`).
