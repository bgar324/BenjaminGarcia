#!/usr/bin/env python3
"""Preview public/ locally with clean URLs and document rewrites matching Vercel."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
REWRITES = {
    "/resume.pdf": "/assets/documents/resume.pdf",
    "/policyc.pdf": "/assets/documents/policyc.pdf",
    "/perspectevolver.pdf": "/assets/documents/perspectevolver.pdf",
}
REDIRECTS = {
    "/resume": "/resume.pdf",
    "/static/resume.pdf": "/resume.pdf",
    "/archive": "/projects",
    "/ben": "/",
}


class PreviewHandler(SimpleHTTPRequestHandler):
    def do_GET(self):
        parsed = urlsplit(self.path)
        target = REDIRECTS.get(parsed.path)
        if target:
            location = f"{target}?{parsed.query}" if parsed.query else target
            self.send_response(308)
            self.send_header("Location", location)
            self.end_headers()
            return
        super().do_GET()

    def translate_path(self, path):
        clean = urlsplit(path).path
        rewritten = REWRITES.get(clean)
        if rewritten:
            return str(PUBLIC / rewritten.lstrip("/"))
        resolved = Path(super().translate_path(path))
        if resolved.is_dir():
            index = resolved / "index.html"
            if index.is_file():
                return str(index)
        elif not resolved.suffix:
            html = resolved.with_suffix(".html")
            if html.is_file():
                return str(html)
        return str(resolved)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--port", type=int, default=8765)
    args = parser.parse_args()
    handler = partial(PreviewHandler, directory=str(PUBLIC))
    with ThreadingHTTPServer(("127.0.0.1", args.port), handler) as server:
        print(f"Serving public/ at http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
