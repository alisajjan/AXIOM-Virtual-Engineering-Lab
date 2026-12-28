"""Exercise the app HTTP bridge against an isolated Ollama protocol fixture.
This test deliberately does not require a model, the Internet or a real inference server.
"""
import http.client as http
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json, threading, sys
from unittest.mock import patch
sys.path.insert(0,'.')
import server,jarvis_local

chat=[]
class Fixture(BaseHTTPRequestHandler):
    def log_message(self,*_):pass
    def reply(self,obj):
        self.send_response(200)
        self.end_headers()
        self.wfile.write(json.dumps(obj).encode())
    def do_GET(self):
        assert self.path=='/api/tags'
        self.reply(dict(models=[
            dict(name='local:test',size=1),dict(name='remote:cloud',size=1),
            dict(name='remote',size=10,remote_host='test'),dict(name='empty',size=0)]))
    def do_POST(self):
        assert self.path=='/api/chat'
        chat.append(json.loads(self.rfile.read(int(self.headers['Content-Length']))))
        self.reply(dict(message=dict(content='Fixture response')))
def start(handler):
    srv=ThreadingHTTPServer(('127.0.0.1',0),handler)
    threading.Thread(target=srv.serve_forever,daemon=True).start()
    return srv

app=start(server.Handler)
fixture=start(Fixture)
host='127.0.0.1:'+str(app.server_port)
def request(body,expected,origin='http://'+host,host_header=host):
    client=http.HTTPConnection('127.0.0.1',app.server_port,timeout=4)
    client.request('POST','/jarvis',json.dumps(body),{'Origin':origin,'Host':host_header,'Content-Type':'application/json'})
    res=client.getresponse()
    text=res.read()
    client.close()
    assert res.status==expected,(expected,res.status,text[:160])
    if expected==200:return json.loads(text)
def to_fixture(h,p,timeout):
    assert (h,p)==('127.0.0.1',11434)
    return http.HTTPConnection(h,fixture.server_port,timeout=timeout)
try:
    models={'action':'models'}
    query=dict(action='chat',model='local:test',question='why',report='Example diagnostic',build='M1 test',previous='example')
    with patch.object(jarvis_local,'HTTPConnection',to_fixture):
        request(models,403,'http://outside.invalid')
        request(models,403,host_header='outside.invalid')
        assert request(models,200)=={'models':['local:test']}
        request(dict(query,model='remote'),400)
        request(dict(query,model='remote:cloud'),400)
        request(dict(query,question='x'*601),400)
        request(dict(query,question='x'*17000),400)
        assert not chat
        assert request(query,200)=={'answer':'Fixture response'}
        assert len(chat)==1 and chat[0]['stream'] is False
        assert json.loads(chat[0]['messages'][1]['content'])['report']==query['report']
    with patch.object(jarvis_local,'HTTPConnection',side_effect=ConnectionRefusedError()):
        request(models,503)
    print('PASS local Ollama HTTP fixture only. Model filtering, state, origin restrictions, size and unavailable paths checked. No inference claimed.')
finally:
    for srv in (app,fixture):
        srv.shutdown()
        srv.server_close()
