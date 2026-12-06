/* Original, quiet, drum-free technology ambience for Mod Junior.
 * Run from the repository root with: node src/junior/generateTheme.mjs
 */
import { writeFileSync } from 'node:fs';

const sampleRate = 22050;
const seconds = 48;
const frameCount = sampleRate * seconds;
const samples = new Float32Array(frameCount);
const tau = Math.PI * 2;
const frequency = (note) => 440 * 2 ** ((note - 69) / 12);

function addTone(note, start, duration, gain, harmonics = [1], attack = 1.2, release = 1.8) {
  const firstFrame = Math.round(start * sampleRate);
  const lastFrame = Math.min(frameCount, Math.round((start + duration) * sampleRate));
  const baseFrequency = frequency(note);
  for (let frame = firstFrame; frame < lastFrame; frame += 1) {
    const time = (frame - firstFrame) / sampleRate;
    const length = (lastFrame - firstFrame) / sampleRate;
    const envelope = Math.min(1, time / attack, Math.max(0, (length - time) / release));
    let tone = 0;
    harmonics.forEach((amplitude, harmonic) => {
      tone += amplitude * Math.sin(tau * baseFrequency * (harmonic + 1) * time);
    });
    samples[frame] += gain * envelope * tone;
  }
}

// Slow, warm chord changes with a restrained glassy note every few seconds.
const chords = [
  [48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59],
  [48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]
];
for (let bar = 0; bar < chords.length; bar += 1) {
  const start = bar * 6;
  const chord = chords[bar];
  addTone(chord[0] - 12, start, 6, 0.032, [1, 0.12], 1.5, 2.2);
  chord.slice(1).forEach((note, index) => {
    addTone(note, start + index * 0.12, 5.8, 0.022, [1, 0.08], 1.7, 2.4);
  });
  const lead = chord[(bar % 3) + 1] + 12;
  addTone(lead, start + 2.4, 2.8, 0.018, [1, 0.22, 0.04], 0.35, 1.7);
}

const dataBytes = frameCount * 2;
const wav = Buffer.alloc(44 + dataBytes);
wav.write('RIFF', 0);
wav.writeUInt32LE(wav.length - 8, 4);
wav.write('WAVEfmt ', 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(sampleRate, 24);
wav.writeUInt32LE(sampleRate * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write('data', 36);
wav.writeUInt32LE(dataBytes, 40);

let peak = 0;
let power = 0;
for (let frame = 0; frame < frameCount; frame += 1) {
  const edge = Math.min(1, frame / (sampleRate * 0.08), (frameCount - 1 - frame) / (sampleRate * 0.08));
  const sample = samples[frame] * edge;
  peak = Math.max(peak, Math.abs(sample));
  power += sample * sample;
  wav.writeInt16LE(Math.round(sample * 32767), 44 + frame * 2);
}
const rms = Math.sqrt(power / frameCount);
if (peak > 0.35 || rms < 0.005 || rms > 0.08) throw new Error('Unexpected ambience playback level');
writeFileSync(new URL('../../public/audio/junior-theme.wav', import.meta.url), wav);
console.log({ seconds, peak, rms });
