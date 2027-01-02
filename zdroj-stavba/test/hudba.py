# Složí hudbu stavby (vlastní melodie) a uloží ji jako hudba.mp3. Spustit: python3 test/hudba.py
import numpy as np, subprocess, sys
sr=44100; bpm=118; B=60/bpm; rng=np.random.default_rng(4)
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'H':11}
def f(n):
    o=int(n[-1]); k=n[:-1]; s=N[k[0]]+(1 if '#' in k else -1 if 'b' in k else 0); return 440*2**((s-9)/12+(o-4))
bars=32; L=int(bars*4*B*sr); out=np.zeros((L+sr*3,2))
def add(x,t,v,pan=0):
    i=int(round(t*B*sr)); out[i:i+len(x),0]+=x*v*(1-max(0,pan)*.7); out[i:i+len(x),1]+=x*v*(1+min(0,pan)*.7)
def env(n,a,d): t=np.arange(n)/sr; return np.minimum(1,t/a)*np.exp(-t/d)
def marimba(fr,l=.55): n=int(sr*l); t=np.arange(n)/sr; return (np.sin(2*np.pi*fr*t)+.28*np.sin(2*np.pi*fr*3.93*t)*np.exp(-t*26)+.1*np.sin(2*np.pi*fr*9.2*t)*np.exp(-t*60))*env(n,.003,.2)
def tuba(fr,l=.42): n=int(sr*l); t=np.arange(n)/sr; x=sum(np.sin(2*np.pi*fr*k*t)/k**1.5 for k in range(1,7)); e=np.minimum(1,t/.02)*np.minimum(1,(l-t)/.09); return x*e*.6
def akord(fr,l=.16): n=int(sr*l); t=np.arange(n)/sr; return sum(np.sin(2*np.pi*fr*k*t)/k**1.2 for k in (1,2,3,4))*env(n,.004,.07)*.5
def pisk(fr,l): n=int(sr*l); t=np.arange(n)/sr; ph=2*np.pi*np.cumsum(fr*(1+.006*np.sin(2*np.pi*5.6*t)*np.minimum(1,t*5)))/sr; nz=np.convolve(rng.normal(size=n),np.ones(6)/6,'same'); return (np.sin(ph)+.04*np.sin(2*ph)+.03*nz)*np.minimum(1,t/.03)*np.minimum(1,(l-t)/.06)
def kladivo(): n=int(sr*.35); t=np.arange(n)/sr; return sum(a*np.sin(2*np.pi*q*t)*np.exp(-t*d) for q,a,d in((1960,1,18),(3120,.6,26),(4870,.35,34)))+.5*rng.normal(size=n)*np.exp(-t*220)
def spalik(fr=900): n=int(sr*.07); t=np.arange(n)/sr; return np.sin(2*np.pi*fr*t)*np.exp(-t*80)
def pilka(): n=int(sr*.2); t=np.arange(n)/sr; x=rng.normal(size=n); x=np.diff(x,prepend=0); return x*np.sin(np.pi*t/.2)**2*(.6+.4*np.sign(np.sin(2*np.pi*70*t)))
def kopak(): n=int(sr*.2); t=np.arange(n)/sr; return np.sin(2*np.pi*(52*t+5*(1-np.exp(-t*28))))*np.exp(-t*15)
AK={'C':('C2','G2',['E4','G4','C5']),'F':('F2','C3',['F4','A4','C5']),'G':('G2','D3',['D4','G4','H4']),'Am':('A2','E3',['E4','A4','C5']),'Dm':('D2','A2',['D4','F4','A4']),'D':('D2','A2',['D4','F#4','A4']),'E':('E2','H2',['E4','G#4','H4'])}
A=['C','C','F','G','C','Am','G','C']; Bc=['Am','E','Am','F','C','G','D','G']
har=A+A+Bc+A
# melodie: (nota, délka v dobách), pomlka = None
m1=[('G4',.5),('C5',.5),('E5',.5),('C5',.5),('G5',1),('E5',1)]; m2=[('C5',.5),('E5',.5),('D5',.5),('C5',.5),('G4',1),(None,1)]
m3=[('A4',.5),('C5',.5),('F5',.5),('A5',.5),('G5',.5),('F5',.5),('E5',.5),('C5',.5)]; m4=[('D5',.5),('G5',.5),('H4',.5),('D5',.5),('G4',1),(None,1)]
m5=[('G4',.5),('C5',.5),('E5',.5),('G5',.5),('C6',1),('G5',1)]; m6=[('A5',.5),('G5',.5),('E5',.5),('C5',.5),('A4',1),('C5',1)]; m7=[('H4',.5),('D5',.5),('G5',.5),('F5',.5),('D5',.5),('H4',.5),('G4',.5),('H4',.5)]; m8=[('C5',1),('G4',.5),('E4',.5),('C5',1),(None,1)]
MA=[m1,m2,m3,m4,m5,m6,m7,m8]
MB=[[('A5',1.5),('H5',.5),('C6',1),('A5',1)],[('G#5',1.5),('A5',.5),('H5',2)],[('C6',1),('H5',.5),('A5',.5),('E5',2)],[('F5',1),('A5',1),('C6',2)],[('G5',1.5),('A5',.5),('G5',1),('E5',1)],[('D5',1),('E5',.5),('F5',.5),('G5',2)],[('F#5',1),('A5',1),('D6',1),('C6',1)],[('H5',2),('G5',1),(None,1)]]
for b in range(bars):
    t=b*4; lo,hi,ch=AK[har[b]]; add(tuba(f(lo)),t,.5); add(tuba(f(hi)),t+2,.44)
    for q in (1,3):
        for c in ch: add(akord(f(c)),t+q,.13,-.35)
    add(kopak(),t,.5); add(kopak(),t+2,.42); add(kladivo(),t+1,.09,.5); add(kladivo(),t+3,.09,.5)
    for q in range(8): add(spalik(900 if q%2 else 720),t+q*.5,.07 if q%2 else .045,.3)
    if b%4==3: [add(kladivo(),t+3+x,.085,.5) for x in(.5,.75)]
    if 8<=b<16 and b%2==1: add(pilka(),t+2.5,.1,-.6); add(pilka(),t+3.0,.08,-.6)
    x=0; mel=MB[b-16] if 16<=b<24 else MA[b%8]
    for n,d in mel:
        if n:
            if 16<=b<24: add(pisk(f(n),d*B*.94),t+x,.16,.1); add(marimba(f(n)/2),t+x,.13,-.2)
            else:
                add(marimba(f(n)),t+x,.34,.05)
                if b>=8: add(marimba(f(n)*2,.3),t+x,.1,.35)
                if b>=24: add(pisk(f(n)*1.0,d*B*.9),t+x,.07,-.2)
        x+=d
# doznění přetéct na začátek, aby smyčka navazovala
tail=out[L:]; out=out[:L]; out[:len(tail)]+=tail; out=np.tanh(out*1.1); out*=.82/np.abs(out).max(); print('délka',L/sr)
subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(sr),'-ac','2','-i','-','-b:a','112k','-map_metadata','-1',sys.argv[1]],input=(out*32767).astype('<i2').tobytes(),check=True)
