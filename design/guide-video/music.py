# Soft bed for the guide: warm pads, a slow plucked figure and a light brush. Synthesized here, nothing to license.
# python music.py <seconds> <out.wav>
import sys, wave, numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
DUR=float(sys.argv[1]); OUT=sys.argv[2]; SR=48000; N=int(DUR*SR); rng=np.random.default_rng(7)
BPM=76; B=60/BPM; BAR=4*B
lp=lambda x,f,o=2: sosfilt(butter(o,f,'low',fs=SR,output='sos'),x)
hp=lambda x,f,o=2: sosfilt(butter(o,f,'high',fs=SR,output='sos'),x)
f=lambda m:440*2**((m-69)/12)
CH=[[50,57,62,66,69],[47,54,62,66,69],[43,50,59,62,69],[45,52,59,64,69]]   # D  Bm  G(add9)  A(sus)
mix=np.zeros((N+SR*4,2)); wet=np.zeros((N+SR*4,2))
def put(buf,x,t,g=1,pan=0):
    i=int(t*SR); j=min(len(buf),i+len(x))
    if i>=len(buf): return
    l,r=np.cos((pan+1)*np.pi/4),np.sin((pan+1)*np.pi/4); buf[i:j,0]+=x[:j-i]*g*l; buf[i:j,1]+=x[:j-i]*g*r
def pad(m,d):
    n=int(d*SR); t=np.arange(n)/SR; x=sum(np.sin(2*np.pi*f(m)*(1+dt)*t+p)*a for dt,p,a in((0,0,1),(.0016,1,.7),(-.0017,2,.7)))+.18*np.sin(4*np.pi*f(m)*t)
    e=np.minimum(1,t/1.4)*np.clip((d-t)/1.8,0,1); return x*e
def pluck(m,v=1):
    n=int(2.4*SR); t=np.arange(n)/SR; h=f(m)
    x=np.sin(2*np.pi*h*t)*np.exp(-t*2.3)+.35*np.sin(4*np.pi*h*t)*np.exp(-t*4.5)+.12*np.sin(6*np.pi*h*t)*np.exp(-t*8); return x*np.minimum(1,t/.006)*v
def brush(v):
    n=int(.16*SR); t=np.arange(n)/SR; return hp(rng.standard_normal(n),5200)*np.minimum(1,t/.03)*np.exp(-t*26)*v
bars=int(np.ceil(DUR/BAR)); PAT=[0,2,3,4,3,2,1,2]
for b in range(bars):
    c=CH[b%4]; t0=b*BAR
    for k,m in enumerate(c): p=pad(m,BAR+1.6); put(mix,p,t0,.035 if k else .05,(-.5,.4,-.2,.5,0)[k]); put(wet,p,t0,.02,0)
    if b>=1:
        for s,ix in enumerate(PAT):
            if (b+s)%7==5: continue
            m=c[ix]+12; v=.085*(1 if s%4==0 else .7)*rng.uniform(.85,1.1); x=pluck(m,v); tt=t0+s*B/2+rng.uniform(0,.012); put(mix,x,tt,1,.35*np.sin(s)); put(wet,x,tt,.6,-.3*np.sin(s))
    if b>=3:
        for s in(1,3): put(mix,brush(.05),t0+s*B,1,.2)
ir=rng.standard_normal((int(2.2*SR),2))*np.exp(-np.arange(int(2.2*SR))/SR*2.6)[:,None]; ir=np.stack([lp(ir[:,0],3800),lp(ir[:,1],3800)],1)
rev=np.stack([fftconvolve(wet[:,i],ir[:,i])[:len(mix)] for i in(0,1)],1); mix+=rev/np.abs(rev).max()*.16
mix=np.stack([hp(lp(mix[:,i],9000),45) for i in(0,1)],1)[:N]
t=np.arange(N)/SR; mix*=(np.minimum(1,t/1.5)*np.clip((DUR-t)/3,0,1))[:,None]; mix/=np.abs(mix).max()/.7
w=wave.open(OUT,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix*32767).astype('<i2').tobytes()); w.close(); print('music',DUR)
