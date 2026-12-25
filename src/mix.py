# clean sound track of a lesson: only the voice, one soft bell at the start, soft ticks while the pupil thinks, a soft bell with the answer
# python src/mix.py [lesson ...] -> src/build/voice/<lesson>.wav and .json (times of every sentence, used by spoken.mjs); src/sound.sh puts it in the videos
# needs numpy, soundfile, ffmpeg and: src/build/texts.json, src/build/audio/<lesson>.json (texts.mjs, voice.py: the times of the pictures) and the voice, either
#   src/takes/<lesson>.mp3 + .json   one ElevenLabs recording of the whole lesson with the time of every word (voice Khaled, model eleven_v4), or without word times: align.py makes the .json, or
#   src/build/takes/<lesson>_<k>.wav   one file for each sentence from takes.py; k: 0 title, 1 opening question, 2... steps, then question and answer
import sys,json,os,subprocess,numpy as np,soundfile as sf
SRC=os.path.dirname(os.path.abspath(__file__))+'/'; B=SRC+'build/'; R=44100
texts={x['id']:x for x in json.load(open(B+'texts.json'))}
def split(g):                   # [[[char0,char1,start,end] for each phrase] for each sentence]
    if 'phrases' in g: return g['phrases']      # found by align.py
    w=g['words']; k=0; res=[]
    for l in g['lines']:
        ws=l.split(); n=len(ws); seg=w[k:k+n]; assert [q[0] for q in seg]==ws,ws; k+=n; tot=sum(len(q)+1 for q in ws); ph=[]; c=0; st=None
        for j,(q,s) in enumerate(zip(ws,seg)):
            if st is None: st=(c,s[1])
            c+=len(q)+1
            if q[-1] in '،.:؟!' or j==n-1: ph.append([st[0]/tot,c/tot,st[1],s[2]]); st=None
        res.append(ph)
    assert k==len(w); return res
def ff(x,af,sr=R,out=R):
    p=subprocess.run(['ffmpeg','-loglevel','error','-f','f32le','-ar',str(sr),'-ac','1','-i','-','-af',af,'-ar',str(out),'-ac','1','-f','f32le','-'],input=np.asarray(x,np.float32).tobytes(),capture_output=True); assert p.returncode==0,p.stderr[-300:]; return np.frombuffer(p.stdout,np.float32).copy()
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-af','aresample=resampler=soxr','-ar',str(R),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def rms(x,h=441): n=len(x)//h; return np.sqrt((x[:n*h].reshape(n,h)**2).mean(1)+1e-12)
def trim(x,pre=.03,post=.09):   # silence away, start and end faded so that nothing clicks
    e=rms(x); i=np.where(e>max(.004,e.max()*.018))[0]; x=x[max(0,i[0]*441-int(pre*R)):(i[-1]+1)*441+int(post*R)].copy(); a,b=int(.012*R),min(len(x)//3,int(.06*R)); x[:a]*=np.linspace(0,1,a)**2; x[-b:]*=np.linspace(1,0,b)**2; return x
def level(x,t=.10): e=rms(x,882); e=e[e>e.max()*.12]; return x*(t/np.sqrt((e**2).mean()))
def bell(f,d=1.1,a=.05): t=np.arange(int(d*R))/R; return a*np.minimum(1,t/.006)*np.exp(-t*5.5)*(np.sin(2*np.pi*f*t)+.28*np.exp(-t*4)*np.sin(4*np.pi*f*t)+.08*np.exp(-t*9)*np.sin(6*np.pi*f*t))*np.minimum(1,(d-t)/.1)
EL="highpass=f=65,acompressor=threshold=-21dB:ratio=1.8:attack=12:release=160:knee=6:makeup=1.3"
PI="highpass=f=80,equalizer=f=240:t=q:w=1:g=-1.5,equalizer=f=3000:t=q:w=1.1:g=1.5,deesser=i=.25:m=.4:f=.55,acompressor=threshold=-21dB:ratio=2:attack=8:release=140:knee=6:makeup=1.4"
def phrases(i,el):              # [[(char0,char1,clip)...] for title, hook, steps, question, answer]
    if el:
        x=load(f'{SRC}takes/{i}.mp3'); P=split(json.load(open(f'{SRC}takes/{i}.json'))); flat=[p for r in P for p in r]; cut=[max(0,flat[0][2]-.08)]
        for a,b in zip(flat,flat[1:]):  # quietest moment between two phrases
            u,v=a[3]-.10,b[2]+.04; e=rms(x[int(u*R):int(v*R)]); k=int(np.argmin(np.convolve(e,np.ones(3)/3,'same'))); cut.append(u+(k+.5)*.01)
        cut.append(len(x)/R); n=0; out=[]
        for r in P:
            q=[]
            for p in r: q.append((p[0],p[1],trim(x[int(cut[n]*R):int(cut[n+1]*R)]))); n+=1
            out.append(q)
        return out
    return [[(0,1,trim(load(f'{B}takes/{i}_{k}.wav')))] for k in range(len(texts[i]['steps'])+4)]
def make(i):
    tl=json.load(open(B+f'audio/{i}.json')); el=os.path.exists(f'{SRC}takes/{i}.mp3'); P=phrases(i,el); n=len(tl['vo'])
    slots=[(.5,(tl['hook'][0] if tl.get('hook') else tl['intro'])-.9),tuple(tl['hook']),*map(tuple,tl['vo']),(tl['q'][0]+.6,tl['q'][1]-.4),(tl['a'][0]+.6,tl['a'][1]-1.8)]
    room=[slots[1][0],tl['intro'],*[tl['steps'][j][1]-.1 for j in range(n)],tl['q'][1]+.2,tl['total']-.3]
    y=np.zeros(int(tl['total']*R)+R,np.float32); said=[]
    for (a,b),end,ph in zip(slots,room,P):
        D=b-a; t=a; lim=1.12 if el else 1.0; st=[]; prev=None
        for c0,c1,x in ph:
            s=min(lim,max(1,(c1-c0)*D*.94/(len(x)/R)))
            if s>1.015: x=ff(x,f'atempo={1/s:.4f}')
            x=level(x); at=a+c0*D if prev is not None else a
            if prev is not None: at=min(max(at,prev+.10),prev+1.1)
            st.append([at,x]); prev=at+len(x)/R
        over=prev-(end-.05)
        if over>0:                      # too long for its place: shorter pauses first, then a little faster
            tot=sum(len(x)/R for _,x in st); g=max(0,(end-.05-a-tot)/max(1,len(st)-1)) if len(st)>1 else 0; k=max(1,(tot+.05*(len(st)-1))/(end-.05-a)); t=a
            for q in st:
                if k>1.001: q[1]=ff(q[1],f'atempo={k:.4f}')
                q[0]=t; t+=len(q[1])/R+min(g,.5)
            prev=st[-1][0]+len(st[-1][1])/R
        for at,x in st: k=int(at*R); m=min(len(x),len(y)-k); y[k:k+m]+=x[:m]
        said.append([round(a,3),round(prev,3)])
    N=int(tl['total']*R); y=ff(y[:N],EL if el else PI)[:N]; y=np.pad(y,(0,N-len(y)))
    z=np.zeros(N+2*R,np.float32)
    for at,f,a in [(.04,523.25,.035),(.2,783.99,.03)]+[(tl['think'][0]+j,880,.016) for j in range(4)]+[(tl['a'][0]+.02,783.99,.03),(tl['a'][0]+.17,1046.5,.03)]:
        x=bell(f,1.2 if f!=880 else .22,a); k=int(at*R); z[k:k+len(x)]+=x
    y=y+z[:N]; m=subprocess.run(['ffmpeg','-hide_banner','-f','f32le','-ar',str(R),'-ac','1','-i','-','-af','loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json','-f','null','-'],input=y.astype(np.float32).tobytes(),capture_output=True).stderr.decode(); q=json.loads(m[m.rindex('{'):m.rindex('}')+1])
    g=10**((-16-float(q['input_i']))/20); y=ff(y*g,'alimiter=limit=0.84:attack=4:release=60:level=disabled')[:N]; y=np.pad(y,(0,N-len(y)))
    sf.write(B+f'voice/{i}.wav',y,R,subtype='PCM_16'); json.dump({**{k:v for k,v in tl.items() if k!='env'},'hook':[tl['hook'][0],said[1][1]],'said':said[2:2+n],'el':el},open(B+f'voice/{i}.json','w')); return said
if __name__=='__main__':
    os.makedirs(B+'voice',exist_ok=True)
    for i in list(map(int,sys.argv[1:])) or list(texts): make(i); print(i,flush=True)
