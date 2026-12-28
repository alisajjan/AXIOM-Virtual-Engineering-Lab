"""Optional reproducible offline speech prompts. Requires ffmpeg with libflite."""
from pathlib import Path
import subprocess,base64,json,tempfile
lines={
 'reverse':'Power is locked. The pack is connected backwards. Match positive to positive, and negative to negative.',
 'short':'Power is locked. Both battery leads share a pad. Separate the supply connections.',
 'open':'One connection is missing. Select the open source, then tap the matching pad on the right.',
 'swap':'The controller line goes to the wrong pad. Match each output number with its fan.',
 'fit':'Assembly incomplete. Open the fit panel to install the missing parts before you fly.',
 'ready':'Flight checks passed. Choose take off for manual control, or auto route to watch an assisted landing.',
 'motor':'A coil creates a magnetic field when current flows through it. Loss of one fan unbalances the vehicle.',
 'pack':'A larger pack stores more energy. The extra mass also slows the climb.',
 'wire':'All six paths match. The battery feeds the bus, and each controller output matches a fan.',
 'approach':'You are above the destination. Brake, then select land for a controlled descent.',
 'travel':'Use the right stick to move and the left stick for altitude and heading. Follow the distance to the marked pad.',
 'load':'More mass reduces acceleration for the same force. Compare climb times in the performance lab.',
 'loss':'The front right fan has stopped. Uneven lift causes roll and yaw in the simulation.',
 'drained':'Battery depleted. Choose a larger pack or reduce motor power for the next flight.',
 'lab':'In the data panel, compare nine different builds. Look at both arrival time and remaining charge.',
 'help':'I can check wiring, motors, battery, payload and flight status. Select a topic to get started.'
}
data={}
with tempfile.TemporaryDirectory() as d:
 for key,words in lines.items():
  path=Path(d)/'prompt.txt';path.write_text(words)
  out=subprocess.check_output(['ffmpeg','-loglevel','error','-f','lavfi','-i',f'flite=textfile={path}:voice=rms','-ac','1','-ar','16000','-c:a','libvorbis','-q:a','2','-f','ogg','-'])
  assert len(out)>4500 and out.startswith(b'OggS')
  data[key]={'text':words,'audio':base64.b64encode(out).decode()}
Path('assets/voice27.json').write_text(json.dumps(data,separators=(',',':')))
