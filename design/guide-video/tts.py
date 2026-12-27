# One mp3 + word timings per narration line; finished lines are kept, so a rerun only makes what is missing or changed.
import asyncio, json, edge_tts, os, hashlib
VOICE="he-IL-HilaNeural"; RATE=os.environ.get("RATE","-3%")
S=json.load(open("script.json",encoding="utf-8")); sem=asyncio.Semaphore(3)
async def take(l):
    words=[]; audio=b""
    async for c in edge_tts.Communicate(l["say"],VOICE,rate=RATE,boundary="WordBoundary").stream():
        if c["type"]=="audio": audio+=c["data"]
        elif c["type"]=="WordBoundary": words.append({"t":c["offset"]/1e7,"d":c["duration"]/1e7,"w":c["text"]})
    return audio, words
async def one(l):
    key=hashlib.md5((l["say"]+RATE+VOICE).encode()).hexdigest(); p=f"tts/{l['id']}.json"
    if os.path.exists(p) and json.load(open(p,encoding="utf-8")).get("key")==key: return "kept"
    async with sem:
        for _ in range(6):
            try:
                audio,words=await asyncio.wait_for(take(l),15)
                if audio and words:
                    open(f"tts/{l['id']}.mp3","wb").write(audio); json.dump({"key":key,"words":words},open(p,"w",encoding="utf-8"),ensure_ascii=False); return "made"
            except Exception as e: last=repr(e)
        return "FAILED "+l["id"]
async def main():
    L=[l for s in S for l in s["lines"]]; r=await asyncio.gather(*[one(l) for l in L])
    print({k:r.count(k) for k in set(r)})
    T=[json.load(open(f"tts/{l['id']}.json",encoding="utf-8"))["words"] for l in L if os.path.exists(f"tts/{l['id']}.json")]
    print(len(T),"lines, speech", round(sum(w[-1]["t"]+w[-1]["d"] for w in T),1),"s")
asyncio.run(main())
