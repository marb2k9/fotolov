# Složí hudbu dolu (vlastní melodie, banjo a pochod vlaku) a uloží ji jako mp3. Spustit: python3 test/hudba.py assets/hudba.mp3
import numpy as np, subprocess, sys
sr=44100; bpm=138; B=60/bpm; rng=np.random.default_rng(9)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'H':11}
def f(n):
    o=int(n[-1]); k=n[:-1]; s=N[k[0]]+(1 if '#' in k else -1 if 'b' in k else 0); return 440*2**((s-9)/12+(o-4))
bars=32; L=int(bars*4*B*sr); out=np.zeros((L+sr*3,2))
def add(x,t,v,pan=0):
    i=int(round(t*B*sr)); out[i:i+len(x),0]+=x*v*(1-max(0,pan)*.7); out[i:i+len(x),1]+=x*v*(1+min(0,pan)*.7)
mem={}
def banjo(fr,l=.7,jas=.55):   # drnknutí struny (Karplus-Strong)
    k=(round(fr,2),l,jas)
    if k in mem: return mem[k]
    n=int(sr*l); P=int(round(sr/fr+.5)); q=fr*(P-.5)/sr; m=int(n*q)+4; b=rng.uniform(-1,1,P); b=b*jas+np.convolve(b,np.ones(3)/3,'same')*(1-jas); y=np.zeros(m)
    for i in range(m): x=b[i%P]; y[i]=x; b[i%P]=.994*.5*(x+b[(i+1)%P])
    y=np.interp(np.arange(n)*q,np.arange(m),y)   # doladění na přesnou výšku
    t=np.arange(n)/sr; y=y*np.exp(-t*3.4)*np.minimum(1,(l-t)/.05); y=y-np.convolve(y,np.ones(60)/60,'same')*.6; mem[k]=y/np.abs(y).max(); return mem[k]
def basa(fr,l=.4): n=int(sr*l); t=np.arange(n)/sr; return sum(np.sin(2*np.pi*fr*k*t)/k**1.7 for k in range(1,6))*np.minimum(1,t/.008)*np.exp(-t*5)*np.minimum(1,(l-t)/.05)
def metla(l=.09): n=int(sr*l); t=np.arange(n)/sr; return np.diff(rng.normal(size=n),prepend=0)*np.exp(-t*42)*.5
def kopak(): n=int(sr*.2); t=np.arange(n)/sr; return np.sin(2*np.pi*(50*t+5*(1-np.exp(-t*30))))*np.exp(-t*16)
def kovadlina(): n=int(sr*.3); t=np.arange(n)/sr; return sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*d) for q,a,d in((1480,1,16),(2710,.6,24),(4210,.35,32)))
def harmonika(fr,l): n=int(sr*l); t=np.arange(n)/sr; v=1+.05*np.sin(2*np.pi*5.2*t); return sum(np.sin(2*np.pi*fr*k*t+.3*k)/k**1.15 for k in range(1,9))*v*np.minimum(1,t/.05)*np.minimum(1,(l-t)/.07)*.5
def houkacka(l=1.1): n=int(sr*l); t=np.arange(n)/sr; return sum(np.sin(2*np.pi*q*t*(1-.01*np.exp(-t*9))) for q in(466,554,698))*np.minimum(1,t/.08)*np.minimum(1,(l-t)/.3)*.3+rng.normal(size=n)*.02*np.minimum(1,(l-t)/.3)
AK={'Am':('A2','E2',['A3','C4','E4','A4']),'G':('G2','D3',['G3','H3','D4','G4']),'F':('F2','C3',['A3','C4','F4','A4']),'E':('E2','H2',['G#3','H3','E4','G#4']),'C':('C3','G2',['G3','C4','E4','G4']),'Dm':('D3','A2',['A3','D4','F4','A4'])}
Ah=['Am','Am','G','Am','F','C','E','Am']; Bh=['C','G','Am','F','C','G','E','Am']; har=Ah+Ah+Bh+Ah
M=[[('A4',.5),('C5',.5),('E5',.5),('A5',.5),('G5',.5),('E5',.5),('C5',1)],[('D5',.5),('E5',.5),('D5',.5),('C5',.5),('A4',2)],[('G4',.5),('H4',.5),('D5',.5),('G5',.5),('F5',.5),('D5',.5),('H4',1)],[('C5',.5),('H4',.5),('A4',.5),('G4',.5),('A4',2)],[('F5',.5),('F5',.5),('A5',.5),('F5',.5),('C5',1),('A4',1)],[('E5',.5),('E5',.5),('G5',.5),('E5',.5),('C5',1),('G4',1)],[('G#4',.5),('H4',.5),('E5',.5),('D5',.5),('C5',.5),('H4',.5),('G#4',1)],[('A4',1),('E5',.5),('C5',.5),('A4',1),(None,1)]]
MB=[[('G5',1.5),('E5',.5),('C5',1),('E5',1)],[('D5',1.5),('H4',.5),('G4',2)],[('C5',1),('E5',1),('A5',1.5),('G5',.5)],[('F5',2),('A4',1),('C5',1)],[('E5',1),('G5',1),('C6',1.5),('H5',.5)],[('H5',1),('G5',.5),('D5',.5),('G5',2)],[('G#5',1),('E5',1),('H4',1),('D5',1)],[('C5',1),('H4',1),('A4',1),(None,1)]]
ROLL=[0,2,1,3,0,2,1,3]
for b in range(bars):
    t=b*4; lo,hi,ch=AK[har[b]]
    for q in range(4): add(basa(f(lo if q%2==0 else hi)),t+q,.5 if q%2==0 else .4); add(metla(),t+q+.5,.34,.2); add(metla(.05),t+q+.25,.1,-.3); add(metla(.05),t+q+.75,.12,-.3)
    add(kopak(),t,.5); add(kopak(),t+2,.45)
    if b>=4:
        for i,r in enumerate(ROLL): add(banjo(f(ch[r]),.45,.35),t+i*.5,.13,-.45)
    add(kovadlina(),t+1,.05,.5); add(kovadlina(),t+3,.05,.5)
    if b in(15,31): add(houkacka(),t+2,.16,.3)
    x=0
    for n,d in (MB[b-16] if 16<=b<24 else M[b%8]):
        if n:
            if 16<=b<24: add(harmonika(f(n),d*B*.95),t+x,.13,.15); add(banjo(f(n),.6),t+x,.2,-.1)
            else:
                add(banjo(f(n),.7),t+x,.42,.1)
                if b>=24: add(harmonika(f(n)/2,d*B*.9),t+x,.08,.3)
                if 8<=b<16 and d==.5: add(banjo(f(n)*2,.3),t+x+.25,.09,.4)
        x+=d
tail=out[L:]; out=out[:L]; out[:len(tail)]+=tail; out=np.tanh(out*1.15); out*=.82/np.abs(out).max(); print('délka',L/sr)
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','2','-i','-','-b:a','112k','-map_metadata','-1',sys.argv[1]],input=(out*32767).astype('<i2').tobytes(),check=True)
