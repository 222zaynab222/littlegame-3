#!/usr/bin/env python3
"""Start the game locally: python3 serve.py  then open http://localhost:8000

Same as `python3 -m http.server`, but it tells the browser never to cache files,
so every change to the code shows up on a normal refresh.
"""
import http.server, os, socketserver, webbrowser

PORT = 8000
os.chdir(os.path.dirname(os.path.abspath(__file__)))

class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        super().end_headers()

# The game is made of ~80 small JS modules that the browser requests all at once:
# answer them in parallel (threads) with a long queue, otherwise some requests are
# refused and the game never starts.
class Server(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True
    request_queue_size = 128

with Server(('', PORT), NoCache) as httpd:
    print(f'Haunted Mansion GP → http://localhost:{PORT}  (Ctrl+C to stop)')
    webbrowser.open(f'http://localhost:{PORT}')
    httpd.serve_forever()
