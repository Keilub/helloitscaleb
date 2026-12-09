"""Preview the site at http://localhost:8000 without installing Hugo.

    python3 preview.py

Serves the prebuilt pages in _preview/ and pulls images, fonts and files from static/.
(For the real build, use `hugo server` instead. _preview/ is only for a quick look.)
"""
import http.server, os, socketserver, webbrowser

ROOT = os.path.dirname(os.path.abspath(__file__))
PORT = 8000

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **kw):
        super().__init__(*a, directory=ROOT, **kw)
    def translate_path(self, path):
        rel = os.path.relpath(super().translate_path(path), ROOT)
        for base in ('_preview', 'static'):
            candidate = os.path.join(ROOT, base, rel)
            if os.path.exists(candidate):
                return candidate
        return os.path.join(ROOT, '_preview', '__missing__')
    def send_head(self):
        # Safari asks for videos in pieces ("Range" requests); answer those so MP4s play
        rng = self.headers.get('Range', '')
        path = self.translate_path(self.path)
        if not rng.startswith('bytes=') or not os.path.isfile(path):
            return super().send_head()
        size = os.path.getsize(path)
        start, _, end = rng[6:].split(',')[0].strip().partition('-')
        try:
            if start == '':
                start, end = max(0, size - int(end)), size - 1
            else:
                start, end = int(start), (int(end) if end else size - 1)
        except ValueError:
            return super().send_head()
        end = min(end, size - 1)
        if start > end or start >= size:
            self.send_response(416)
            self.send_header('Content-Range', f'bytes */{size}')
            self.end_headers()
            return None
        f = open(path, 'rb')
        f.seek(start)
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
        self.send_header('Content-Length', str(end - start + 1))
        self.end_headers()
        self._remaining = end - start + 1
        return f
    def copyfile(self, source, outputfile):
        left = getattr(self, '_remaining', None)
        if left is None:
            return super().copyfile(source, outputfile)
        while left > 0:
            chunk = source.read(min(65536, left))
            if not chunk: break
            outputfile.write(chunk)
            left -= len(chunk)
        self._remaining = None
    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Cache-Control', 'no-store')   # always show the newest images, never an old cached copy
        super().end_headers()
    def send_error(self, code, message=None, explain=None):
        # show the site's own "page not found" page, like Netlify does
        page = os.path.join(ROOT, '_preview', '404', 'index.html')
        if code == 404 and os.path.exists(page):
            body = open(page, 'rb').read()
            self.send_response(404)
            self.send_header('Content-Type', 'text/html; charset=utf-8')
            self.send_header('Content-Length', str(len(body)))
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(body)
            return
        super().send_error(code, message, explain)

socketserver.ThreadingTCPServer.allow_reuse_address = True
socketserver.ThreadingTCPServer.daemon_threads = True
with socketserver.ThreadingTCPServer(("", PORT), Handler) as httpd:
    print(f"Previewing at http://localhost:{PORT}  (Ctrl+C to stop)")
    try: webbrowser.open(f"http://localhost:{PORT}")
    except Exception: pass
    httpd.serve_forever()
