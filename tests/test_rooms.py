import asyncio,json
from websockets.asyncio.client import connect
from rooms import start,IDS
async def main():
    d=dict(version=2,parts={i:1 for i in IDS},size={i:[1]*3 for i in IDS},links=[],throttle=55)
    async with await start('127.0.0.1',0) as server:
        url='ws://127.0.0.1:'+str(server.sockets[0].getsockname()[1])
        async def recv(w):
            return json.loads(await asyncio.wait_for(w.recv(),3))
        async def send(w,**kw):await w.send(json.dumps(kw))
        async with connect(url,origin='http://127.0.0.1:8787') as a:
            await send(a,type='create',design=d);code=(await recv(a))['room']
            async with connect(url) as b:
                await send(b,type='join',room=code);assert (await recv(b))['members']==2;await recv(a)
                d['parts']['M2']=0
                await send(a,type='commit',revision=0,design=d);assert (await recv(a))['type']=='ack';assert (await recv(b))['design']==d
                for version,obj in [(0,d),(1,dict(d,throttle=101)),(1,dict(d,links=[dict(a='M7.A',b='E.1A',joint=True)]))]:
                    await send(b,type='commit',revision=version,design=obj);assert (await recv(b))['type']=='conflict'
            assert (await recv(a))['members']==1
            async with connect(url) as b:
                await send(b,type='join',room=code);state=await recv(b);assert state['design']==d and state['revision']==1
    print('MC5 PASS • loopback room, two clients, shared M2 edit, stale revision, invalid throttle and pad rejected, reconnect')
asyncio.run(main())
