# Připraví hudbu z nahrávky: assets/hudba.mp3 (celá skladba do smyčky) a assets/utek.mp3 (úsek, jehož doby sedí přesně na doby pumpování).
# Spustit: python3 test/pisen.py cesta/k/nahravce    (potřebuje ffmpeg, librosa, scipy)
import sys, subprocess, re, tempfile, os, numpy as np, librosa
from scipy.interpolate import UnivariateSpline
import scipy.io.wavfile as wav
zdroj=sys.argv[1]; D=tempfile.mkdtemp(); SR=44100; DB=4.2; OD=0.32
def ff(*a): subprocess.run(['ffmpeg','-v','error','-y',*a],check=True)
ff('-i',zdroj,'-map','0:a','-ac','2','-ar',str(SR),D+'/a.wav'); _,A=wav.read(D+'/a.wav'); A=A.astype(np.float32)/32768; G=10**(DB/20)
def uloz(x,kam,kb,ch): wav.write(D+'/x.wav',SR,(np.clip(x,-1,1)*32767).astype(np.int16)); ff('-i',D+'/x.wav','-ac',str(ch),'-b:a',kb,'-map_metadata','-1','-id3v2_version','0','-write_xing','1',kam)
# celá skladba: bez ticha na začátku, na konci krátké ztlumení, hlasitost jako měla původní hudba
x=A[int(OD*SR):int(142.05*SR)].copy()*G; n=int(1.1*SR); x[-n:]*=np.linspace(1,0,n)[:,None]**1.3; print('špička celé skladby',np.abs(x).max().round(2)); uloz(x,'assets/hudba.mp3','144k',2)
# mřížka dob podle basy
sr=22050; H=128; y=librosa.resample(A.mean(1),orig_sr=SR,target_sr=sr); S=np.log1p(30*np.abs(librosa.stft(y,n_fft=1024,hop_length=H))).astype(np.float32); f=librosa.fft_frequencies(sr=sr,n_fft=1024)
def on(lo,hi): L=S[(f>=lo)&(f<hi)]; return np.concatenate([np.zeros(2),np.maximum(0,L[:,2:]-L[:,:-2]).mean(0)])
bas=on(40,180)
def vrchol(e,c,w): i=max(0,int((c-w)*sr/H)); j=int((c+w)*sr/H)+1; return (i+int(np.argmax(e[i:j])))*H/sr
_,b=librosa.beat.beat_track(onset_envelope=bas,sr=sr,hop_length=H,start_bpm=97,tightness=300,units='time'); q=np.array([vrchol(bas,c,.07) for c in b]); n=np.arange(len(q)); sp=UnivariateSpline(n,q,s=len(q)*.018**2); doby=sp(n)
# doby pumpování se vezmou rovnou z pravidel hry
js=open('src/rules/utek.js').read(); M={k:int(v) for k,v in re.findall(r'(prvni|od|do|za): (\d+)',re.search(r'TEMPO = \{([^}]*)\}',js).group(1))}
U=[]; t=M['prvni']
for i in range(140): U.append(int(t+.5)); t+=M['od']+(M['do']-M['od'])*min(1,i/M['za'])
U=np.array(U)/1000; K=24; DEL=77.0  # první doba útěku = 24. doba skladby, začátek hlavní části
T=np.concatenate([[0],U]); B=np.concatenate([[K-U[0]/(M['od']/1000)],K+np.arange(140)]); cas=np.arange(int(DEL*SR))/SR; kde=sp(np.interp(cas,T,B))
rych=np.diff(kde)*SR; print('rychlost přehrávání od',rych.min().round(3),'do',rych.max().round(3)); m=A.mean(1); ix=kde*SR; i0=ix.astype(int); fr=(ix-i0).astype(np.float32)
def s(k): return m[np.clip(i0+k,0,len(m)-1)]
a0,a1,a2,a3=s(-1),s(0),s(1),s(2); u=a1+.5*fr*(a2-a0+fr*(2*a0-5*a1+4*a2-a3+fr*(3*(a1-a2)+a3-a0))) # kubická interpolace
u*=G*1.05; z=int(.5*SR); u[:z]*=np.linspace(0,1,z); u[-SR:]*=np.linspace(1,0,SR); print('špička úseku',np.abs(u).max().round(2)); uloz(u,'assets/utek.mp3','96k',1); np.save(os.environ.get('UDERY','/dev/null'),U) if os.environ.get('UDERY') else None
# kontrola: nástupy basy ve výsledku proti dobám pumpování
y=librosa.resample(u.astype(np.float32),orig_sr=SR,target_sr=sr); S=np.log1p(30*np.abs(librosa.stft(y,n_fft=1024,hop_length=H))).astype(np.float32); e=on(40,200); V=U[U<DEL-2]
L=np.arange(-300,301,10); sk=[np.mean([e[int((t+d/1000)*sr/H)] for t in V if (t+d/1000)>0]) for d in L]; print('basa je nejsilnější',L[int(np.argmax(sk))],'ms od doby; poměr k polovině doby',round(max(sk)/np.median(sk),2)); od=[(vrchol(e,t,.12)-t)*1000 for t in V]; print('odchylky jednotlivých dob ms: střed',np.median(od).round(1),'90 % do',np.percentile(np.abs(od),90).round(1))
