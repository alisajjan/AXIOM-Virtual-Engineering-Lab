"""Rebuild deterministically and run the offline regression suite from this directory."""
import os,sys,subprocess
from pathlib import Path
from build import bundle
root=Path(__file__).resolve().parent
os.chdir(root)
if (root/'index.html').read_bytes()!=bundle().encode('utf-8'):
    raise SystemExit('Run python build.py after editing the source.')
print('PASS reproducible offline demo', flush=True)
for test in ('r22','summit','pilot24','flight25','taxi26','lab27'):
    subprocess.run(['node','tests/'+test+'.cjs'],check=True)
for test in ('race','test_rooms','peers','ollama24'):
    subprocess.run([sys.executable,'-B','tests/'+test+'.py'],env={**os.environ,'PYTHONPATH':str(root)},check=True)
print('PASS 6 simulator suites, 4 local integration suites')
