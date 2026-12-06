
/* "Sebelum Misi", original drumless 8-bit adventure cue.
 * From the repository root: node src/junior/generateTheme.mjs
 */
import { writeFileSync } from 'node:fs';

const rate = 22050, beat = Math.round(rate * 60 / 96), frames = beat * 32;
const music = new Float32Array(frames);
const phrase = [
  [[0,64,1.25],[1.5,67,.7],[2.5,71,1.35]],
  [[0,74,1.75],[2,72,.65],[3,67,.85]],
  [[.5,69,.9],[1.5,71,1.2],[3,66,.85]],
  [[0,63,1.6],[2,66,.7],[3,71,.8]],
  [[0,76,1.6],[1.75,74,.65],[2.5,71,1.35]],
  [[0,72,.9],[1,76,.9],[2,79,1.8]],
  [[0,78,1.3],[1.5,76,.7],[2.5,72,1.2]],
  [[0,71,1.5],[1.75,66,.65],[2.5,63,.55],[3.25,64,.65]]
];
const chords = [[40,47,55],[36,43,52],[33,45,52],[35,42,51],
                [40,47,55],[36,43,52],[45,52,60],[35,42,51]];
const hz = n => 440 * 2 ** ((n - 69) / 12), tau = Math.PI * 2;
const soft = x => Math.sin(x) - .10*Math.sin(3*x);
const chip = x => .86*Math.sin(x)+.19*Math.sin(2*x)+.12*Math.sin(3*x)+.04*Math.sin(5*x);
function voice(note, time, length, gain, shape, attack, release, vibrato=0) {
  const at=Math.round(time*beat), end=Math.min(frames,at+Math.round(length*beat)), f=hz(note);
  const duration=(end-at)/rate;
  for(let j=at;j<end;j++){
    const t=(j-at)/rate;
    const envelope=Math.min(1,t/attack,Math.max(0,(duration-t)/release));
    const phase=tau*f*t + vibrato*Math.sin(tau*4.6*t)*Math.min(1,t*3);
    music[j]+=gain*envelope*shape(phase);
  }
}
for(let bar=0;bar<phrase.length;bar++){
  const b=bar*4, [root,fifth,third]=chords[bar];
  voice(root,b,3.92,.082,soft,.14,.21);
  voice(fifth,b,3.87,.040,soft,.19,.28);
  voice(third,b+.5,3.44,.035,soft,.24,.30);
  const lift=bar>=4&&bar<=6;
  for(const [time,note,length] of phrase[bar]){
    voice(note,b+time,length,lift?.118:.097,chip,.057,.14,.10);
    if(b+time+.15<31.8) voice(note,b+time+.15,length,.018,soft,.09,.18,.04);
  }
  if(lift || bar===3){
    voice(third+12,b+.75,.8,.031,soft,.06,.14);
    voice(fifth+12,b+2.75,1.05,.037,soft,.06,.22);
  }
}

const wav=Buffer.alloc(44+2*frames);
wav.write('RIFF'); wav.writeUInt32LE(wav.length-8,4);
wav.write('WAVEfmt ',8); wav.writeUInt32LE(16,16);
wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28);
wav.writeUInt16LE(2,32); wav.writeUInt16LE(16,34);
wav.write('data',36); wav.writeUInt32LE(frames*2,40);
let peak=0, power=0;
for(let i=0;i<frames;i++){
  const seam=Math.min(1,i/(rate*.05),(frames-1-i)/(rate*.05));
  const sample=music[i]*seam;
  peak=Math.max(peak,Math.abs(sample)); power+=sample*sample;
  wav.writeInt16LE(Math.round(sample*32767),44+i*2);
}
if(peak>.40 || power/frames<.001) throw new Error('Unexpected playback level');
writeFileSync(new URL('../../public/audio/junior-theme.wav',import.meta.url),wav);
console.log({seconds:frames/rate,peak,rms:Math.sqrt(power/frames)});
