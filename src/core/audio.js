import {toast} from './overlays.js';

// Generated Web Audio sounds from the hallway package: low drone, page flip, thud, creak.
// Starts on the first key press; M toggles it.
export const audio = (() => {
  let ac = null, master = null, on = true;
  function start(){
    if (ac) return;
    ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = .5; master.connect(ac.destination);
    const g = ac.createGain(); g.gain.value = .05; g.connect(master);
    [55, 55.6, 82.4].forEach(f => { const o = ac.createOscillator(); o.type = "sine"; o.frequency.value = f; o.connect(g); o.start(); });
    const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = .08; lg.gain.value = .03; lfo.connect(lg); lg.connect(g.gain); lfo.start();
  }
  function noise(dur, freq, vol, type = "bandpass"){
    if (!ac) return; const b = ac.createBuffer(1, ac.sampleRate*dur, ac.sampleRate), ch = b.getChannelData(0);
    for (let i=0;i<ch.length;i++) ch[i] = (Math.random()*2-1) * (1 - i/ch.length);
    const src = ac.createBufferSource(), f = ac.createBiquadFilter(), gn = ac.createGain();
    src.buffer = b; f.type = type; f.frequency.value = freq; gn.gain.value = vol; src.connect(f); f.connect(gn); gn.connect(master); src.start();
  }
  function tone(freq, dur, vol, type = "sine", slide = 0){
    if (!ac) return; const o = ac.createOscillator(), gn = ac.createGain(); o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(freq*slide, ac.currentTime + dur);
    gn.gain.setValueAtTime(vol, ac.currentTime); gn.gain.exponentialRampToValueAtTime(.0001, ac.currentTime + dur);
    o.connect(gn); gn.connect(master); o.start(); o.stop(ac.currentTime + dur);
  }
  return {
    start,
    isOn(){ return on; },
    toggle(){ on = !on; if (master) master.gain.value = on ? .5 : 0; toast(on ? "Sound on" : "Sound off"); },
    flip(){ noise(.18, 2200, .5); },
    tick(){ tone(660, .06, .05, "square"); },
    thud(){ tone(90, .35, .4, "sine", .5); noise(.2, 300, .3, "lowpass"); },
    creak(){ tone(180, 1.1, .06, "sawtooth", .6); },
    // house sounds (rooms + jumpscares)
    scream(){ noise(.9, 1800, .9); tone(740, .8, .25, "sawtooth", .45); tone(1110, .7, .18, "square", .5); },
    softBoo(){ tone(420, .45, .12, "sine", .6); noise(.3, 700, .15); },
    heartbeat(){ tone(60, .18, .5, "sine", .7); setTimeout(() => tone(55, .2, .4, "sine", .7), 220); },
    step(){ noise(.12, 160, .35, "lowpass"); },
    slam(){ tone(70, .4, .5, "square", .4); noise(.35, 400, .6, "lowpass"); },
    bubble(){ tone(200 + Math.random()*160, .08, .04, "sine", 1.8); },
    shatter(){ noise(.5, 3200, .5, "highpass"); tone(1500, .2, .05, "triangle", .4); },
    // mini-game sounds
    chime(){ tone(880, .25, .08, "triangle", 1.5); },
    hurt(){ tone(220, .25, .12, "square", .5); },
    whoosh(){ noise(.3, 900, .25); },
    win(){ [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .3, .08, "triangle"), i * 120)); },
    lose(){ [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, .4, .08, "sawtooth"), i * 160)); },
  };
})();
