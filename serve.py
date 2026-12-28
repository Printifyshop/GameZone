"""Serve the prebuilt GameZone app locally."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
import os

root = Path(__file__).resolve().parent / "dist"
if not (root / "index.html").is_file():
    raise SystemExit("Voer eerst pnpm build uit.")
os.chdir(root)

class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        path = urlsplit(self.path).path
        if not Path(self.translate_path(path)).exists() and not Path(path).suffix:
            self.path = "/index.html"
        super().do_GET()

if __name__ == "__main__":
    print("GameZone draait op http://127.0.0.1:8080")
    ThreadingHTTPServer(("127.0.0.1", 8080), Handler).serve_forever()
