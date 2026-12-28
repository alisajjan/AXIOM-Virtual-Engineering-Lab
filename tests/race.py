import sys,asyncio,json
sys.path.insert(0,'.')
from websockets.asyncio.server import serve
from racing import *
from websockets.asyncio.client import connect
async def check():
    track=[[4,0,2],[8,0,2]]
    assert valid_track(track) and not valid_track([[0,0,2]]*2)
    p={};reset(p);r=dict(go=10,track=track)
    assert not motion(p,r,[4,0,2],9) and not motion(p,r,[8,0,2],10.1)
    assert motion(p,r,[8,0,2],11) and not p['splits']
    assert motion(p,r,[4,0,2],12) and motion(p,r,[8,0,2],13) and p['splits']==[2,3]
    async with await serve(race,'127.0.0.1',0) as srv:
        url='ws://127.0.0.1:'+str(srv.sockets[0].getsockname()[1])
        async def get(w):return json.loads(await asyncio.wait_for(w.recv(),2))
        async with connect(url,proxy=None) as a:
            await a.send(json.dumps(dict(op='create',track=track,site=[18,73])));code=(await get(a))['code'];await get(a)
            async with connect(url,proxy=None) as b:
                await b.send(json.dumps(dict(op='join',code=code)));seat=await get(b);await get(b);await get(a)
                for ws in (a,b):
                    await ws.send('{"op":"ready"}');state=await get(a);await get(b)
                assert state['round']==1 and state['elapsed']<0
                rooms[code]['go']=time.monotonic()-3
                for pos in track:
                    await a.send(json.dumps(dict(op='move',round=1,pos=pos)));state=await get(b);await get(a);await asyncio.sleep(.25)
                assert len(state['players'][0]['splits'])==2
            await get(a)
            async with connect(url,proxy=None) as b:
                await b.send(json.dumps(dict(op='join',code=code,ticket=seat['ticket'])));assert (await get(b))['id']==seat['id']
    print('05 Race loopback PASS: two sockets, countdown, gate sequence, speed envelope, finish and reconnect')
asyncio.run(check())
