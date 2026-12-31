"""Loopback-only static server for release checks. HTTPS-only directives are omitted."""
import argparse
import http.server
import tomllib
from pathlib import Path
from fnmatch import fnmatch
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
RULES = tomllib.loads((ROOT / "netlify.toml").read_text(encoding="utf-8"))["headers"]

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT / "dist"), **kwargs)

    def end_headers(self):
        path = urlsplit(self.path).path
        for rule in RULES:
            if fnmatch(path, rule["for"]):
                for key, value in rule["values"].items():
                    if key.lower() == "strict-transport-security":
                        continue
                    self.send_header(key, value.replace("; upgrade-insecure-requests", ""))
        super().end_headers()

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=4173)
    args = parser.parse_args()
    http.server.ThreadingHTTPServer(("127.0.0.1", args.port), Handler).serve_forever()
