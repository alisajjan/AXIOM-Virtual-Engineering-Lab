"""Two independent Chromium profiles on the downloadable host. CDP ports 9282, 9283."""
from pathlib import Path
import sys,re,time
source=Path('tests/embedded_cdp.py').read_text().split("if 'inspect' in sys.argv:")[0]
def client(port):
 d={'sys':sys}
 exec(source.replace('9282',str(port)).replace("snap(tag+'start')",""),d)
 return d
a,b=client(9282),client(9283)
def waitfor(check,t=14):
 end=time.time()+t
 while time.time()<end:
  if check():return
  time.sleep(.1)
 raise AssertionError([x['info']() for x in (a,b)])
def flight(p):
 v=p['js']("document.querySelector('#ink').dataset.flight")
 return v and v.split('|')
def touch(p,type,*pts):p['api']('Input.dispatchTouchEvent',type='touch'+type,touchPoints=list(pts))
def steer(p):
 pos=p['point']('#rightStick')
 touch(p,'Start',pos)
 pos['y']-=37
 touch(p,'Move',pos)
def rival(p):return p['js']("document.querySelector('#ink').dataset.rivals")
def state(p):
 d=p['js']("document.querySelector('#ink').dataset.taxi||''")
 return d.split('|')
def board(p):return p['js']("document.getElementById('seats27')?.innerText||''")
def rival27(p):return p['js']("document.getElementById('ink').dataset.peers27||''")
for p in (a,b):
 p['click']('#evtol26')
 waitfor(lambda:p['js']("document.querySelector('#ink').dataset.airframe==='evtol'"))
 p['click']('lab27:race')
a['click']('host27')
waitfor(lambda:re.search(r'Room [0-9A-F]{8}',a['info']()))
code=re.search(r'Room ([0-9A-F]{8})',a['info']()).group(0)[5:]
b['js']('document.getElementById("code27").value="'+code+'"')
b['click']('join27')
waitfor(lambda:'P2' in board(a) and 'P1' in board(b))
print('PASS distinct seats',board(a),board(b))
for p in (a,b):p['click']('ready27')
waitfor(lambda:all(state(p)[0]=='Manual' for p in (a,b)),35)
print('Automatic climb',state(a),state(b))
steer(a);steer(b)
waitfor(lambda:all(' s' in board(p) and board(p).count(' s')==2 for p in (a,b)),48)
for p in (a,b):touch(p,'End')
print('PASS all gates from both clients',board(a),board(b),rival27(a),rival27(b))
assert '2@' in rival27(a) and '1@' in rival27(b)
a['snap']('sprint27')
for p in (a,b):
 p['click']('hangar26')
 assert 'Build & wire' in p['info']()
 assert not p['errors'],p['errors']
print('PASS eVTOL lobby, shared takeoff, stick flight, visible peer updates, server gate timing and exit')
