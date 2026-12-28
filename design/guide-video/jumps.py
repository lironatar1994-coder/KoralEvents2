# Sideways movement and single-frame changes inside the phone, measured on the finished film. python jumps.py film.mp4
import subprocess, sys, json, numpy as np
FF="C:/Program Files/DownloadHelper CoApp/ffmpeg.exe"; W,H=203,375
# the phone's screen only: 812x1499 at 134,254 in the 1080x1920 film
p=subprocess.Popen([FF,"-loglevel","error","-i",sys.argv[1],"-vf",f"crop=812:1499:134:254,scale={W}:{H},format=gray","-f","rawvideo","-"],stdout=subprocess.PIPE)
prev=None; n=0; cuts=[]; side=0; sidet=[]
D=[]
while True:
    r=p.stdout.read(W*H)
    if len(r)<W*H: break
    f=np.frombuffer(r,np.uint8).reshape(H,W).astype(float)
    if prev is not None:
        D.append(np.abs(f-prev).mean())
    prev=f; n+=1
D=np.array(D); near=lambda i: max(D[max(0,i-2):i].max(initial=0),D[i+1:i+3].max(initial=0))
print(sys.argv[1],"frames",n,"jumps (a single frame that changes at least twice as much as those around it):",[(round((i+1)/30,2),round(D[i])) for i in range(len(D)) if D[i]>12 and D[i]>2*near(i)])
