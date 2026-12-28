"""In-memory revisioned collaboration for a trusted localhost or LAN."""
import secrets,string,json,ipaddress,math,time,asyncio
from urllib.parse import urlsplit
from websockets.asyncio.server import serve
IDS={'F','E','C','B',*[k+str(n) for k in 'MP' for n in range(1,5)]}
PADS={'E.+','E.-','E.S','B.+','B.-','C.S'}
for n in range(1,5):
    for p in 'ABC':PADS.update((f'E.{n}{p}',f'M{n}.{p}'))
def num(x,a,b):return type(x) in (int,float) and a<=x<=b
def valid(d):
    try:
        if type(d)!=dict or set(d)-{'parts','links','size','version','throttle','failed','trim22'} or d['version']!=2:return False
        if 'trim22' in d:
            t=d['trim22']
            bounds=dict(arm=2,finish=3,grams=3000,shape=2,pitch=500,kv=100000,chem=3,cells=64,cRate=999)
            if type(t)!=dict or set(t)!=set(bounds)|{'hand'}:return False
            if any(type(t[k])!=int or not 0<=t[k]<=maximum for k,maximum in bounds.items()):return False
            if type(t['hand'])!=list or len(t['hand'])!=4 or any(type(n)!=int or n not in (0,1) for n in t['hand']):return False
        if not num(d['throttle'],0,100) or set(d['parts'])!=IDS or set(d['size'])!=IDS:return False
        if 'failed' in d and (d['failed']!='M1' or d['parts']['M1']==-1):return False
        for k in IDS:
            if type(d['parts'][k])!=int or d['parts'][k] not in range(-1,3):return False
            xyz=d['size'][k]
            if type(xyz)!=list or len(xyz)!=3 or not all(num(x,.5,1.6) for x in xyz):return False
        if type(d['links'])!=list or len(d['links'])>60:return False
        seen=set()
        for l in d['links']:
            if type(l)!=dict or set(l)!={'a','b','joint'} or type(l['joint'])!=bool:return False
            pair=frozenset((l['a'],l['b']))
            if len(pair)!=2 or not pair<=PADS or pair in seen:return False
            if any(d['parts'][p.split('.')[0]]<0 for p in pair):return False
            seen.add(pair)
        return True
    except (TypeError,KeyError,IndexError):return False
rooms={}
def encode(r,kind='state'):
    return json.dumps(dict(type=kind,room=r['code'],revision=r['rev'],design=r['d'],members=len(r['peers'])),allow_nan=False)
async def publish(r,omit=None):
    data=encode(r)
    await asyncio.gather(*(w.send(data) for w in list(r['peers']) if w is not omit),return_exceptions=True)
async def room_handler(ws):
    r=None
    try:
        origin=ws.request.headers.get('Origin','')
        if origin:
            url=urlsplit(origin)
            if url.netloc!=ws.request.headers.get('Host') and (url.scheme!='http' or url.port!=8787 or url.hostname not in ('localhost',ws.local_address[0])):return await ws.close(1008,'Open the server page by IP')
        if ws.request.path=='/race':
            from racing import race
            return await race(ws)
        async for raw in ws:
            try:m=json.loads(raw)
            except (ValueError,RecursionError):m={}
            if type(m)!=dict:m={}
            action=m.get('type')
            if r is None:
                for code in list(rooms):
                    if not rooms[code]['peers'] and time.monotonic()-rooms[code]['last']>3600:del rooms[code]
                if action=='create' and valid(m.get('design')) and len(rooms)<100:
                    code=secrets.token_hex(4).upper()
                    while code in rooms:code=secrets.token_hex(4).upper()
                    r=rooms[code]=dict(code=code,d=m['design'],rev=0,peers=set(),last=time.monotonic())
                elif action=='join' and isinstance(m.get('room'),str):r=rooms.get(m['room'])
                if not r or len(r['peers'])>=12:
                    r=None
                    await ws.send('{"type":"denied"}');return
                r['peers'].add(ws)
                await ws.send(encode(r,'welcome'));await publish(r,ws);continue
            if action!='commit' or type(m.get('revision'))!=int or m['revision']!=r['rev'] or not valid(m.get('design')):
                await ws.send(encode(r,'conflict'));continue
            r['rev']+=1;r['d']=m['design']
            await ws.send(encode(r,'ack'));await publish(r,ws)
    finally:
        if r:
            r['peers'].discard(ws);r['last']=time.monotonic();await publish(r)
async def start(host,port=8788):
    return await serve(room_handler,host,port,max_size=32768,compression=None)
async def run(host):
    async with await start(host) as server:await server.serve_forever()
