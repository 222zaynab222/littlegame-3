#!/usr/bin/env python3
"""Generates every sound of the game into assets/sounds/ (16-bit mono WAV, 22 050 Hz).

    python3 tools/make_sounds.py            # all sounds
    python3 tools/make_sounds.py doorSlam   # only some

Pure Python (no numpy): small oscillators, noise, filters, envelopes and a simple reverb.
Each function below returns a list of samples in -1..1; the name is the sound's "moment"
in src/core/sound.js.
"""
import math, os, random, struct, sys, wave

SR = 22050
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'assets', 'sounds')
TAU = 2 * math.pi

# ---------------------------------------------------------------- building blocks

def n(sec): return int(sec * SR)
def silence(sec): return [0.0] * n(sec)
def noise(sec, seed=None):
    r = random.Random(seed); return [r.uniform(-1, 1) for _ in range(n(sec))]
def brown(sec, seed=None):
    r = random.Random(seed); v = 0.0; out = []
    for _ in range(n(sec)): v = (v + r.uniform(-1, 1) * .02) * .998; out.append(v * 6)
    return out

def osc(sec, freq, shape='sine', vib=0.0, vibf=5.0, phase=0.0):
    """freq can be a number or a function t -> Hz"""
    out, ph = [], phase
    f = freq if callable(freq) else (lambda t, F=freq: F)
    for i in range(n(sec)):
        t = i / SR
        hz = f(t) * (1 + vib * math.sin(TAU * vibf * t))
        ph = (ph + hz / SR) % 1.0
        if shape == 'sine': v = math.sin(TAU * ph)
        elif shape == 'saw': v = 2 * ph - 1
        elif shape == 'square': v = 1.0 if ph < .5 else -1.0
        elif shape == 'tri': v = 4 * abs(ph - .5) - 1
        out.append(v)
    return out

def env(x, a=.005, d=.1, s=1.0, r=None, curve=1.0):
    """attack / decay-to-sustain / release over the whole length (r = release seconds at the end)"""
    N = len(x); A, D = max(1, n(a)), max(1, n(d)); R = n(r) if r else 0
    out = []
    for i, v in enumerate(x):
        if i < A: g = i / A
        elif i < A + D: g = 1 - (1 - s) * ((i - A) / D)
        else: g = s
        if R and i > N - R: g *= max(0.0, (N - i) / R)
        out.append(v * g ** curve)
    return out

def decay(x, sec, curve=1.0):
    k = max(1, n(sec)); return [v * max(0.0, 1 - i / k) ** curve for i, v in enumerate(x)]
def expdecay(x, tau): return [v * math.exp(-i / (tau * SR)) for i, v in enumerate(x)]

def lowpass(x, cutoff):
    out, y = [], 0.0
    for i, v in enumerate(x):
        fc = cutoff(i / SR) if callable(cutoff) else cutoff
        a = 1 - math.exp(-TAU * fc / SR); y += a * (v - y); out.append(y)
    return out
def highpass(x, cutoff):
    lp = lowpass(x, cutoff); return [a - b for a, b in zip(x, lp)]
def bandpass(x, center, q=4.0):
    """state-variable filter; center can be a function t -> Hz"""
    out, low, band = [], 0.0, 0.0
    for i, v in enumerate(x):
        fc = center(i / SR) if callable(center) else center
        f = 2 * math.sin(math.pi * min(fc, SR / 6) / SR)
        low += f * band; high = v - low - band / q; band += f * high
        out.append(band)
    return out

def mix(*tracks, at=None):
    """mix tracks; at = list of start times (seconds)"""
    at = at or [0] * len(tracks)
    L = max(n(s) + len(t) for t, s in zip(tracks, at))
    out = [0.0] * L
    for t, s in zip(tracks, at):
        o = n(s)
        for i, v in enumerate(t): out[o + i] += v
    return out
def gain(x, g): return [v * g for v in x]
def clip(x, drive=1.0): return [math.tanh(v * drive) for v in x]
def concat(*parts): out = []; [out.extend(p) for p in parts]; return out

def reverb(x, size=.5, wet=.3, tail=1.0):
    """small Schroeder reverb: 4 combs + 2 allpasses"""
    x = x + [0.0] * n(tail)
    combs = [int(SR * d * (0.6 + size)) for d in (.0297, .0371, .0411, .0437)]
    fb = .70 + .25 * size
    acc = [0.0] * len(x)
    for L in combs:
        buf = [0.0] * L; j = 0
        for i, v in enumerate(x):
            y = buf[j]; buf[j] = v + y * fb; acc[i] += y; j = (j + 1) % L
    for L in (int(SR * .005), int(SR * .0017)):
        buf = [0.0] * L; j = 0; out = []
        for v in acc:
            y = buf[j]; o = -v + y; buf[j] = v + y * .5; out.append(o); j = (j + 1) % L
        acc = out
    return [d * (1 - wet) + w * wet * .25 for d, w in zip(x, acc)]

def bell(sec, f, bright=1.0):
    """bell / music-box tone: inharmonic partials with their own decays"""
    parts = [(1, 1, .9), (2.0, .5 * bright, .5), (3.01, .3 * bright, .3), (4.17, .2 * bright, .18), (5.43, .1 * bright, .1)]
    return mix(*[expdecay(gain(osc(sec, f * m), a), sec * d) for m, a, d in parts])

def write(name, x, peak=.85, fade=.01):
    m = max(1e-9, max(abs(v) for v in x)); k = peak / m
    F = n(fade)
    data = bytearray()
    for i, v in enumerate(x):
        g = min(1.0, (len(x) - i) / F) if F else 1.0
        data += struct.pack('<h', int(max(-1, min(1, v * k * g)) * 32767))
    os.makedirs(OUT, exist_ok=True)
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(bytes(data))

NOTE = lambda name: 440 * 2 ** ((('C C# D D# E F F# G G# A A# B'.split().index(name[:-1])) - 9) / 12 + int(name[-1]) - 4)

# ---------------------------------------------------------------- the sounds

def creak(sec, f0, f1, seed):
    """a wooden creak: a rough sawtooth whose pitch wobbles, through a resonant band"""
    r = random.Random(seed); jit = [r.uniform(-1, 1) for _ in range(40)]
    f = lambda t: (f0 + (f1 - f0) * t / sec) * (1 + .15 * jit[int(t * 37) % 40])
    x = osc(sec, f, 'saw')
    x = mix(bandpass(x, 900, 3), gain(bandpass(x, 2400, 6), .4))
    return env(x, .05, .1, .8, .2)

SOUNDS = {}
def sound(fn): SOUNDS[fn.__name__] = fn; return fn

@sound
def doorSlam():
    thump = expdecay(osc(.6, lambda t: 70 - 40 * t), .12)
    knock = expdecay(lowpass(noise(.4, 1), 900), .05)
    rattle = expdecay(bandpass(noise(.5, 2), 3000, 8), .08)
    return reverb(mix(gain(thump, 1.2), knock, gain(rattle, .2), at=[0, 0, .04]), .8, .35, 1.2)

@sound
def doorOpen():
    return reverb(mix(creak(1.3, 120, 80, 3), gain(expdecay(bandpass(noise(.05, 4), 2500, 5), .01), .6)), .6, .25, .8)

@sound
def doorLocked():
    clicks = [gain(expdecay(bandpass(noise(.08, 10 + k), 3200, 10), .015), .9) for k in range(4)]
    thud = expdecay(osc(.3, 90), .08)
    return reverb(mix(*clicks, thud, at=[0, .12, .26, .38, .5]), .4, .2, .5)

@sound
def stairsCreak(): return reverb(mix(creak(.5, 140, 110, 5), creak(.45, 100, 130, 6), at=[0, .55]), .5, .2, .5)

@sound
def footstep(): return expdecay(lowpass(mix(noise(.15, 7), gain(osc(.15, 80), .8)), 600), .04)

@sound
def footstepsUpstairs():
    step = lambda s: expdecay(lowpass(mix(noise(.25, s), gain(osc(.25, 55), 1.2)), 300), .07)
    return reverb(mix(*[step(20 + k) for k in range(4)], at=[0, .45, .9, 1.35]), .9, .4, 1.0)

@sound
def creepyAmbience():
    wind = bandpass(noise(2.5, 30), lambda t: 500 + 400 * math.sin(t * 2.2), 6)
    whisper = bandpass(noise(2.5, 31), lambda t: 2500 + 900 * math.sin(t * 7), 10)
    return reverb(env(mix(wind, gain(whisper, .5)), .6, .5, .9, .9), .8, .4, 1.5)

@sound
def boostFound():
    notes = ['E5', 'G5', 'B5', 'E6']
    return reverb(mix(*[bell(1.2, NOTE(m), .8) for m in notes], at=[k * .08 for k in range(4)]), .7, .35, 1.2)

@sound
def heartbeat():
    beat = lambda f: expdecay(lowpass(osc(.25, lambda t: f - 30 * t), 200), .07)
    return mix(gain(beat(70), 1), gain(beat(60), .8), at=[0, .22])

@sound
def scare():
    scr = mix(*[osc(1.1, lambda t, d=d: (900 + 500 * t) * d, 'saw', vib=.04, vibf=11) for d in (1, 1.013, .987, 1.5)])
    scr = bandpass(scr, lambda t: 1800 + 900 * math.sin(t * 9), 2)
    hit = expdecay(lowpass(mix(noise(.5, 40), gain(osc(.5, 50), 2)), 400), .15)
    sting = expdecay(osc(1.0, 1480, 'square'), .3)
    return reverb(clip(mix(gain(env(scr, .01, .3, .7, .4), 1.3), hit, gain(sting, .15)), 1.8), .7, .3, 1.0)

@sound
def scareSoft():
    boo = env(osc(.7, lambda t: 420 - 150 * t, 'sine', vib=.06, vibf=6), .05, .2, .8, .3)
    return reverb(mix(boo, gain(osc(.7, lambda t: 630 - 220 * t, 'tri', vib=.06, vibf=6), .3)), .5, .3, .6)

@sound
def thunder():
    crack = expdecay(highpass(noise(.4, 50), 800), .06)
    rumble = env(lowpass(brown(3.5, 51), lambda t: 300 - 60 * t), .02, .3, .9, 2.0)
    return reverb(mix(gain(crack, .8), gain(rumble, 1.6)), .95, .45, 1.5)

@sound
def cupboardBang():
    bang = expdecay(lowpass(mix(noise(.4, 60), gain(osc(.4, 110), 1.5)), 1200), .08)
    rattle = mix(*[expdecay(bandpass(noise(.1, 61 + k), 2600, 6), .03) for k in range(5)], at=[.1 + k * .07 for k in range(5)])
    return reverb(mix(bang, gain(rattle, .5)), .5, .25, .7)

def blip(f0, f1, sec=.12): return env(osc(sec, lambda t: f0 + (f1 - f0) * t / sec), .005, .05, .6, .05)

@sound
def cauldronBubble(): return reverb(mix(blip(180, 420), gain(blip(260, 520, .09), .6), at=[0, .1]), .4, .25, .3)

@sound
def potionBubble(): return reverb(mix(blip(500, 1100, .08), blip(650, 1300, .07), at=[0, .09]), .4, .25, .3)

@sound
def waterDrip(): return reverb(expdecay(osc(.25, lambda t: 1400 - 2600 * t), .05), .8, .5, .8)

@sound
def plateShatter():
    crack = expdecay(highpass(noise(.3, 70), 2500), .05)
    tink = mix(*[bell(.4, random.Random(71 + k).uniform(2500, 4800), .4) for k in range(8)], at=[random.Random(80 + k).uniform(0, .35) for k in range(8)])
    return reverb(mix(crack, gain(tink, .5)), .6, .3, .6)

@sound
def coffinLid():
    scrape = env(bandpass(noise(1.0, 90), lambda t: 300 + 500 * t, 5), .1, .3, .8, .2)
    thud = expdecay(lowpass(mix(noise(.5, 91), gain(osc(.5, 60), 2)), 500), .12)
    return reverb(mix(scrape, thud, at=[0, .95]), .8, .35, 1.0)

@sound
def electricZap():
    buzz = mix(osc(.6, 60, 'square'), gain(osc(.6, 120, 'saw'), .5))
    crackle = [v if random.Random(100 + i // 200).random() < .5 else 0 for i, v in enumerate(highpass(noise(.6, 101), 3000))]
    return env(mix(gain(lowpass(buzz, 1500), .7), crackle), .005, .2, .6, .2)

@sound
def leverPull():
    clunk = expdecay(lowpass(mix(noise(.3, 110), gain(osc(.3, 140), 1)), 900), .06)
    hum = env(osc(1.6, lambda t: 40 + 80 * t, 'saw'), .3, .3, .8, .5)
    return reverb(mix(clunk, gain(lowpass(hum, 600), .6), at=[0, .15]), .7, .3, .8)

@sound
def pickup():
    return reverb(mix(env(osc(.12, NOTE('B5'), 'square'), .002, .05, .5, .03), env(osc(.3, NOTE('E6'), 'square'), .002, .1, .4, .2), at=[0, .08]), .3, .15, .3)

@sound
def playerHurt():
    return mix(env(osc(.3, lambda t: 320 - 700 * t, 'square'), .002, .05, .6, .15), gain(expdecay(lowpass(noise(.2, 120), 1500), .05), .5))

@sound
def wrongChoice():
    return mix(env(osc(.45, 110, 'saw'), .005, .1, .7, .1), env(osc(.45, 116, 'saw'), .005, .1, .7, .1))

@sound
def specialMove(): return env(bandpass(noise(.45, 130), lambda t: 400 + 3000 * t, 3), .03, .15, .6, .2)

@sound
def gameStart(): return reverb(mix(*[env(osc(.18, NOTE(m), 'square'), .002, .05, .5, .08) for m in ('C5', 'E5', 'G5')], at=[0, .07, .14]), .3, .2, .3)

@sound
def gameWon():
    notes = ['C5', 'E5', 'G5', 'C6', 'G5', 'C6']; times = [0, .12, .24, .36, .54, .66]
    lead = mix(*[env(osc(.35 if k < 5 else .9, NOTE(m), 'tri'), .005, .08, .7, .2) for k, m in enumerate(notes)], at=times)
    return reverb(mix(lead, gain(env(osc(1.5, NOTE('C3'), 'tri'), .01, .4, .5, .6), .5)), .5, .3, .8)

@sound
def gameLost():
    notes = ['G4', 'F#4', 'F4', 'E4']
    return reverb(mix(*[env(osc(.5 if k < 3 else 1.2, NOTE(m), 'saw', vib=.01 if k == 3 else 0, vibf=5), .01, .1, .6, .3) for k, m in enumerate(notes)], at=[0, .4, .8, 1.2]), .6, .3, .8)

@sound
def menuOpen(): return reverb(mix(specialMove(), gain(bell(.9, NOTE('A5')), .6), at=[0, .2]), .6, .3, .6)

@sound
def bookOpen():
    thud = expdecay(lowpass(mix(noise(.3, 140), gain(osc(.3, 90), 1)), 600), .07)
    return reverb(mix(thud, gain(pageTurn(), .7), at=[0, .1]), .5, .25, .5)

@sound
def pageTurn(): return env(highpass(bandpass(noise(.3, 150), lambda t: 1500 + 2500 * t, 2), 600), .03, .1, .6, .12)

@sound
def coverReveal():
    chord = [NOTE(m) for m in ('D3', 'F3', 'A3', 'D4', 'G#4')]
    organ = mix(*[gain(osc(2.2, f, 'saw', vib=.004, vibf=5.5), .5) for f in chord])
    return reverb(env(lowpass(organ, 1600), .02, .5, .7, 1.2), .9, .4, 1.8)

@sound
def carArrives():
    eng = osc(2.4, lambda t: 70 + 40 * math.sin(min(t, 1.6) * 2) - 25 * max(0, t - 1.6), 'saw')
    eng = mix(lowpass(eng, 700), gain(lowpass(noise(2.4, 160), 400), .4))
    brake = env(bandpass(noise(.6, 161), 3500, 12), .05, .2, .5, .3)
    return reverb(mix(env(eng, .3, .3, .9, .6), gain(brake, .25), at=[0, 1.7]), .5, .2, .8)

@sound
def lightsOut():
    click = expdecay(bandpass(noise(.05, 170), 3000, 6), .008)
    hum = env(osc(1.3, lambda t: 120 * (1 - t * .6), 'saw'), .01, .2, .7, .8)
    return mix(click, gain(lowpass(hum, 500), .5), at=[0, .02])

# ---------------------------------------------------------------- music loops

def loopable(x, xfade):
    """make a loop seamless: fade the end into the beginning"""
    F = n(xfade); head = x[:F]; body = x[F:]
    for i in range(F): body[-F + i] = body[-F + i] * (1 - i / F) + head[i] * (i / F)
    return body

@sound
def musicComic():
    """an eerie music box waltz in D minor"""
    beat = .42
    melody = ['D5', 'F5', 'A5', 'G5', 'F5', 'E5', 'D5', 'A4', 'C#5', 'E5', 'G5', 'F5', 'E5', 'D5', 'C#5', 'A4',
              'D5', 'F5', 'A5', 'D6', 'C6', 'A#5', 'A5', 'G5', 'F5', 'E5', 'G5', 'F5', 'E5', 'C#5', 'D5', None]
    bass = ['D3', 'A3', 'A3', 'C#3', 'A3', 'A3', 'D3', 'A3', 'A3', 'G3', 'A#3', 'A#3', 'A2', 'C#3', 'E3', 'A2']
    tracks, at = [], []
    for k, m in enumerate(melody):
        if m: tracks.append(gain(bell(1.4, NOTE(m), 1.0), .55)); at.append(k * beat)
    for k, m in enumerate(bass):
        tracks.append(gain(bell(1.6, NOTE(m), .4), .35)); at.append(k * beat * 2)
    total = len(melody) * beat
    x = mix(*tracks, at=at)[:n(total + 1.0)]
    x = reverb(x, .9, .45, 0)
    # slightly detuned "warble" so it sounds like an old box
    return loopable(x, 1.0)

@sound
def ambienceHouse():
    """low drone + wind + far creaks, ~24 s, seamless"""
    T = 25.0
    drone = mix(gain(osc(T, 55, vib=.003, vibf=.1), .5), gain(osc(T, 55.4), .4), gain(osc(T, 82.4, vib=.004, vibf=.07), .25))
    wind = gain(bandpass(noise(T, 200), lambda t: 400 + 250 * math.sin(t * .5) + 120 * math.sin(t * 1.3), 4), .9)
    creaks = mix(gain(creak(.8, 110, 90, 201), .15), gain(creak(.6, 140, 120, 202), .12), at=[7, 17])
    x = mix(lowpass(drone, 300), wind, creaks)
    return loopable(x, 2.0)

if __name__ == '__main__':
    names = sys.argv[1:] or list(SOUNDS)
    for name in names:
        x = SOUNDS[name]()
        peak = .95 if name in ('scare',) else .6 if name.startswith(('music', 'ambience')) else .85
        write(name, x, peak, fade=0 if name.startswith(('music', 'ambience')) else .01)
        print(f'{name:18s} {len(x) / SR:5.2f} s')
