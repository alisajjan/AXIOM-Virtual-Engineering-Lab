from pathlib import Path
import sys
exec(Path('tests/embedded_cdp.py').read_text().split("if 'inspect' in sys.argv:")[0].replace("snap(tag+'start')",""))
def until(fn,limit=22):
 end=time.time()+limit
 while time.time()<end:
  if fn():return
  time.sleep(.1)
 raise AssertionError((info(),errors[:3]))
def state():return js("document.querySelector('#ink').dataset.taxi||''").split('|')
def shot(s):snap(tag+s+'27')
def body():return js("document.querySelector('#inner').innerText")
def design():return js("JSON.parse(localStorage.getItem('axiom.airtaxi.design.27'))")
click('#evtol26')
until(lambda:js("document.querySelector('#ink').dataset.airframe==='evtol'"))
shot('hangar')
print('Hangar',info())
click('lab27:fit');click('empty27');assert design()['bits']==0
for j in range(10):click('fit27:'+str(j))
assert design()['bits']==1023
print('Kit mounted',design())
click('lab27:wire');shot('wire')
for j in range(6):
 click('from27:'+str(j));click('to27:'+str(j))
assert design()['patch']==list(range(6))
shot('ready')
click('lab27:check');click('challenge27:reverse');assert 'Reverse polarity' in body()
click('#assistant24');assert 'Reverse polarity' in js("document.querySelector('#reply27').innerText")
shot('jarvis')
click('say27');print('Audio',js("document.querySelector('#voiceNote24').innerText"))
click('mic27');print('Speech',js("document.querySelector('#voiceNote24').innerText"))
click('guide26');click('repair27');assert 'Flight ready' in body()
click('lab27:tune');shot('motor');click('pick27:pack-2');shot('cells');click('pick27:motor-2');click('pick27:skin-1')
assert design()['pack']==design()['motor']==2
shot('paint')
click('lab27:data');click('train27')
until(lambda:'Held-out MAE' in body())
print('Review',body()[:1150]);shot('analysis')
click('lab27:');click('start26:fly')
until(lambda:float(state()[3])>2.0)
click('#inner summary')
shot('perf')
click('fault27:motor');until(lambda:state()[0]=='Parked')
print('Loss',info());assert 'Fan 1 stopped' in body()
click('inspectFault27');assert 'Copper core' in body()
click('lab27:');click('route27:2');click('start26:auto')
until(lambda:state()[0]=='Cruise');shot('valley')
until(lambda:state()[0]=='Parked',65)
print('Landed',info());assert 'Route complete' in body() and 'City' in body()
assert js("JSON.parse(localStorage.getItem('axiom.airtaxi.scores.27')).xp")>=25
shot('points')
saved=design()
click('hangar26');click('tab:0');click('tab:12')
assert design()==saved
assert not errors,errors[:2]
print('PASS R27 assembly, six manual leads, fault diagnosis, local guide, ML, loss, customised flight, XP and persistence',tag)
