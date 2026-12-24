"""Speaks every lesson with a local Arabic voice and writes build/audio/<id>.wav + the matching timeline <id>.json.
usage: python voice.py path/to/ar_JO-kareem-medium.onnx [ids...]"""
import json, sys, wave, io, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
try: from piper_tts import PiperVoice, SynthesisConfig
except ImportError: from piper import PiperVoice, SynthesisConfig
here = os.path.dirname(os.path.abspath(__file__)); out = here + '/build/audio'; voice = PiperVoice.load(sys.argv[1]); SR = voice.config.sample_rate
only = set(map(int, sys.argv[2:])); LET = {'m': 'إِمْ', 'BC': 'بِي سِي', 'KB': 'كَا بِي', 'X': 'إِكْسْ', 'O': 'أُو', 'C': 'سِي', 'A': 'أَ', 'B': 'بِي', 'S': 'إِسْ', 'Z': 'زِيدْ', 'NF': 'إِنْ إِفْ', 'F': 'إِفْ', 'd': 'دِي', 'I': 'إِي', 'L': 'إِلْ', 'h': 'آشْ'}
def spoken(s):
    import re; return re.sub(r'\b(?:[A-Z]{1,2}|[mdh])\b', lambda m: LET.get(m.group(), m.group()), s)
def say(text):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: voice.synthesize_wav(spoken(text), w, syn_config=SynthesisConfig(length_scale=1.10, noise_scale=.55, noise_w_scale=.7))
    b.seek(0); w = wave.open(b); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    i = np.where(np.abs(x) > .012)[0]; x = x[max(0, i[0] - 600): i[-1] + 1800] if len(i) else x; return x * (.82 / max(.05, np.abs(x).max()))
def pluck(f, d=.5, a=.10):
    t = np.arange(int(d * SR)) / SR; return a * np.exp(-t * 9) * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))
def whoosh(d=.7, a=.10, up=True, seed=3):  # soft air sweep under every camera move
    n = int(d * SR); x = np.random.default_rng(seed).standard_normal(n); t = np.linspace(0, 1, n); f = 300 + 1900 * (t if up else 1 - t); lo = bp = 0.; y = np.zeros(n)
    for i in range(n):
        k = 2 * np.sin(np.pi * f[i] / SR); lo += k * bp; hi = x[i] - lo - .7 * bp; bp += k * hi; y[i] = bp
    return a * y / np.abs(y).max() * np.sin(np.pi * t) ** 1.6
def bubble(f=420, a=.09):  # pop
    t = np.arange(int(.13 * SR)) / SR; return a * np.exp(-t * 32) * np.sin(2 * np.pi * (f * t + f * 5 * t * t))
W1, W2, W3 = whoosh(.75, .085), whoosh(1.1, .13, seed=8), whoosh(.75, .075, False, 5)
def make(L):
    clips, t, tl, vo = [], 0, {}, []
    def speak(at, x): clips.append((at, x)); vo.append((at, x)); return at + len(x) / SR
    title = say(L['say']); e = speak(.5, title); clips += [(.05, pluck(523)), (.17, pluck(784)), (.5, bubble(520))]
    if L.get('hook'): h = say(L['hook']); tl['hook'] = [round(e + .4, 3), 0]; clips.append((e + .12, bubble(380))); e = speak(e + .4, h); tl['hook'][1] = round(e, 3)
    tl['intro'] = round(max(2.9, e + .95), 3); clips.append((tl['intro'] - 1.1, W2)); t = tl['intro']; tl['steps'] = []; tl['vo'] = []
    for j, (s, m) in enumerate(zip(L['steps'], L['min'])):
        v = say(s); d = max(4.2, m, len(v) / SR + 1.15); clips += [(t + .02, pluck(587 + 37 * j, .4, .055)), (t + .15, bubble(400 + 40 * j, .06))]
        if j: clips.append((max(0, t - .4), W1 if j % 2 else W3))
        a = t + .42; b = speak(a, v); tl['vo'].append([round(a, 3), round(b, 3)]); tl['steps'].append([round(t, 3), round(t + d, 3)]); t += d
    v = say(L['q']); d = len(v) / SR + 1.0; tl['q'] = [t, t + d]; clips += [(t, W1), (t + .3, bubble(300, .1))]; speak(t + .6, v); t += d; TH = 4; tl['think'] = [t, t + TH]
    for i in range(TH): clips += [(t + i, pluck(740 + 62 * i, .14, .06)), (t + i + .5, pluck(560, .09, .025))]
    t += TH; v = say(L['a']); tl['a'] = [t, t + len(v) / SR + 2.4]; clips += [(t + .1 + .09 * i, pluck(f, .7, .085)) for i, f in enumerate((784, 988, 1175, 1568))] + [(t + .05, W3)]; speak(t + .6, v); t = tl['a'][1]; tl['total'] = round(t, 2)
    n = int(tl['total'] * SR); y = np.zeros(n + SR, np.float32); z = np.zeros(n + SR, np.float32)
    for buf, src in ((y, clips), (z, vo)):
        for a, x in src: i = int(max(0, a) * SR); x = x[:len(buf) - i]; buf[i:i + len(x)] += x
    h = SR // 30; m = n // h; env = np.sqrt((z[:m * h].reshape(m, h) ** 2).mean(1)); env = np.clip(env / .20, 0, 1); env = np.convolve(env, [.25, .5, .25], 'same'); tl['env'] = [int(round(q * 100)) for q in env]
    y = np.tanh(y[:n] * 1.05) * .95
    with wave.open(f"{out}/{L['id']}.wav", 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    json.dump(tl, open(f"{out}/{L['id']}.json", 'w')); return L['id'], tl['total']
todo = [L for L in json.load(open(here + '/build/texts.json')) if not only or L['id'] in only]
with ThreadPoolExecutor(4) as ex: r = list(ex.map(make, todo))
print(len(r), 'lessons', round(sum(x[1] for x in r) / 60, 1), 'min total;', ' '.join(f'{i}:{d:.0f}s' for i, d in r))
