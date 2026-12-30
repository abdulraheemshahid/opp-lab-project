"""Run with python3 gympulse.py. The app listens only on this computer."""
import argparse
import json
import sqlite3
import webbrowser
from contextlib import closing
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from club import Club

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
HAS_STUDIO = all((ROOT / "studio" / name).is_file() for name in ("__init__.py", "studio.js"))
if HAS_STUDIO:
    from studio import Studio

ASSETS = {
    "/": ("web/index.html", "text/html"),
    "/style.css": ("web/style.css", "text/css"),
    "/app.js": ("web/app.js", "text/javascript"),
    "/floor.js": ("web/floor.js", "text/javascript"),
    "/studio.js": ("studio/studio.js", "text/javascript"),
}


def request(mode, action="state", data=None, directory=DATA, now=None):
    if mode not in ("demo", "live"):
        raise ValueError("Choose Demo or Live.")
    directory.mkdir(exist_ok=True, parents=True)
    with closing(sqlite3.connect(directory / (mode + ".sqlite3"))) as db, db:
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys=ON")
        db.execute("BEGIN IMMEDIATE")
        club = Club(db, now or datetime.now())
        club.setup()
        if mode == "demo" and not db.execute("SELECT 1 FROM members").fetchone():
            club.demo()
        if HAS_STUDIO:
            studio = Studio(club)
            studio.setup(mode == "demo")
        if action.startswith("studio.") and HAS_STUDIO:
            studio.apply(action[7:], data)
        else:
            if action == "archive" and HAS_STUDIO:
                studio.before_archive(data["member_id"])
            if action != "state":
                club.apply(action, data)
        result = club.snapshot()
        if HAS_STUDIO:
            result["studio"] = studio.snapshot()
        return result


class Handler(BaseHTTPRequestHandler):
    def allowed(self):
        port = self.server.server_port
        hosts = (f"127.0.0.1:{port}", f"localhost:{port}")
        return self.headers.get("Host") in hosts and self.headers.get("Origin") in (
            None, *("http://" + host for host in hosts))

    def respond(self, code, body, mime="application/json"):
        if isinstance(body, dict):
            body = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", mime + "; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if not self.allowed():
            return self.respond(403, {})
        if self.path not in ASSETS:
            return self.respond(404, {})
        file, mime = ASSETS[self.path]
        if self.path == "/studio.js" and not HAS_STUDIO:
            return self.respond(200, b"", mime)
        self.respond(200, (ROOT / file).read_bytes(), mime)

    def do_POST(self):
        if not self.allowed() or self.path != "/api" or self.headers.get("X-GymPulse") != "1":
            return self.respond(403, {"error": "Use the local GymPulse window."})
        try:
            n = int(self.headers.get("Content-Length", 0))
            if not 0 < n <= 1000000:
                raise ValueError("Request must be under 1 MB.")
            body = json.loads(self.rfile.read(n))
            if not isinstance(body["data"], dict) or not isinstance(body["action"], str):
                raise ValueError("Expected an action and an object.")
            result = request(body["mode"], body["action"], body["data"])
        except (KeyError, TypeError, AttributeError, sqlite3.ProgrammingError, OverflowError):
            self.respond(400, {"error": "Incomplete or invalid fields."})
        except ValueError as error:
            self.respond(400, {"error": str(error)})
        except sqlite3.IntegrityError:
            self.respond(409, {"error": "Duplicate entry or missing record. Refresh and retry."})
        except (OSError, sqlite3.Error):
            self.respond(500, {"error": "Check the data folder and database permissions."})
        else:
            self.respond(200, result)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="GymPulse local gym dashboard")
    parser.add_argument("--port", type=int, default=8765)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    with ThreadingHTTPServer(("127.0.0.1", args.port), Handler) as server:
        url = f"http://127.0.0.1:{server.server_port}"
        print(f"GymPulse is running at {url}  •  Ctrl+C to stop", flush=True)
        if not args.no_browser:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
