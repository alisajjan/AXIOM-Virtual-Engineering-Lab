"""Pack only the files in this distribution into an offline HTML demo."""
from pathlib import Path
import base64,hashlib,io,math,random,struct,wave
root=Path(__file__).resolve().parent
def data(raw):
    return base64.b64encode(raw).decode('ascii')
def effect(rotor):
    stream=io.BytesIO()
    rand=random.Random(28)
    with wave.open(stream,'wb') as output:
        output.setparams((1,2,16000,0,'NONE','uncompressed'))
        samples=[]
        for i in range(32000 if rotor else 2300):
            t=i/16000
            noise=rand.uniform(-1,1)
            if rotor:
                harmonic=math.sin(math.tau*172*t+.35*math.sin(math.tau*5*t))
                sample=.26*noise+.34*harmonic+.12*math.sin(math.tau*344*t)
            else:
                sample=(.55*noise+.26*math.sin(math.tau*900*t))*math.exp(-62*t)
            samples.append(int(sample*27000))
        output.writeframes(struct.pack('<%dh'%len(samples),*samples))
    return 'data:audio/wav;base64,'+data(stream.getvalue())
def bundle():
    def read(p):
        return (root/p).read_text(encoding='utf-8')
    model=(root/'assets/airtaxi26.glb').read_bytes()
    if hashlib.sha256(model).hexdigest()!='50980e9e0743bd8fe9b9185d9e87b756bf1dcc087a3b1c4247e90a584ae9cdbd':
        raise ValueError('Unexpected model. Review provenance before changing assets.')
    js='\n'.join(read(path) for path in sorted((root/'src').glob('*.js')))
    for sound in ('rotor','snap'):
        js=js.replace('assets/'+sound+'.wav',effect(sound=='rotor'))
    return f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#090d12">
<title>AXIOM Mission Control · Virtual Engineering Lab</title>
<link rel="icon" href="data:image/svg+xml;base64,{data((root/'icon.svg').read_bytes())}">
<style>{read('src/pilot.css')}</style></head><body>
{read('src/layout.html')}
<script>window.axiomHost=false</script>
<script>window.voiceBank27={read('assets/voice27.json')}</script>
<script>window.airTaxi26="{data(model)}"</script>
<script type="text/javascript">
(()=>{{
{js}
}})();</script></body></html>
"""
if __name__=='__main__':
    (root/'index.html').write_bytes(bundle().encode('utf-8'))
