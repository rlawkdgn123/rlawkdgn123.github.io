#!/usr/bin/env python3
"""로컬 미리보기 서버. 캐시를 끄기 때문에 새로고침하면 항상 최신 파일이 보입니다.

    python serve.py          # http://localhost:8000
    python serve.py 3000     # 포트 지정
"""
import http.server
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8000


class NoCacheHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, must-revalidate')
        self.send_header('Expires', '0')
        super().end_headers()

    def send_head(self):
        # Drop the browser's conditional-request headers. Without this the
        # server answers 304 Not Modified and the browser keeps its stale copy.
        for header in ('If-Modified-Since', 'If-None-Match'):
            if header in self.headers:
                del self.headers[header]
        return super().send_head()


if __name__ == '__main__':
    socketserver.TCPServer.allow_reuse_address = True
    with socketserver.TCPServer(('127.0.0.1', PORT), NoCacheHandler) as httpd:
        print('http://localhost:%d  (Ctrl+C to stop)' % PORT)
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print('\nstopped')
