import os,urllib.request as u,sys,json,time,base64
sys.path.insert(0,'.')
from websockets.sync.client import connect
def api(req,**kwargs):
 global i
 i+=1
 sock.send(json.dumps(dict(id=i,method=req,params=kwargs)))
 while True:
  m=json.loads(sock.recv(timeout=15))
  if m.get('method')=='Runtime.exceptionThrown':
   err=m['params']['exceptionDetails'];print('ERROR',err.get('exception',{}).get('description',err['text'])[:300],flush=True);errors.append(err['text'])
  if m.get('id')==i:
   if 'error' in m:raise Exception(m['error'])
   return m['result']
def js(code):
 r=api('Runtime.evaluate',expression=code,returnByValue=True)
 if 'exceptionDetails'in r:raise Exception(r['result'].get('description','')[:230])
 return r['result'].get('value')
def snap(name):
 os.makedirs('evidence',exist_ok=True)
 time.sleep(.25)
 open('evidence/'+name+'.png','wb').write(base64.b64decode(api('Page.captureScreenshot',format='png')['data']))
i=0; errors=[]
sock=connect(next(t for t in json.load(u.urlopen('http://127.0.0.1:9282/json')) if t["type"]=="page")['webSocketDebuggerUrl'],proxy=None,ping_interval=None,max_size=20000000)
api('Runtime.enable')
print(js('navigator.userAgent'),js('document.body.innerText.slice(0,270)'),flush=True)
def point(action):
 sel=action if action.startswith('#') else '[data-act="'+action+'"]'
 xy=js("""(()=>{let e=document.querySelector(%s);if(!e)return null;e.scrollIntoView({block:'nearest',inline:'nearest'});let b=e.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;return [x,y,e.contains(document.elementFromPoint(x,y))]})()"""%json.dumps(sel))
 assert xy and xy[2],(action,xy,js("document.querySelector('#inner').innerText.slice(0,230)"))
 return dict(x=xy[0],y=xy[1])
def click(action,hold=.06):
 p=point(action)
 if mob:
  api('Input.dispatchTouchEvent',type='touchStart',touchPoints=[p]);time.sleep(hold);api('Input.dispatchTouchEvent',type='touchEnd',touchPoints=[])
 else:
  for state in ('mousePressed','mouseReleased'):
   api('Input.dispatchMouseEvent',type=state,button='left',clickCount=1,**p);time.sleep(hold if state=='mousePressed' else .02)
 time.sleep(.21)
def size(w,h):
 global mob
 mob=w<900
 api('Emulation.setDeviceMetricsOverride',width=w,height=h,deviceScaleFactor=1,mobile=mob)
 api('Emulation.setTouchEmulationEnabled',enabled=mob)
 time.sleep(.4)
def info():
 return js("document.querySelector('#inner').innerText.slice(0,200)")
def press(action):
 sel=action if action.startswith('#') else '[data-act="'+action+'"]'
 point(action)
 js("document.querySelector("+json.dumps(sel)+").click()")
 time.sleep(.2)
tag=sys.argv[1]
size(*{'desk':(1366,768),'phone':(390,844),'wide':(844,390)}[tag])
if mob:api("Emulation.setTouchEmulationEnabled",enabled=True)
print(js('[window.innerWidth,window.innerHeight]'),flush=True)
snap(tag+'start')
