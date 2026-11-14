// Génère les effets sonores du jeu (WAV 16 bits mono) par synthèse.
// Usage : node scripts/gen-sounds.js
const fs = require('fs');
const path = require('path');

const SR = 22050;
const OUT = path.join(__dirname, '..', 'assets', 'sounds');
fs.mkdirSync(OUT, { recursive: true });

function writeWav(name, samples) {
  const data = Buffer.alloc(samples.length * 2);
  for (let i = 0; i < samples.length; i++) {
    const v = Math.max(-1, Math.min(1, samples[i]));
    data.writeInt16LE(Math.round(v * 32767), i * 2);
  }
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + data.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(SR, 24);
  header.writeUInt32LE(SR * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write('data', 36);
  header.writeUInt32LE(data.length, 40);
  fs.writeFileSync(path.join(OUT, name + '.wav'), Buffer.concat([header, data]));
}

const buf = (sec) => new Float32Array(Math.ceil(sec * SR));

// Ajoute une note (avec glissando optionnel) dans un buffer.
function tone(out, start, dur, f0, f1, vol, shape = 'sine', attack = 0.005) {
  const s0 = Math.floor(start * SR);
  const n = Math.floor(dur * SR);
  let phase = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / n;
    const f = f0 + (f1 - f0) * t;
    phase += (2 * Math.PI * f) / SR;
    let v = Math.sin(phase);
    if (shape === 'soft') v = Math.sin(phase) * 0.8 + Math.sin(phase * 2) * 0.2;
    if (shape === 'square') v = Math.tanh(Math.sin(phase) * 3) * 0.7;
    const a = Math.min(1, i / (attack * SR));
    const env = a * Math.pow(1 - t, 1.8);
    out[s0 + i] += v * env * vol;
  }
}

function noise(out, start, dur, vol, lp = 0.15) {
  const s0 = Math.floor(start * SR);
  const n = Math.floor(dur * SR);
  let prev = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const t = i / n;
    const white = Math.random() * 2 - 1;
    prev = prev + lp * (white - prev);
    out[s0 + i] += prev * Math.pow(1 - t, 2.2) * vol;
  }
}

// pop : pose d'un pion X
let b = buf(0.14);
tone(b, 0, 0.13, 520, 260, 0.9, 'soft');
writeWav('pop', b);

// pop2 : pose d'un pion O
b = buf(0.14);
tone(b, 0, 0.13, 340, 640, 0.9, 'soft');
writeWav('pop2', b);

// click : bouton
b = buf(0.06);
tone(b, 0, 0.05, 900, 700, 0.5, 'sine', 0.002);
writeWav('click', b);

// win : petit arpège joyeux
b = buf(0.9);
[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
  tone(b, i * 0.11, 0.3, f, f, 0.55, 'soft');
  tone(b, i * 0.11, 0.3, f * 2, f * 2, 0.12, 'sine');
});
tone(b, 0.44, 0.45, 1318.5, 1318.5, 0.4, 'soft');
writeWav('win', b);

// lose : trombone triste
b = buf(1.1);
[[392, 370], [370, 349], [349, 330], [330, 262]].forEach(([f0, f1], i) => {
  const d = i === 3 ? 0.5 : 0.22;
  tone(b, i * 0.2, d, f0, f1, 0.55, 'square', 0.02);
});
writeWav('lose', b);

// draw : deux notes neutres
b = buf(0.5);
tone(b, 0, 0.2, 440, 440, 0.5, 'soft');
tone(b, 0.16, 0.3, 415, 400, 0.5, 'soft');
writeWav('draw', b);

// coin : pièces
b = buf(0.45);
tone(b, 0, 0.1, 987.77, 987.77, 0.5, 'sine', 0.002);
tone(b, 0.08, 0.35, 1318.5, 1318.5, 0.5, 'sine', 0.002);
writeWav('coin', b);

// boom : explosion chaos
b = buf(0.7);
noise(b, 0, 0.65, 1.6, 0.12);
tone(b, 0, 0.5, 140, 40, 0.9, 'sine', 0.002);
writeWav('boom', b);

// magic : événement chaos scintillant
b = buf(0.8);
[880, 1108.7, 1318.5, 1760, 2217.5].forEach((f, i) => {
  tone(b, i * 0.07, 0.35, f, f * 1.02, 0.35, 'sine', 0.003);
});
writeWav('magic', b);

// vanish : un pion disparaît
b = buf(0.25);
tone(b, 0, 0.22, 700, 180, 0.5, 'sine');
writeWav('vanish', b);

// error : coup interdit
b = buf(0.2);
tone(b, 0, 0.08, 180, 170, 0.6, 'square');
tone(b, 0.09, 0.1, 150, 140, 0.6, 'square');
writeWav('error', b);

console.log('Sons générés dans', OUT);
