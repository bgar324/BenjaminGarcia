#!/usr/bin/env python3
"""Generate static/og-king.png from the homepage headline, name and domain.

The card combines the dog favicon with copy read from index.html.
Rendering it again with unchanged inputs is a no-op.

Rendering embeds the repository's bundled Inter font in the temporary HTML,
so the card uses the same deterministic face as the page on every machine.

    python3 scripts/generate-og-image.py

When the bytes change, HTML image references advance to the next version.
The new filename also avoids caches associated with the older static/og.png.
"""

from __future__ import annotations

import base64
import html
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PUBLIC = ROOT / "public"
FONT_SOURCES = Path(__file__).resolve().parent / "font-sources"
HOMEPAGE = PUBLIC / "index.html"
OUTPUT = PUBLIC / "assets" / "images" / "og-king.png"

WIDTH = 1200
HEIGHT = 630
RENDER_TIMEOUT = 90

# Palette and type values copied from the :root block in styles.css.
BACKGROUND = "#fcfcfb"
FOREGROUND = "#2c2826"
SOFT = "color-mix(in srgb, #2c2826 86%, #fcfcfb)"
MUTED = "color-mix(in srgb, #2c2826 75%, #fcfcfb)"
SUBTLE = "color-mix(in srgb, #2c2826 64%, #fcfcfb)"
INTER_FONT = FONT_SOURCES / "inter-variable.woff2"
INTER_FONT_DATA_URI = "data:font/woff2;base64," + base64.b64encode(INTER_FONT.read_bytes()).decode("ascii")
EMBEDDED_FONT_FAMILY = "PortfolioEmbeddedInter"
FONT_FACE = f"""@font-face {{
  font-family: "{EMBEDDED_FONT_FAMILY}";
  src: url("{INTER_FONT_DATA_URI}") format("woff2");
  font-style: normal;
  font-weight: 100 900;
  font-display: block;
}}"""
FONT = f'"{EMBEDDED_FONT_FAMILY}", sans-serif'

CHROME_CANDIDATES = (
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
    "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
)


def find_chrome() -> str:
    for name in ("google-chrome", "chromium", "chromium-browser"):
        found = shutil.which(name)
        if found:
            return found
    for path in CHROME_CANDIDATES:
        if Path(path).is_file():
            return path
    sys.exit("no Chrome/Chromium binary found; install Chrome to render the card")


def text_of(markup: str) -> str:
    """Strip inline tags, decode entities, collapse whitespace."""
    stripped = re.sub(r"<[^>]+>", "", markup)
    return re.sub(r"\s+", " ", html.unescape(stripped).replace("\u00a0", " ")).strip()


def capture(pattern: str, source: str, label: str) -> str:
    match = re.search(pattern, source, re.DOTALL)
    if not match:
        sys.exit(f"could not read the {label} out of {HOMEPAGE.name}")
    return text_of(match.group(1))


def read_copy() -> dict[str, str]:
    source = HOMEPAGE.read_text(encoding="utf-8")
    canonical = capture(
        r'<link rel="canonical" href="([^"]+)"', source, "canonical URL"
    )
    host = canonical.split("//", 1)[-1].strip("/")
    return {
        "eyebrow": capture(
            r'<meta property="og:site_name" content="([^"]+)"', source, "site name"
        ),
        "headline": capture(
            r'<h1 id="home-heading">(.*?)</h1>', source, "homepage h1"
        ),
        "lead": capture(
            r'<p class="intro-copy">(.*?)</p>', source, "intro paragraph"
        ),
        # The card prints the bare domain even though the canonical host is www.
        "domain": host.removeprefix("www."),
    }


def build_document(copy: dict[str, str]) -> str:
    icon = "data:image/png;base64," + base64.b64encode(
        (PUBLIC / "assets" / "icons" / "favicon-dog-512.png").read_bytes()
    ).decode("ascii")
    headline = html.escape(copy["headline"]).replace(" that ", "<br>that ", 1)
    return f"""<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <style>
      {FONT_FACE}
      * {{ box-sizing: border-box; }}
      html, body {{
        margin: 0;
        width: {WIDTH}px;
        height: {HEIGHT}px;
        overflow: hidden;
      }}
      body {{
        position: relative;
        font-family: {FONT};
        background: {BACKGROUND};
        color: {FOREGROUND};
      }}
      .king {{
        position: absolute;
        left: 15px;
        top: 135px;
        width: 350px;
        height: 350px;
      }}
      .copy {{ position: absolute; left: 385px; top: 160px; }}
      .name {{
        margin-bottom: 34px;
        font-size: 27px;
        font-weight: 500;
        letter-spacing: -0.7px;
      }}
      h1 {{
        margin: 0;
        font-size: 70px;
        font-weight: 600;
        letter-spacing: -3.3px;
        line-height: 1.06;
      }}
      .domain {{
        position: absolute;
        bottom: 52px;
        left: 60px;
        font-size: 23px;
        color: #777570;
      }}
    </style>
  </head>
  <body>
    <img class="king" src="{icon}" alt="" />
    <div class="copy">
      <div class="name">{html.escape(copy["eyebrow"])}</div>
      <h1>{headline}</h1>
    </div>
    <div class="domain">{html.escape(copy["domain"])}</div>
  </body>
</html>
"""


def render(document: str) -> bytes:
    chrome = find_chrome()
    with tempfile.TemporaryDirectory() as workdir:
        work = Path(workdir)
        page = work / "card.html"
        page.write_text(document, encoding="utf-8")
        shot = work / "og.png"
        log = work / "chrome.log"
        # Chrome writes the screenshot and then keeps running (and its updater
        # outlives the browser), so its output goes to a file rather than an
        # inherited pipe, and the process is stopped once the image settles.
        with log.open("wb") as sink:
            browser = subprocess.Popen(
                [
                    chrome,
                    "--headless=new",
                    "--disable-gpu",
                    "--hide-scrollbars",
                    "--force-device-scale-factor=1",
                    "--virtual-time-budget=2000",
                    f"--window-size={WIDTH},{HEIGHT}",
                    f"--screenshot={shot}",
                    f"--user-data-dir={work / 'profile'}",
                    "--no-first-run",
                    "--no-default-browser-check",
                    page.as_uri(),
                ],
                stdout=sink,
                stderr=subprocess.STDOUT,
            )
            try:
                deadline = time.monotonic() + RENDER_TIMEOUT
                settled = -1
                while time.monotonic() < deadline:
                    if browser.poll() is not None:
                        break
                    size = shot.stat().st_size if shot.is_file() else 0
                    if size and size == settled:
                        break
                    settled = size
                    time.sleep(0.25)
            finally:
                if browser.poll() is None:
                    browser.terminate()
                    try:
                        browser.wait(timeout=10)
                    except subprocess.TimeoutExpired:
                        browser.kill()
        if not shot.is_file():
            tail = log.read_text(encoding="utf-8", errors="replace").strip()[-2000:]
            sys.exit(f"chrome failed to render the card:\n{tail}")
        return shot.read_bytes()


def bump_cache_version() -> int | None:
    """Advance share-image references, including the previous image filename."""
    pattern = re.compile(r"(assets/images/og(?:-king)?\.png\?v=)(\d+)")
    pages = sorted(
        path for path in PUBLIC.glob("**/*.html") if ".worktrees" not in path.parts
    )
    versions = {
        int(match.group(2))
        for page in pages
        for match in pattern.finditer(page.read_text(encoding="utf-8"))
    }
    if not versions:
        return None
    new_version = max(versions) + 1
    for page in pages:
        source = page.read_text(encoding="utf-8")
        updated = pattern.sub(f"assets/images/og-king.png?v={new_version}", source)
        if updated != source:
            page.write_text(updated, encoding="utf-8")
    return new_version


def main() -> None:
    copy = read_copy()
    for label in ("eyebrow", "headline", "lead", "domain"):
        print(f"{label:9} {copy[label]}")

    image = render(build_document(copy))
    if OUTPUT.is_file() and OUTPUT.read_bytes() == image:
        print(f"\n{OUTPUT.relative_to(ROOT)} already current ({len(image)} bytes)")
        return

    OUTPUT.write_bytes(image)
    version = bump_cache_version()
    print(f"\nwrote {OUTPUT.relative_to(ROOT)} ({len(image)} bytes)")
    if version is not None:
        print(f"bumped share-image references to assets/images/og-king.png?v={version}")


if __name__ == "__main__":
    main()
