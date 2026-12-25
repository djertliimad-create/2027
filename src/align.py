# finds the sentences in an ElevenLabs recording that came without word times: python src/align.py LESSON...   src/takes/<lesson>.mp3 + lines.json -> <lesson>.json for mix.py
# the pauses of the recording are matched with the punctuation of the text, by the length of every phrase
import sys,json,os,re,subprocess,numpy as np
SRC=os.path.dirname(os.path.abspath(__file__))+'/'; T=SRC+'takes/'; R=16000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',f,'-ar',str(R),'-ac','1','-f','f32le','-'],capture_output=True).stdout,np.float32)
def pauses(x):                  # speech mask in steps of 10 ms and the silent places [first, after last]
    n=len(x)//160; e=np.sqrt((x[:n*160].reshape(n,160)**2).mean(1)+1e-12); on=e>max(.003,np.percentile(e,95)*.045); i=np.where(on)[0]; a,b=i[0],i[-1]+1; p=[]; s=None
    for k in range(a,b):
        if not on[k] and s is None: s=k
        if on[k] and s is not None:
            if k-s>=5: p.append((s,k))
            s=None
    return on,a,b,p
size=lambda s:len(re.sub('[\u064B-\u0652 ]','',s))+1.0
def phrases(lines):             # [(line, char0, char1, weight, ends the line)]
    out=[]
    for l,s in enumerate(lines):
        c=0; ps=re.findall(r'[^،.:؟!]+[،.:؟!]*\s*',s)
        for j,q in enumerate(ps): out.append((l,c/len(s),(c+len(q))/len(s),size(q),j==len(ps)-1)); c+=len(q)
    return out
def align(x,lines):
    on,a,b,p=pauses(x); P=phrases(lines); n=len(P); C=np.concatenate([[0],np.cumsum(on)]); r=(C[b]-C[a])/sum(q[3] for q in P); W=np.concatenate([[0],np.cumsum([q[3] for q in P])])
    cut=[(a,a)]+p+[(b,b)]; m=len(cut); INF=1e9; best=np.full((n+1,m),INF); best[0,0]=0; back={}
    for i in range(1,n+1):
        for j in range(i if i<n else m-1,m):
            for k in range(max(0,i-4),i):                     # phrases k..i-1 are spoken without a pause; only inside one sentence
                if i-k>1 and any(q[4] for q in P[k:i-1]): continue
                w=(W[i]-W[k])*r
                for h in range(k and 1,j):
                    if best[k,h]>=INF: continue
                    d=C[cut[j][0]]-C[cut[h][1]]; c=best[k,h]+(d-w)**2/(w*6+20)+(i-k-1)*4
                    if j<m-1: g=cut[j][1]-cut[j][0]; c+=max(0,(45 if P[i-1][4] else 22)-g)*(.35 if P[i-1][4] else .15)
                    c+=sum(max(0,cut[z][1]-cut[z][0]-22)*.12 for z in range(h+1,j))       # a long pause that is not used
                    if c<best[i,j]: best[i,j]=c; back[i,j]=(k,h)
    i,j=n,m-1; seg=[]
    while i: k,h=back[i,j]; seg.append((k,i,cut[h][1]/100,cut[j][0]/100)); i,j=k,h
    out=[[] for _ in lines]
    for k,i,s,e in seg[::-1]: out[P[k][0]].append([round(P[k][1],4),round(P[i-1][2],4),float(s),float(e)])
    return out,float(best[n,m-1]/n)
if __name__=='__main__':
    L=json.load(open(T+'lines.json'))
    for i in sys.argv[1:]: o,c=align(load(f'{T}{i}.mp3'),L[i]); json.dump({'lines':L[i],'phrases':o},open(f'{T}{i}.json','w'),ensure_ascii=False); print(i,f'{c:.2f}',flush=True)
