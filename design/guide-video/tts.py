# Narration with Ava (multilingual). "tts" is what the voice reads when it differs from the subtitle. Finished lines are kept.
import asyncio, json, edge_tts, os, hashlib, sys
VOICE="en-US-AvaMultilingualNeural"; RATE=os.environ.get("RATE","-6%"); OUT=sys.argv[2] if len(sys.argv)>2 else "ref"
S=json.load(open(sys.argv[1] if len(sys.argv)>1 else "script.json",encoding="utf-8")); sem=asyncio.Semaphore(5); os.makedirs(OUT,exist_ok=True)
async def one(l):
    t=l.get("tts",l["say"]).replace("״",""); key=hashlib.md5((t+RATE+VOICE).encode()).hexdigest(); p=f"{OUT}/{l['id']}.json"
    if os.path.exists(p) and json.load(open(p,encoding="utf-8")).get("key")==key: return "kept"
    async with sem:
        for _ in range(4):
            try:
                a=b""; W=[]
                async def go():
                    nonlocal a
                    async for c in edge_tts.Communicate(t,VOICE,rate=RATE,boundary="WordBoundary").stream():
                        if c["type"]=="audio": a+=c["data"]
                        elif c["type"]=="WordBoundary": W.append({"t":c["offset"]/1e7,"d":c["duration"]/1e7,"w":c["text"]})
                await asyncio.wait_for(go(),11)
                if a and W: open(f"{OUT}/{l['id']}.mp3","wb").write(a); json.dump({"key":key,"words":W},open(p,"w",encoding="utf-8"),ensure_ascii=False); return "made"
            except Exception: pass
        return "FAILED "+l["id"]
async def main():
    L=[l for s in S for l in s["lines"]]; r=await asyncio.gather(*[one(l) for l in L]); print({k:r.count(k) for k in set(r)})
asyncio.run(main())
