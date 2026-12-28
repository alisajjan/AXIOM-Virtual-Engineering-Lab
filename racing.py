"""Gate sequence, speed envelope and time are checked by the host. Flight is client-simulated."""
import secrets,time,math,json,asyncio
from websockets.exceptions import ConnectionClosed
rooms={}
def numeric(x,limit):return type(x) in (int,float) and -limit<=x<=limit
def valid_track(path):
    if type(path)!=list or not 2<=len(path)<=12:return False
    prev=[0,0,0]
    for pt in path:
        if type(pt)!=list or len(pt)!=3 or not all(numeric(v,32) for v in pt) or not 1<=pt[2]<=10:return False
        if math.dist(prev,pt)<3:return False
        prev=pt
    return True
def reset(p):
    p.update(pos=[0,0,0],splits=[],ready=False,at=0)
def motion(p,r,pos,now):
    elapsed=now-r['go']
    if not r['go'] or not 0<=elapsed<=300 or len(p['splits'])>=len(r['track']):return False
    if type(pos)!=list or len(pos)!=3 or not all(numeric(v,120) for v in pos) or not 0<=pos[2]<=15:return False
    dt=elapsed-p['at']
    if dt<.03 or math.dist(pos,p['pos'])>min(12,22*dt+.08):return False
    p.update(pos=pos,at=elapsed)
    if math.dist(pos,r['track'][len(p['splits'])])<=1.45:p['splits'].append(round(elapsed,3))
    return True
async def publish(r):
    now=time.monotonic()
    players=[{k:p[k] for k in ['id','pos','ready','splits']}|{'online':p['socket'] is not None} for p in r['players'].values()]
    raw=json.dumps(dict(type='race',code=r['code'],track=r['track'],site=r['site'],round=r['round'],elapsed=now-r['go'] if r['go'] else None,players=players))
    await asyncio.gather(*(p['socket'].send(raw) for p in r['players'].values() if p['socket']),return_exceptions=True)
async def race(ws):
    r=p=None
    try:
        async for raw in ws:
            try:m=json.loads(raw)
            except (ValueError,RecursionError):continue
            if type(m)!=dict:continue
            now=time.monotonic();op=m.get('op')
            if not p:
                for key in list(rooms):
                    v=rooms[key]
                    if now-v['last']>1800 and not any(q['socket'] for q in v['players'].values()):del rooms[key]
                if op=='create' and len(rooms)<64 and valid_track(m.get('track')):
                    if m.get('mode')=='taxi27' and m['track']!=[[0,-9,6],[0,-20,6],[0,-30,6]]:return await ws.close(1008)
                    site=m.get('site')
                    if type(site)!=list or len(site)!=2 or not numeric(site[0],90) or not numeric(site[1],180):return await ws.close(1008)
                    code=secrets.token_hex(4).upper()
                    r=rooms[code]=dict(code=code,mode='taxi27' if m.get('mode')=='taxi27' else 'drone',players={},track=m['track'],site=site,go=0,round=0,last=now)
                elif op=='join' and isinstance(m.get('code'),str):r=rooms.get(m['code'])
                if not r or (m.get('mode')=='taxi27')!=(r['mode']=='taxi27'):r=None;return await ws.send('{"type":"denied"}')
                peers=r['players'];ticket=str(m.get('ticket',''))
                if ticket in peers and peers[ticket]['socket'] is None:p=peers[ticket]
                else:
                    if len(peers)>=6 or r['go'] and now-r['go']<300 and any(len(q['splits'])<len(r['track']) for q in peers.values()):return await ws.send('{"type":"denied"}')
                    ticket=secrets.token_urlsafe(18);p={'id':next(i for i in range(1,7) if all(q['id']!=i for q in peers.values()))};reset(p);peers[ticket]=p
                p['socket']=ws
                await ws.send(json.dumps(dict(type='seat',id=p['id'],ticket=ticket,code=r['code'])))
            elif op=='ready':
                p['ready']=True
                active=[q for q in r['players'].values() if q['socket']]
                if len(active)>=2 and all(q['ready'] for q in active):
                    for q in r['players'].values():reset(q)
                    r['round']+=1;r['go']=now+3
            elif op=='move':
                if m.get('round')!=r['round'] or not motion(p,r,m.get('pos'),now):continue
            elif op=='leave':
                r['players'].pop(ticket,None);break
            else:continue
            r['last']=now;await publish(r)
    except ConnectionClosed:pass
    finally:
        if p and r:
            p['socket']=None;r['last']=time.monotonic();await publish(r)
