import http.server
import socketserver
import webbrowser
import os
import sys

PORT = 8020
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)

def run():
    os.chdir(DIRECTORY)
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        url = f"http://localhost:{PORT}"
        print("=" * 60)
        print(f"🚀 Raghav Khandal Portfolio is running live at: {url}")
        print(f"📁 Root directory: {DIRECTORY}")
        print("💡 Press Ctrl+C in this terminal to stop the server.")
        print("=" * 60)
        try:
            webbrowser.open(url)
        except Exception:
            pass
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\nShutting down portfolio server. Goodbye!")
            sys.exit(0)

if __name__ == "__main__":
    run()
