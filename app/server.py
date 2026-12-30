"""Local teaching server. Bind Docker's host port to loopback for practice."""
import hmac
import json
import os
import socket
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from retrieval import MODEL, answer

print("Loading model…")
MODEL_DATA = json.loads(MODEL.read_bytes())
print("Model loaded")
PAGE = Path("chat.html").read_bytes()
INVITE = os.getenv("INVITE_CODE")
INFO = {
    "version": os.getenv("VERSION", "v2"),
    "pod": socket.gethostname(),
    "greeting": os.getenv("GREETING", "Hello from ChaiGPT"),
    "requiresInvite": INVITE is not None,
}


class Chat(BaseHTTPRequestHandler):
    timeout = 10

    def log_message(self, *args):
        # Keep requests, invite codes and chat text out of logs.
        pass

    def send(self, data, status=200, mime="application/json"):
        if not isinstance(data, bytes):
            data = json.dumps(data).encode()
        self.send_response(status)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        route = urlsplit(self.path).path
        if route in ("/live", "/started", "/ready"):
            self.send({"status": "ok"})
        elif route in ("/api/info", "/chat/api/info"):
            self.send(INFO)
        elif route in ("/", "/chat") or route.startswith("/chat/"):
            self.send(PAGE, mime="text/html; charset=utf-8")
        else:
            self.send({"error": "Unknown route"}, 404)

    def do_POST(self):
        if urlsplit(self.path).path not in ("/api/chat", "/chat/api/chat", "/chat"):
            return self.send({"error": "Unknown route"}, 404)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 65536:
                return self.send({"error": "Send 1–65536 bytes of JSON."}, 400)
            data = json.loads(self.rfile.read(size))
            if not isinstance(data, dict):
                raise ValueError()
            message = data.get("message")
            history = data.get("history", [])
            invite = data.get("invite", "")
            if not isinstance(message, str) or not 0 < len(message.strip()) <= 500:
                raise ValueError()
            if not isinstance(history, list) or not all(isinstance(x, str) for x in history):
                raise ValueError()
            if not isinstance(invite, str):
                raise ValueError()
        except (ValueError, RecursionError):
            return self.send({"error": "Send a JSON message of 1–500 characters."}, 400)
        if INVITE is not None and (not INVITE or not hmac.compare_digest(invite.encode(), INVITE.encode())):
            return self.send({"error": "Check the preview invite code."}, 403)
        reply = answer(MODEL_DATA, message, history[-12:], INFO["version"])
        event = f"version={INFO['version']} reply={'ok' if reply else 'empty'}"
        with Path("/logs/chat.log").open("a", encoding="utf-8") as log:
            print(event, file=log)
        self.send(dict(INFO, reply=reply))


if __name__ == "__main__":
    with ThreadingHTTPServer(("", 8080), Chat) as server:
        print("Listening on port 8080")
        server.serve_forever()
