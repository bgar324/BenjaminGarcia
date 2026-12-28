# Scripts

## Preview server

```bash
python3 scripts/serve.py [--port 8765]
```

Serves `public/` locally with clean URLs, redirects, and PDF rewrites matching `vercel.json`.

## Asset generators

Install Python dependencies once before regenerating fonts or images:

```bash
python3 -m pip install -r scripts/generators/requirements.txt
```

| Asset | Command |
| --- | --- |
| Social preview image | `python3 scripts/generators/generate-og-image.py` |
| PolicyC figures and data | `python3 scripts/generators/generate-policyc-charts.py` |
| Page font subsets | `python3 scripts/generators/build-inter-page-fonts.py` |
| Diagram font subset | `python3 scripts/generators/build-inter-diagram-font.py` |
| Embedded SVG fonts | `python3 scripts/generators/embedded_inter_font.py` |
| Navigation vendor bundle | `python3 scripts/generators/vendor-navigation.py` |

Source Inter variable fonts and licenses live under `scripts/generators/font-sources/` so they stay out of `public/`.
