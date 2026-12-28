from pathlib import Path
import sys
exec(Path('tests/embedded_cdp.py').read_text().split("if 'inspect' in sys.argv:")[0])
def flight():
 d=js("document.querySelector('#ink').dataset.flight")
 return d and d.split('|')
def waitfor(fn,timeout=9):
 start=time.time()
 while time.time()-start<timeout:
  if fn():return
  time.sleep(.1)
 raise AssertionError((info(),flight(),errors))
def touch(t,*points):
 api('Input.dispatchTouchEvent',type='touch'+t,touchPoints=list(points))
 time.sleep(.16)
def btnPos(q,id):
 x,y,ok=js("""(()=>{let el=document.querySelector(%s);const b=el.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;return [x,y,el.contains(document.elementFromPoint(x,y))]})()"""%json.dumps(q))
 assert ok,(q,x,y)
 return dict(x=x,y=y,id=id)
if 'fly' in sys.argv:
 click('#begin');click('#demo');click('tab:5')
 waitfor(lambda:flight() and float(flight()[4])>3)
 print('Snap kit → Fly',flight());assert float(flight()[3])>1.5 and float(flight()[2])<-1
 snap(tag+'fly25')
 click('cruise25');y=float(flight()[2]);waitfor(lambda:float(flight()[2])<y-1.5);click('cruise25')
 click('deck22');click('tab:0');click('#resetB');click('part22:0');click('swap:1')
 saved=js("localStorage.getItem('axiom.portfolio.design.v1')")
 click('tab:5');assert 'Launch needs a fix' in info()
 click('loan25');time.sleep(.8);assert 'Explore' in info();click('trainEnd25')
 assert saved==js("localStorage.getItem('axiom.portfolio.design.v1')")
 print('PASS auto-wire, flight, Forward, brake and preserving unfinished design')
else:
 click('#multi25');snap(tag+'hub25');click('duel25');time.sleep(1.5)
 print('Duel panel',info());snap(tag+'duel25')
 a=btnPos('[data-pilot="0"][data-yaw="1"]',0);b=btnPos('[data-pilot="1"][data-yaw="-1"]',1)
 def readings():return list(map(float,js("[0,1].map(i=>document.querySelector('#dial25'+i).dataset.heading)")))
 touch('Start',a);touch('Start',a,b);time.sleep(.45);touch('End',a)
 first=readings();time.sleep(.38);second=readings();touch('End');print('Yaw',first,second)
 assert first[0]>5 and first[1]<-5 and abs(second[0]-first[0])<3 and second[1]<first[1]-5
 click('quitDuel25');click('pair25');click('offer25');time.sleep(5)
 print('WebRTC',info(),js("document.querySelector('#inner .peer25 p')?.innerText"))
 click('cancelPair25');click('solo')
 waitfor(lambda:flight() and float(flight()[3])>1.5,12);print('Racing',flight());snap(tag+'race25')
 b=point('#rightStick');touch('Start',b);b['y']-=42;touch('Move',b)
 waitfor(lambda:float(flight()[2])<-5)
 touch('End')
 print('Gate',info(),flight())
 assert 'Gate 2' in info();click('raceExit25');assert 'Choose your race' in info()
 print('PASS simultaneous steering, individual release and offline AI gate')
assert not errors,errors
