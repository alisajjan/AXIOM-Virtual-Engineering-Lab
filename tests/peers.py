import asyncio
import rooms
async def main():
    async with await rooms.start('127.0.0.1'):
        p=await asyncio.create_subprocess_exec('node','tests/peers.cjs')
        assert await p.wait()==0
asyncio.run(main())
