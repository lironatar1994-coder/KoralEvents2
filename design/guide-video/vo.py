# The track the film uses is vo/<id>.wav with its word times in vo/<id>.json. This makes it from ref/ (tts.py).
# For recordings from somewhere else: put them in vo/<id>.wav and run align.py, which takes the word times from ref/.
import json, os, shutil, subprocess
FF="C:/Program Files/DownloadHelper CoApp/ffmpeg.exe"; os.makedirs("vo",exist_ok=True)
for s in json.load(open("script.json",encoding="utf-8")):
    for l in s["lines"]:
        i=l["id"]; subprocess.run([FF,"-y","-loglevel","error","-i",f"ref/{i}.mp3","-ac","1","-ar","48000",f"vo/{i}.wav"],check=True); shutil.copy(f"ref/{i}.json",f"vo/{i}.json")
