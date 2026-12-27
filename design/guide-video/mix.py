# narration + soft taps + ducked music -> mix.wav
import json, subprocess, sys, wave, numpy as np
from scipy.ndimage import uniform_filter1d
FF="C:/Program Files/DownloadHelper CoApp/ffmpeg.exe"; SR=48000
TL=json.load(open("timeline.json",encoding="utf-8")); N=int(TL["end"]*SR)
WARM="highpass=f=75,equalizer=f=190:t=q:w=1:g=1.5,equalizer=f=3300:t=q:w=1.3:g=1.8,acompressor=threshold=-21dB:ratio=2.2:attack=8:release=130"
def load(p):
    r=subprocess.run([FF,"-loglevel","error","-i",p,"-af",WARM,"-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout; return np.frombuffer(r,dtype="<f4").astype(float)
vo=np.zeros(N)
for l in TL["lines"]:
    x=load(f"ref/{l['id']}.mp3"); x=x*(.13/np.sqrt(np.mean(x[np.abs(x)>.01]**2))); i=int(l["t"]*SR); j=min(N,i+len(x)); vo[i:j]+=x[:j-i]
vo*=.13/np.sqrt(np.mean(vo[np.abs(vo)>.01]**2))
fx=np.zeros(N)
import glob
for f in glob.glob("cap/*/track.json"):
    for t in json.load(open(f))["taps"]:
        n=int(.07*SR); k=np.arange(n)/SR; x=(np.sin(2*np.pi*(900-2600*k)*k)*np.exp(-k*70)*.10+np.sin(2*np.pi*190*k)*np.exp(-k*60)*.07); i=int(t["t"]*SR); fx[i:i+n]+=x[:max(0,min(n,N-i))]
n=int(1.1*SR); k=np.arange(n)/SR
for c in TL["cards"]:
    x=sum(np.sin(2*np.pi*h*k)*np.exp(-k*a)*g for h,a,g in((1174.7,4,.05),(1760,5,.03),(2349.3,7,.015)))*np.minimum(1,k/.004); i=int((c["t"]+.12)*SR); fx[i:i+n]+=x[:max(0,min(n,N-i))]
subprocess.run([sys.executable,"music.py",str(TL["end"]),"music.wav"],check=True)
w=wave.open("music.wav"); mu=np.frombuffer(w.readframes(w.getnframes()),"<i2").reshape(-1,2)[:N]/32768; mu=np.vstack([mu,np.zeros((N-len(mu),2))])
env=uniform_filter1d((uniform_filter1d(np.abs(vo),int(.05*SR))>.008).astype(float),int(.5*SR)); g=.30-.19*env
m=(mu*g[:,None])+vo[:,None]+fx[:,None]; m=np.tanh(m*1.05)
o=wave.open("mix-raw.wav","wb"); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((np.clip(m,-1,1)*32767).astype("<i2").tobytes()); o.close()
subprocess.run([FF,"-y","-loglevel","error","-i","mix-raw.wav","-af","loudnorm=I=-16:TP=-1.5:LRA=9","-ar",str(SR),"mix.wav"],check=True); print("mix.wav",TL["end"])
