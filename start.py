"""One-command offline launcher. Use --no-browser in a terminal or CI."""
import sys, subprocess, webbrowser, time, urllib.request
from pathlib import Path
def main():
    root=Path(__file__).resolve().parent
    options=['--party'] if '--party' in sys.argv else ['--lan'] if '--lan' in sys.argv else []
    p=subprocess.Popen([sys.executable,'server.py',*options],cwd=root)
    try:
        port=8790 if '--party' in options else 8787
        url=f'http://127.0.0.1:{port}/'
        for _ in range(60):
            if p.poll() is not None:raise SystemExit('Server exited. Check whether the local ports are already in use.')
            try:
                with urllib.request.urlopen(url,timeout=.5) as r:
                    if b'AXIOM Mission Control' in r.read()[:1200]:break
            except OSError:pass
            time.sleep(.15)
        else:raise SystemExit('Mission Control could not start.')
        if '--no-browser' not in sys.argv:webbrowser.open(url)
        print('Ready. Keep this terminal open. Ctrl+C to stop.',flush=True)
        return p.wait()
    except KeyboardInterrupt:return 0
    finally:
        if p.poll() is None:p.terminate();p.wait()
if __name__=='__main__':sys.exit(main())
