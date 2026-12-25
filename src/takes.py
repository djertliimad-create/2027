# free voice: up to three takes of every sentence, keeps the one that a speech recogniser understands best -> src/build/takes/<lesson>_<k>.wav for mix.py
# VOICE=ar_JO-kareem-medium.onnx ASR=folder_of_sherpa_onnx_whisper_small python src/takes.py [lesson ...]   files that exist are kept
import sys,json,io,wave,os,re,glob,numpy as np,soundfile as sf,sherpa_onnx
from piper import PiperVoice,SynthesisConfig
SRC=os.path.dirname(os.path.abspath(__file__))+'/'; B=SRC+'build/'; os.makedirs(B+'takes',exist_ok=True); v=PiperVoice.load(os.environ['VOICE'])
m=[glob.glob(os.environ['ASR']+'/*'+x)[0] for x in ('encoder.int8.onnx','decoder.int8.onnx','tokens.txt')]; r=sherpa_onnx.OfflineRecognizer.from_whisper(encoder=m[0],decoder=m[1],tokens=m[2],language='ar',num_threads=1)
def heard(y): s=r.create_stream(); s.accept_waveform(22050,y); r.decode_stream(s); return s.result.text
norm=lambda s:re.sub('[^\u0621-\u064A0-9A-Za-z ]','',re.sub('[أإآٱ]','ا',re.sub('[\u064B-\u0652\u0670\u0640]','',s)).replace('ة','ه').replace('ى','ي')).split()
def same(a,b):                  # part of the words that were understood
    a,b=norm(a),norm(b); p=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        q=[i]
        for j,y in enumerate(b,1): q.append(min(p[j]+1,q[-1]+1,p[j-1]+(x!=y)))
        p=q
    return 1-p[-1]/max(1,len(a))
ns={}; exec(re.search(r'LET = \{.*?\}',open(SRC+'voice.py').read()).group(),ns); spoken=lambda s:re.sub(r'\b(?:[A-Z]{1,2}|[mdh])\b',lambda x:ns['LET'].get(x.group(),x.group()),s)
def say(t):
    b=io.BytesIO()
    with wave.open(b,'wb') as o: v.synthesize_wav(spoken(t),o,syn_config=SynthesisConfig(length_scale=1.10,noise_scale=.5,noise_w_scale=.6))
    b.seek(0); o=wave.open(b); return np.frombuffer(o.readframes(o.getnframes()),np.int16).astype(np.float32)/32768
only=set(map(int,sys.argv[1:]))
for x in json.load(open(B+'texts.json')):
    if only and x['id'] not in only or os.path.exists(f"{SRC}takes/{x['id']}.mp3"): continue
    tl=json.load(open(f"{B}audio/{x['id']}.json")); slot=[0,tl['hook'][1]-tl['hook'][0]]+[b-a for a,b in tl['vo']]+[0,0]
    for k,t in enumerate([x['say'],x['hook'],*x['steps'],x['q'],x['a']]):
        o=f"{B}takes/{x['id']}_{k}.wav"; best=None
        if os.path.exists(o): continue
        for n in range(3 if k else 2):
            y=say(t); d=len(np.trim_zeros(np.where(np.abs(y)>.012,1,0)))/22050; c=same(t,heard(y))-(.6*max(0,abs(d/slot[k]-1)-.05) if slot[k] else 0)
            if best is None or c>best[0]: best=(c,y)
            if c>=.88: break
        sf.write(o,best[1],22050)
    print(x['id'],flush=True)
