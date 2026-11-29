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

socketserver.TCPServer.allow_reuse_address = True
with socketserver.TCPServer(('', PORT), NoCache) as httpd:
    print(f'Haunted Mansion GP → http://localhost:{PORT}  (Ctrl+C to stop)')
    webbrowser.open(f'http://localhost:{PORT}')
    httpd.serve_forever()
