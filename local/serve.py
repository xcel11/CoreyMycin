"""Serve the bundled CoreyMycin files only on the local computer."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent.parent
HOST = "127.0.0.1"
PORT = 8765
ASSETS = {
    "/", "/index.html", "/ocr/patient-screenshot.js",
    "/ocr/vendor/tesseract.min.js", "/ocr/vendor/worker.min.js",
    "/ocr/vendor/tesseract-core-lstm.wasm.js", "/ocr/vendor/eng.traineddata.gz",
}
POLICY = (
    "default-src 'none'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'; "
    "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; "
    "connect-src 'self'; worker-src 'self'; font-src 'self' data:; "
    "base-uri 'none'; frame-ancestors 'none'; form-action 'none'"
)

class LocalHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map, ".js": "text/javascript"}

    def send_head(self):
        if self.headers.get("Host") != f"{HOST}:{PORT}" or urlsplit(self.path).path not in ASSETS:
            self.send_error(404)
            return None
        return super().send_head()

    def end_headers(self):
        self.send_header("Content-Security-Policy", POLICY)
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

if __name__ == "__main__":
    handler = partial(LocalHandler, directory=str(ROOT))
    try:
        server = ThreadingHTTPServer((HOST, PORT), handler)
    except OSError as error:
        raise SystemExit(f"Could not start CoreyMycin on {HOST}:{PORT}: {error}")
    print(f"Open http://{HOST}:{PORT}/ in Chrome or Edge. Press Ctrl+C to stop the local server.", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
