# Word times for a recording without them: the same words spoken by the reference voice (whose word times are known) are matched to it by sound.
import json, subprocess, sys, glob, os, numpy as np
from scipy.fft import dct
FF="C:/Program Files/DownloadHelper CoApp/ffmpeg.exe"; H=.01
def load(p): return np.frombuffer(subprocess.run([FF,"-loglevel","error","-i",p,"-f","f32le","-ac","1","-ar","16000","-"],capture_output=True,check=True).stdout,"<f4").astype(float)
mel=lambda f:2595*np.log10(1+f/700); inv=lambda m:700*(10**(m/2595)-1); E=np.floor(inv(np.linspace(mel(80),mel(7600),30))/8000*256).astype(int)
def feat(x):
    n,h=400,160; x=np.pad(x,(0,n)); F=np.abs(np.fft.rfft(np.stack([x[i:i+n] for i in range(0,len(x)-n,h)])*np.hanning(n),512))**2
    M=np.log(np.stack([F[:,a:max(a+1,c)].sum(1) for a,c in zip(E[:-2],E[2:])],1)+1e-7); C=dct(M,axis=1,norm="ortho")[:,:13]; e=C[:,0]; v=e>np.percentile(e,95)-9
    C=(C-C[v].mean(0))/(C[v].std(0)+1e-6); C[:,0]*=1.6; d=np.gradient(C,axis=0); return np.hstack([C,d*1.5])
def path(a,b):
    D=np.linalg.norm(a[:,None]-b[None],axis=2); n,m=D.shape; C=np.full((n+1,m+1),np.inf); C[0,0]=0; B=np.zeros((n,m),int)
    for i in range(n):
        for j in range(m):
            o=(C[i,j],C[i,j+1]+.6,C[i+1,j]+.6); k=int(np.argmin(o)); C[i+1,j+1]=D[i,j]+o[k]; B[i,j]=k
    i,j=n-1,m-1; P=[]
    while i>=0 and j>=0: P.append((i,j)); k=B[i,j]; i,j=(i-1,j-1) if k==0 else (i-1,j) if k==1 else (i,j-1)
    return np.array(P[::-1]),C[n,m]/(n+m)
S=json.load(open("script.json",encoding="utf-8")); os.makedirs("vo",exist_ok=True); worst=[]
for s in S:
    for l in s["lines"]:
        i=l["id"]; W=json.load(open(f"ref/{i}.json",encoding="utf-8"))["words"]; P,c=path(feat(load(f"ref/{i}.mp3")),feat(load(f"vo/{i}.wav"))); at=lambda t:float(np.interp(t/H,P[:,0],P[:,1])*H)
        out=[{"t":round(at(w["t"]),3),"d":round(max(.08,at(w["t"]+w["d"])-at(w["t"])),3),"w":w["w"]} for w in W]; json.dump({"words":out},open(f"vo/{i}.json","w",encoding="utf-8"),ensure_ascii=False); worst.append((round(c,2),i))
print("match cost, worst first:",sorted(worst,reverse=True)[:8])
