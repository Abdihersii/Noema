import { createWorld, sampleRidge, normalizeSeed, createEngraving } from './world.js';
const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d',{willReadFrequently:true});
const media = matchMedia('(prefers-reduced-motion: reduce)');
let paused = media.matches, raf = 0, elapsed = 0, last = null, audio = null;
const query = new URLSearchParams(location.search);
let world = createWorld(query.get('seed') || 'still water');
$('seed').value = world.seed;

function resize() {
  const box=canvas.getBoundingClientRect();
  const scale=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.max(1,Math.round(box.width*scale));
  canvas.height=Math.max(1,Math.round(box.height*scale));
  draw();
}
// A fixed print layer, drawn only when the seed or canvas size changes.
const print = document.createElement('canvas');
let printKey = '';
const inks = {
  Dusk: { sky:['#d6d3bd','#a8b7b0','#e3c9a1'], land:['#a4a89a','#78897f','#526b60','#354c45','#233b35'], ink:'#253a33', sun:'#d5b17d' },
  Aurora: {sky:['#d4d7ba','#a3b8a4','#ded9b7'],land:['#a2b3a0','#7e9683','#527966','#365a4d','#244138'],ink:'#254338',sun:'#e5d7a3'},
  Ember: {sky:['#e1c4a0','#c7a28b','#e6ccac'],land:['#b6a08b','#977d6c','#79594e','#5c433d','#402f30'],ink:'#472e2c',sun:'#f0d7a8'},
  Moonlight: {sky:['#ced0c5','#a4b2b5','#d8d2ba'],land:['#a0afac','#7b9098','#536d78','#3b525f','#293c48'],ink:'#263b48',sun:'#e4ddc1'}
};
function terrain(r,u){return Math.max(0,Math.min(1,sampleRidge(r,u,0)+r.amplitude*(.09*Math.sin(u*48+r.phase)+.035*Math.sin(u*109-r.phase))));}
function ridgePath(c,r,w,h,offset=0){
  c.moveTo(0,h);for(let x=0;x<=360;x++)c.lineTo(w*x/360,h*(terrain(r,x/360)+offset));c.lineTo(w,h);c.closePath();
}
function renderPrint(w,h){
  print.width=w;print.height=h;const c=print.getContext('2d',{willReadFrequently:true});const p=inks[world.palette.name];const marks=createEngraving(world.seed);
  const sky=c.createLinearGradient(0,0,0,h);p.sky.forEach((v,i)=>sky.addColorStop(i/2,v));c.fillStyle=sky;c.fillRect(0,0,w,h);
  const mx=world.moon.x*w,my=world.moon.y*h,r=world.moon.radius*Math.min(w,h)*1.48;
  c.fillStyle=p.sun;c.beginPath();c.arc(mx,my,r,0,Math.PI*2);c.fill();
  c.save();c.beginPath();c.arc(mx,my,r,0,Math.PI*2);c.clip();c.strokeStyle=p.ink;c.globalAlpha=.12;c.lineWidth=Math.max(.4,w/2200);
  for(let y=my-r;y<my+r;y+=Math.max(2,w/550)){c.beginPath();c.moveTo(mx-r,y);c.lineTo(mx+r,y);c.stroke();}c.restore();
  // Fine atmospheric lines, broken into short strokes instead of a star field.
  c.strokeStyle=p.ink;c.lineWidth=Math.max(.5,w/1800);
  for(const m of marks){if(m.y>.53)continue;c.globalAlpha=m.opacity*.12;c.beginPath();c.moveTo(m.x*w,m.y*h);c.lineTo((m.x+m.length)*w,m.y*h);c.stroke();}
  c.globalAlpha=1;
  world.ridges.forEach((ridge,i)=>{
    c.beginPath();ridgePath(c,ridge,w,h);c.fillStyle=p.land[i];c.fill();
    c.save();c.clip();c.strokeStyle=p.ink;c.lineWidth=Math.max(.6,w/1700);
    // Contours follow the terrain, compressed toward the horizon.
    for(let n=1;n<37;n++){
      const offset=n*.008;c.globalAlpha=(i<2?.24:.42)*(1-n/48);
      c.beginPath();
      for(let x=0;x<=240;x++){const u=x/240;const y=h*(terrain(ridge,u)+offset+.008*Math.sin(u*19+n*.3));if(x===0)c.moveTo(0,y);else c.lineTo(u*w,y);}c.stroke();
    }
    for(const m of marks){if(m.y<ridge.base-.16||m.y>ridge.base+.15)continue;c.globalAlpha=m.opacity*.22;c.beginPath();c.moveTo(m.x*w,m.y*h);c.lineTo((m.x+m.length*.48)*w,(m.y+m.length*.13)*h);c.stroke();}
    c.restore();c.globalAlpha=.62;c.strokeStyle=p.ink;c.lineWidth=Math.max(.65,w/1200);c.beginPath();for(let x=0;x<=360;x++){const u=x/360,y=h*terrain(ridge,u);if(x===0)c.moveTo(0,y);else c.lineTo(u*w,y);}c.stroke();c.globalAlpha=1;
  });
  // Ink and paper grain from the same seed; cheap to composite each frame.
  const pixels=c.getImageData(0,0,w,h),d=pixels.data;let n=2166136261;
  for(const char of world.seed)n=Math.imul(n^char.codePointAt(0),16777619)>>>0;
  for(let i=0;i<d.length;i+=4){n=(Math.imul(n,1664525)+1013904223)>>>0;const g=((n>>>24)-128)*.055;d[i]+=g;d[i+1]+=g;d[i+2]+=g;}c.putImageData(pixels,0,0);
}
function draw(){
  if(!ctx)return;const w=canvas.width,h=canvas.height,p=inks[world.palette.name];const key=JSON.stringify([world.seed,w,h]);
  if(key!==printKey){renderPrint(w,h);printKey=key;}
  ctx.drawImage(print,0,0);
  ctx.save();ctx.strokeStyle=p.sun;ctx.lineWidth=Math.max(.6,w/1800);
  for(let i=0;i<24;i++){const y=h*(.84+i*.006);const length=w*(.015+i*.004);const x=world.moon.x*w+Math.sin(i*1.7+elapsed*.18)*w*.028;ctx.globalAlpha=.12+.08*Math.sin(i+elapsed*.3);ctx.beginPath();ctx.moveTo(x-length/2,y);ctx.lineTo(x+length/2,y);ctx.stroke();}
  ctx.restore();
}
function tick(t){if(paused||document.hidden){last=null;return;} if(last!==null)elapsed+=Math.min(.1,(t-last)/1000);last=t;draw();raf=requestAnimationFrame(tick);}
function syncMotion(){cancelAnimationFrame(raf);last=null;$('motion').setAttribute('aria-pressed',String(paused));$('motion').textContent=paused?'Resume motion':'Pause motion';if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);else draw();}
function updateAudio(){if(!audio)return;audio.oscillators.forEach((osc,i)=>osc.frequency.setTargetAtTime(world.tone*[1,1.5,2][i],audio.context.currentTime,.6));}
async function toggleAudio(){
  if(audio){
    const previous=audio;audio=null;previous.gain.gain.setTargetAtTime(0,previous.context.currentTime,.05);
    setTimeout(()=>previous.context.close().catch(()=>{}),300);
    $('audio').setAttribute('aria-pressed','false');$('audio').textContent='Enable sound';$('feedback').textContent='Sound off.';return;
  }
  const AudioContext=window.AudioContext||window.webkitAudioContext;
  if(!AudioContext){$('feedback').textContent='Web Audio is not available in this browser.';return;}
  let context;
  try {
    context=new AudioContext();await context.resume();
    const gain=context.createGain();gain.gain.value=0;gain.connect(context.destination);
    const oscillators=[1,1.5,2].map((ratio,i)=>{const osc=context.createOscillator(),level=context.createGain();osc.type='sine';osc.frequency.value=world.tone*ratio;level.gain.value=[.52,.25,.13][i];osc.connect(level).connect(gain);osc.start();return osc;});
    audio={context,gain,oscillators};gain.gain.setTargetAtTime(.055,context.currentTime,.35);$('audio').setAttribute('aria-pressed','true');$('audio').textContent='Disable sound';$('feedback').textContent='Sound is generated locally. Keep your volume low.';
  } catch { if(context)context.close().catch(()=>{});$('feedback').textContent='Unable to start sound. Try again.'; }
}
function generate(seed){world=createWorld(normalizeSeed(seed));$('seed').value=world.seed;$('palette-name').textContent=world.palette.name;$('print-title').textContent=world.seed;elapsed=0;last=null;draw();updateAudio();const url=new URL(location.href);url.searchParams.set('seed',world.seed);history.replaceState(null,'',url);$('feedback').textContent='Drawn: '+world.seed+'.';}
$('seed-form').addEventListener('submit',event=>{event.preventDefault();generate($('seed').value);});
$('shuffle').addEventListener('click',()=>{const words=['aurora','horizon','fern','silver','ember','tide','quiet','cloud'];const n=crypto.getRandomValues(new Uint32Array(2));generate(words[n[0]%words.length]+'-'+n[1].toString(36));});
$('motion').addEventListener('click',()=>{paused=!paused;syncMotion();});
$('audio').addEventListener('click',async()=>{$('audio').disabled=true;try{await toggleAudio();}finally{$('audio').disabled=false;}});
media.addEventListener('change',e=>{paused=e.matches;syncMotion();});
document.addEventListener('visibilitychange',()=>{syncMotion();if(audio){if(document.hidden)audio.context.suspend().catch(()=>{});else audio.context.resume().catch(()=>{});}});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);if(audio)audio.context.close().catch(()=>{});});
new ResizeObserver(resize).observe(canvas);
$('palette-name').textContent=world.palette.name;$('print-title').textContent=world.seed;resize();syncMotion();
