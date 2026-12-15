import { createWorld, sampleRidge, normalizeSeed } from './world.js';
const $ = id => document.getElementById(id);
const canvas = $('world');
const ctx = canvas.getContext('2d');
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
function draw() {
  if(!ctx)return;
  const w=canvas.width,h=canvas.height,p=world.palette;
  const sky=ctx.createLinearGradient(0,0,0,h);
  p.sky.forEach((c,i)=>sky.addColorStop(i/(p.sky.length-1),c));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  for(const s of world.stars){
    ctx.globalAlpha=s.alpha*(.72+.28*Math.sin(s.phase+elapsed*.4));
    ctx.fillStyle='#f8f5e9';ctx.beginPath();ctx.arc(s.x*w,s.y*h,Math.max(.5,s.size*w/1100),0,Math.PI*2);ctx.fill();
  }
  ctx.globalAlpha=1;
  const mx=world.moon.x*w,my=world.moon.y*h,r=world.moon.radius*Math.min(w,h);
  const glow=ctx.createRadialGradient(mx,my,r*.1,mx,my,r*3.4);
  glow.addColorStop(0,p.accent+'cc');glow.addColorStop(.33,p.accent+'44');glow.addColorStop(1,p.accent+'00');
  ctx.fillStyle=glow;ctx.fillRect(mx-r*4,my-r*4,r*8,r*8);
  ctx.fillStyle=p.accent;ctx.beginPath();ctx.arc(mx,my,r,0,Math.PI*2);ctx.fill();
  world.ridges.forEach((ridge,i)=>{
    ctx.beginPath();ctx.moveTo(0,h);for(let x=0;x<=128;x++)ctx.lineTo(w*x/128,h*sampleRidge(ridge,x/128,elapsed));ctx.lineTo(w,h);ctx.closePath();
    ctx.fillStyle=p.land[i];ctx.fill();
  });
  const water=ctx.createLinearGradient(0,h*.86,0,h);water.addColorStop(0,p.water+'00');water.addColorStop(1,p.water);
  ctx.fillStyle=water;ctx.fillRect(0,h*.86,w,h*.14);
  ctx.save();ctx.globalAlpha=.12;ctx.strokeStyle=p.accent;ctx.lineWidth=Math.max(1,w/1000);
  for(let i=0;i<18;i++){const y=h*(.88+i*.006);const length=w*(.04+i*.008);const x=mx+Math.sin(i*1.7+elapsed*.1)*w*.04;ctx.beginPath();ctx.moveTo(x-length/2,y);ctx.lineTo(x+length/2,y);ctx.stroke();}ctx.restore();
}
function tick(t){if(paused||document.hidden){last=null;return;} if(last!==null)elapsed+=Math.min(.1,(t-last)/1000);last=t;draw();raf=requestAnimationFrame(tick);}
function syncMotion(){cancelAnimationFrame(raf);last=null;$('motion').setAttribute('aria-pressed',String(paused));$('motion').textContent=paused?'Resume motion':'Pause motion';if(!paused&&!document.hidden)raf=requestAnimationFrame(tick);else draw();}
function updateAudio(){if(!audio)return;audio.oscillators.forEach((osc,i)=>osc.frequency.setTargetAtTime(world.tone*[1,1.5,2][i],audio.context.currentTime,.6));}
async function toggleAudio(){
  if(audio){
    const previous=audio;audio=null;previous.gain.gain.setTargetAtTime(0,previous.context.currentTime,.05);
    setTimeout(()=>previous.context.close().catch(()=>{}),300);
    $('audio').setAttribute('aria-pressed','false');$('audio').textContent='Enable sound';$('feedback').textContent='Sound is off. Same seed, same world.';return;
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
function generate(seed){world=createWorld(normalizeSeed(seed));$('seed').value=world.seed;$('palette-name').textContent=world.palette.name.toUpperCase();elapsed=0;last=null;draw();updateAudio();const url=new URL(location.href);url.searchParams.set('seed',world.seed);history.replaceState(null,'',url);$('feedback').textContent='World generated: '+world.seed+'. Same seed, same world.';}
$('seed-form').addEventListener('submit',event=>{event.preventDefault();generate($('seed').value);});
$('shuffle').addEventListener('click',()=>{const words=['aurora','horizon','fern','silver','ember','tide','quiet','cloud'];const n=crypto.getRandomValues(new Uint32Array(2));generate(words[n[0]%words.length]+'-'+n[1].toString(36));});
$('motion').addEventListener('click',()=>{paused=!paused;syncMotion();});
$('audio').addEventListener('click',async()=>{$('audio').disabled=true;try{await toggleAudio();}finally{$('audio').disabled=false;}});
media.addEventListener('change',e=>{paused=e.matches;syncMotion();});
document.addEventListener('visibilitychange',()=>{syncMotion();if(audio){if(document.hidden)audio.context.suspend().catch(()=>{});else audio.context.resume().catch(()=>{});}});
window.addEventListener('pagehide',()=>{cancelAnimationFrame(raf);if(audio)audio.context.close().catch(()=>{});});
new ResizeObserver(resize).observe(canvas);
$('palette-name').textContent=world.palette.name.toUpperCase();resize();syncMotion();
