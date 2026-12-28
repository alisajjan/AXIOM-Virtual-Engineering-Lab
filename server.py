"""Local-only by default. Python 3.10+. No secrets are injected into the page."""
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse, json, os, ipaddress
ROOT=Path(__file__).resolve().parent
def explain(message):
    if os.getenv('AXIOM_CLAUDE')!='1' or not os.getenv('ANTHROPIC_API_KEY') or not os.getenv('AXIOM_MODEL'):
        return 'Disabled. The offline diagnosis remains available.'
    from anthropic import Anthropic
    result=Anthropic(timeout=20,max_retries=0).messages.create(
        model=os.environ['AXIOM_MODEL'],max_tokens=350,
        system='Explain this fictional simulator report briefly. Do not direct hardware use.',
        messages=[{'role':'user','content':message}])
    return '\n'.join(b.text for b in result.content if b.type=='text')
def asset(path):
    name=path.split('?')[0].lstrip('/')
    if name in ('','index.html','mission.html'):
        html=(ROOT/'index.html').read_bytes()
        return html.replace(b'window.axiomHost=false',b'window.axiomHost=true',1),'text/html'
    if name=='icon.svg':return (ROOT/'icon.svg').read_bytes(),'image/svg+xml'
    return None

class Handler(BaseHTTPRequestHandler):
    def reply(self,body,kind='application/json',status=200):
        self.send_response(status)
        self.send_header('Content-Type',kind+'; charset=utf-8')
        self.send_header('Content-Length',str(len(body)))
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Content-Type-Options','nosniff')
        self.end_headers()
        try:self.wfile.write(body)
        except (BrokenPipeError,ConnectionResetError):return
    def do_GET(self):
        if self.path=='/favicon.ico':return self.reply(b'', 'image/x-icon',204)
        found=asset(self.path)
        if not found:return self.send_error(404)
        self.reply(*found)
    def do_POST(self):
        allowed={f'http://{h}:{self.server.server_port}' for h in ('localhost','127.0.0.1')}
        if self.path not in ('/explain','/jarvis') or self.headers.get('Origin') not in allowed or not ipaddress.ip_address(self.client_address[0]).is_loopback:
            return self.send_error(403)
        if self.path=='/jarvis':
            if self.headers.get('Host') not in {f'{local}:{self.server.server_port}' for local in ('localhost','127.0.0.1')}:
                return self.send_error(403)
            try:
                n=int(self.headers.get('Content-Length','0'))
                if not 0<n<=16384 or self.headers.get_content_type()!='application/json':
                    raise ValueError()
                data=json.loads(self.rfile.read(n))
                if not isinstance(data,dict):raise ValueError()
                from jarvis_local import advise
                result=advise(data)
            except ValueError:
                return self.reply(b'{"error":"Invalid request or unavailable model"}',status=400)
            except Exception:
                return self.reply(b'{"error":"Local Ollama unavailable"}',status=503)
            return self.reply(json.dumps(result).encode())
        try:
            n=int(self.headers.get('Content-Length','0'))
            if not 0<n<2048 or self.headers.get_content_type()!='application/json':raise ValueError()
            msg=json.loads(self.rfile.read(n))['message']
            if not isinstance(msg,str) or not 1<=len(msg)<=900:raise ValueError()
        except Exception:return self.send_error(400)
        try:text=explain(msg)
        except Exception:text='No external response. Check the server configuration.'
        self.reply(json.dumps({'text':text}).encode())
def wifi_links(port):
    import socket
    try:
        addresses=socket.getaddrinfo(socket.gethostname(),None,socket.AF_INET)
    except OSError:
        return []
    result=[]
    for address in addresses:
        ip=ipaddress.ip_address(address[4][0])
        if ip.is_private and not (ip.is_link_local or ip.is_loopback or ip.is_unspecified):
            link=f'http://{ip}:{port}'
            if link not in result:result.append(link)
    return result

async def hosted(port):
    from websockets.asyncio.server import serve
    from websockets.http11 import Response
    from websockets.datastructures import Headers
    from rooms import room_handler
    import asyncio
    def request(conn,req):
        if req.path in ('/room','/race') and req.headers.get('Upgrade','').lower()=='websocket':return None
        if req.path=='/favicon.ico':return conn.respond(204,'')
        if req.path=='/network.json' and ipaddress.ip_address(conn.remote_address[0]).is_loopback:
            choices=wifi_links(port)
            return conn.respond(200,json.dumps({'url':choices[0] if len(choices)==1 else ''}))
        found=asset(req.path)
        if not found:return conn.respond(404,'Not found')
        body,mime=found
        return Response(200,'OK',Headers({'Content-Type':mime,'Content-Length':str(len(body)),'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'strict-origin-when-cross-origin'}),body)
    async with serve(room_handler,'0.0.0.0',port,process_request=request,max_size=32768,compression=None) as srv:
        await srv.serve_forever()
if __name__=='__main__':
    if os.environ.get('PORT'):
        import asyncio
        asyncio.run(hosted(int(os.environ['PORT'])))
        raise SystemExit
    opts=argparse.ArgumentParser()
    opts.add_argument('--lan',action='store_true')
    opts.add_argument('--party',action='store_true')
    args=opts.parse_args()
    if args.party:
        import asyncio
        print('Wi-Fi multiplayer on port 8790. Use a trusted network only.',flush=True)
        for link in wifi_links(8790):print('Open on phones connected to this network',link,flush=True)
        print('If needed, use your Wi-Fi IPv4 address with port 8790.',flush=True)
        try:asyncio.run(hosted(8790))
        except KeyboardInterrupt:pass
        raise SystemExit
    host='0.0.0.0' if args.lan else '127.0.0.1'
    server=ThreadingHTTPServer((host,8787),Handler)
    print('Open http://127.0.0.1:8787',flush=True)
    import rooms,asyncio,threading
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:asyncio.run(rooms.run(host))
    except KeyboardInterrupt:pass
    finally:server.shutdown()
