# text of the lessons for the ElevenLabs recordings: python src/lines.py -> src/takes/lines.json   {lesson: [title, opening question, steps..., question, answer]}
# almost without vowel marks (every character is paid); only the marks that decide how a word is read stay: doubled letters, verbs with u, a few words that have a twin
# symbols are written as they are spoken
import json,re,os
SRC=os.path.dirname(os.path.abspath(__file__))+'/'; V='\u064B-\u0650\u0652\u0670\u0640'; ALL='\u064B-\u0652\u0670\u0640'
L={'m':'إم','d':'دي','h':'آش','Z':'زِد','S':'إس','KB':'كا بي','A':'آ','B':'بي','C':'سي','F':'إف','I':'إي','L':'إل','X':'إكس','O':'أو','BC':'بي سي','Cm':'سي إم','Co':'سي أو','Ca':'سي آ','3/2':'ثلاثة على اثنين','5/2':'خمسة على اثنين','240':'مئتان وأربعون','4':'أربعة','200':'مئتي','300':'ثلاثمئة','400':'أربعمئة','500':'خمسمئة'}
TWIN={'قطر':'قُطر','ضعف':'ضِعف','جلبة':'جُلبة','جلبتين':'جُلبتين','جلبتان':'جُلبتان','سمك':'سُمك'}
def light(w):
    b=re.sub(f'[{ALL}]','',w); m=re.match(r'^([وف]?)([ينت])[\u0651]?\u064F',w)
    u=re.sub(f'[{V}]','',w); u=re.sub(r'^((?:[وفبك]?ا?ل|[وف]?لل)[\u0621-\u064A])\u0651',r'\1',u)
    if m: k=len(m.group(1))+1; u=u[:k]+'\u064F'+u[k:]
    for a,c in TWIN.items():
        if a in b: u=u.replace(a,c)
    if '\u0628\u064F\u0639\u0652\u062F' in w: u=re.sub('بعد','بُعد',u)
    return u
def spoken(s): return re.sub(r'(?<![A-Za-z0-9/])(?:[A-Za-z]{1,2}|\d+/\d+|\d+)(?![A-Za-z0-9/])',lambda m:L[m.group()],' '.join(map(light,s.split())))
if __name__=='__main__':
    out={}
    for x in json.load(open(SRC+'build/texts.json')):
        r=[spoken(s) for s in [x['say'],x['hook'],*x['steps'],x['q'],x['a']]]; out[x['id']]=[s if s[-1] in '.؟!' else s+'.' for s in r]; assert not re.search('[A-Za-z0-9]',' '.join(r)),r
    json.dump(out,open(SRC+'takes/lines.json','w'),ensure_ascii=False,indent=0)
    n=sum(len('\n'.join(l)) for i,l in out.items() if not os.path.exists(f'{SRC}takes/{i}.mp3')); print(len(out),'lessons,',n,'characters still to record')
