"""Speaks every lesson with a local Arabic voice and writes build/audio/<id>.wav + the matching timeline <id>.json.
usage: python voice.py path/to/ar_JO-kareem-medium.onnx [ids...]"""
import json, sys, wave, io, os
from concurrent.futures import ThreadPoolExecutor
import numpy as np
try: from piper_tts import PiperVoice, SynthesisConfig
except ImportError: from piper import PiperVoice, SynthesisConfig
here = os.path.dirname(os.path.abspath(__file__)); out = here + '/build/audio'; voice = PiperVoice.load(sys.argv[1]); SR = voice.config.sample_rate
only = set(map(int, sys.argv[2:])); LET = {'m': 'إِمْ', 'BC': 'بِي سِي', 'KB': 'كَا بِي', 'X': 'إِكْسْ', 'O': 'أُو', 'C': 'سِي', 'A': 'أَ', 'B': 'بِي', 'S': 'إِسْ', 'Z': 'زِيدْ', 'NF': 'إِنْ إِفْ', 'F': 'إِفْ', 'd': 'دِي'}
def spoken(s):
    import re; return re.sub(r'\b(?:[A-Z]{1,2}|[md])\b', lambda m: LET.get(m.group(), m.group()), s)
def say(text):
    b = io.BytesIO()
    with wave.open(b, 'wb') as w: voice.synthesize_wav(spoken(text), w, syn_config=SynthesisConfig(length_scale=1.13, noise_scale=.55, noise_w_scale=.7))
    b.seek(0); w = wave.open(b); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    i = np.where(np.abs(x) > .012)[0]; x = x[max(0, i[0] - 600): i[-1] + 1800] if len(i) else x; return x * (.82 / max(.05, np.abs(x).max()))
def pluck(f, d=.5, a=.10):
    t = np.arange(int(d * SR)) / SR; return a * np.exp(-t * 9) * (np.sin(2 * np.pi * f * t) + .35 * np.sin(4 * np.pi * f * t))
def make(L):
    clips, t, tl = [], 0, {}; title = say(L['say']); tl['intro'] = max(2.9, len(title) / SR + 1.5); clips.append((.55, title)); clips.append((.05, pluck(523))); clips.append((.17, pluck(784))); t = tl['intro']; tl['steps'] = []
    for s, m in zip(L['steps'], L['min']):
        v = say(s); d = max(4.2, m, len(v) / SR + 1.25); clips.append((t + .02, pluck(659, .4, .06))); clips.append((t + .45, v)); tl['steps'].append([round(t, 3), round(t + d, 3)]); t += d
    v = say(L['q']); d = len(v) / SR + .9; tl['q'] = [t, t + d]; clips.append((t + .02, pluck(440, .5))); clips.append((t + .5, v)); t += d; tl['think'] = [t, t + 3.0]
    for i in range(3): clips.append((t + i, pluck(988, .12, .05)))
    t += 3.0; v = say(L['a']); tl['a'] = [t, t + len(v) / SR + 1.9]; clips.append((t, pluck(784, .5))); clips.append((t + .1, pluck(1047, .6))); clips.append((t + .45, v)); t = tl['a'][1]; tl['total'] = round(t, 2)
    y = np.zeros(int(t * SR) + SR // 2, np.float32)
    for a, x in clips: i = int(a * SR); x = x[:len(y) - i]; y[i:i + len(x)] += x
    y = np.tanh(y[:int(tl['total'] * SR)] * 1.05) * .95
    with wave.open(f"{out}/{L['id']}.wav", 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    json.dump(tl, open(f"{out}/{L['id']}.json", 'w')); return L['id'], tl['total']
todo = [L for L in json.load(open(here + '/build/texts.json')) if not only or L['id'] in only]
with ThreadPoolExecutor(4) as ex: r = list(ex.map(make, todo))
print(len(r), 'lessons', round(sum(x[1] for x in r) / 60, 1), 'min total;', ' '.join(f'{i}:{d:.0f}s' for i, d in r))
