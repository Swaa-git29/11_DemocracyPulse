(function(){
"use strict";
let audioCtx, masterGain, pulseOsc, droneOsc;
let isAudioInit = false;
function initAudio() {
  if (isAudioInit) return;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  audioCtx = new AudioContext();
  masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioCtx.destination);
  droneOsc = audioCtx.createOscillator();
  droneOsc.type = 'sine';
  droneOsc.frequency.value = 55;
  const droneGain = audioCtx.createGain();
  droneGain.gain.value = 0.4;
  droneOsc.connect(droneGain);
  droneGain.connect(masterGain);
  droneOsc.start();
  pulseOsc = audioCtx.createOscillator();
  pulseOsc.type = 'triangle';
  pulseOsc.frequency.value = 60;
  const pulseGain = audioCtx.createGain();
  pulseGain.gain.value = 0;
  pulseOsc.connect(pulseGain);
  pulseGain.connect(masterGain);
  pulseOsc.start();
  setInterval(() => {
    if(audioCtx.state === 'running'){
      const now = audioCtx.currentTime;
      pulseOsc.frequency.setValueAtTime(60, now);
      pulseOsc.frequency.exponentialRampToValueAtTime(40, now + 0.5);
      pulseGain.gain.setValueAtTime(0.8, now);
      pulseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    }
  }, 1000);
  isAudioInit = true;
}
document.getElementById('start-btn').addEventListener('click', () => {
  initAudio();
  if(audioCtx.state === 'suspended') audioCtx.resume();
  document.getElementById('audio-overlay').style.opacity = '0';
  setTimeout(() => {
    document.getElementById('audio-overlay').style.display = 'none';
    document.getElementById('app-container').classList.remove('hidden');
    resizeCanvas();
  }, 1000);
});
const canvas = document.getElementById('vote-canvas');
const ctx = canvas.getContext('2d');
let particles = [];
const colors = ['#FF9933', '#FFFFFF', '#138808'];
function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  canvas.width = rect.width;
  canvas.height = rect.height;
}
window.addEventListener('resize', resizeCanvas);
class VoteParticle {
  constructor(x, y, isSurge = false) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * (isSurge ? 10 : 2);
    this.vy = (Math.random() - 0.5) * (isSurge ? 10 : 2);
    this.life = 1;
    this.decay = Math.random() * 0.02 + 0.01;
    this.color = colors[Math.floor(Math.random() * colors.length)];
    this.size = Math.random() * 3 + 1;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.life -= this.decay;
  }
  draw(ctx) {
    ctx.globalAlpha = Math.max(0, this.life);
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}
function spawnParticles(x, y, count, isSurge=false) {
  for(let i=0; i<count; i++){
    particles.push(new VoteParticle(x, y, isSurge));
  }
}
setInterval(() => {
  if(!document.getElementById('app-container').classList.contains('hidden')){
    spawnParticles(
      Math.random() * canvas.width, 
      Math.random() * canvas.height, 
      2
    );
  }
}, 100);
function animateViz() {
  ctx.fillStyle = 'rgba(5, 5, 5, 0.2)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  for(let i = particles.length - 1; i >= 0; i--){
    particles[i].update();
    particles[i].draw(ctx);
    if(particles[i].life <= 0) particles.splice(i, 1);
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.05)';
  ctx.lineWidth = 0.5;
  for(let i=0; i<particles.length; i+=3){
    for(let j=i+1; j<particles.length; j+=3){
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      if(dx*dx + dy*dy < 5000){
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
  requestAnimationFrame(animateViz);
}
animateViz();
const surgeBtn = document.getElementById('surge-btn');
surgeBtn.addEventListener('click', () => {
  spawnParticles(canvas.width/2, canvas.height/2, 100, true);
  if(audioCtx && audioCtx.state === 'running'){
    const surgeOsc = audioCtx.createOscillator();
    surgeOsc.type = 'sawtooth';
    surgeOsc.frequency.setValueAtTime(100, audioCtx.currentTime);
    surgeOsc.frequency.exponentialRampToValueAtTime(800, audioCtx.currentTime + 0.5);
    const sGain = audioCtx.createGain();
    sGain.gain.setValueAtTime(0.5, audioCtx.currentTime);
    sGain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 1);
    surgeOsc.connect(sGain);
    sGain.connect(masterGain);
    surgeOsc.start();
    surgeOsc.stop(audioCtx.currentTime + 1);
  }
});
let isDrawing = false;
canvas.addEventListener('mousedown', ()=>isDrawing=true);
canvas.addEventListener('mouseup', ()=>isDrawing=false);
canvas.addEventListener('mousemove', (e)=>{
  if(isDrawing){
    const rect = canvas.getBoundingClientRect();
    spawnParticles(e.clientX - rect.left, e.clientY - rect.top, 5);
  }
});
canvas.addEventListener('touchstart', (e)=>{
  isDrawing=true;
  const rect = canvas.getBoundingClientRect();
  spawnParticles(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top, 5);
}, {passive:true});
canvas.addEventListener('touchmove', (e)=>{
  if(isDrawing){
    const rect = canvas.getBoundingClientRect();
    spawnParticles(e.touches[0].clientX - rect.left, e.touches[0].clientY - rect.top, 5);
  }
}, {passive:true});
canvas.addEventListener('touchend', ()=>isDrawing=false);
})();

