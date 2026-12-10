from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import os, threading, webbrowser
os.chdir(Path(__file__).resolve().parent)
if __name__ == '__main__':
    server=ThreadingHTTPServer(('127.0.0.1',8765),SimpleHTTPRequestHandler)
    url='http://127.0.0.1:8765/'
    print(url)
    threading.Timer(.5,lambda:webbrowser.open(url)).start()
    server.serve_forever()
