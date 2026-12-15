/** Pure deterministic world generation; no DOM, time or network dependencies. */
export function normalizeSeed(value) {
  return String(value ?? '').trim().slice(0, 80) || 'noema';
}
function hash(text) {
  let h = 2166136261;
  for (const char of text) { h ^= char.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function random(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = Math.imul(state ^ state >>> 15, state | 1);
    x ^= x + Math.imul(x ^ x >>> 7, x | 61);
    return ((x ^ x >>> 14) >>> 0) / 4294967296;
  };
}
export const palettes = Object.freeze([
  Object.freeze({name:'Dusk', sky:['#10162a','#30475e','#d29a80'], land:['#6d6c85','#555b76','#3b4564','#25384b','#13252e'], accent:'#f7c5a0', water:'#152e3b'}),
  Object.freeze({name:'Aurora', sky:['#071b25','#1c5453','#8db59f'], land:['#4a7774','#355e60','#254e54','#1b3d43','#10282f'], accent:'#c9f3db', water:'#112e35'}),
  Object.freeze({name:'Ember', sky:['#24182f','#7b4656','#e1aa82'], land:['#9c7587','#79596e','#574158','#382c46','#231d34'], accent:'#ffe1ad', water:'#2e253e'}),
  Object.freeze({name:'Moonlight', sky:['#0b1425','#243d61','#9aaec3'], land:['#687c9a','#4d6482','#344c6b','#243850','#15263d'], accent:'#d5e8ff', water:'#162b44'})
]);
export function wrap(n, max) { return ((n % max) + max) % max; }
export function createWorld(value) {
  const seed = normalizeSeed(value);
  const next = random(hash(seed));
  const palette = palettes[Math.floor(next()*palettes.length)];
  const stars = Array.from({length:110}, () => ({x:next(), y:next()*.64, alpha:.16+next()*.8, size:.5+next()*1.8, phase:next()*Math.PI*2}));
  const ridges = Array.from({length:5}, (_,i)=>({base:.48+i*.09, amplitude:.05+next()*.075, frequency:1.1+next()*2.2, phase:next()*Math.PI*2, drift:.008+next()*.012}));
  return {seed, palette, stars, ridges, moon:{x:.16+next()*.68,y:.12+next()*.18,radius:.042+next()*.034}, tone:[110,130.81,146.83,164.81][Math.floor(next()*4)]};
}
export function sampleRidge(ridge, x, time=0) {
  const phase = ridge.phase+wrap(time*ridge.drift, Math.PI*2);
  const u = x*Math.PI*ridge.frequency;
  const y = ridge.base+ridge.amplitude*(Math.sin(u+phase)+.42*Math.sin(u*2.7-phase*.7)+.17*Math.sin(u*5.1+phase*.4));
  return Math.max(0,Math.min(1,y));
}

/** Seeded printing marks, independent of frame time and screen size. */
export function createEngraving(seed) {
  const next = random(hash(normalizeSeed(seed) + '/engraving'));
  return Array.from({length:1600},()=>({x:next(),y:next(),length:.002+next()*.02,opacity:.08+next()*.7}));
}
