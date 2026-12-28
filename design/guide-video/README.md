# The owner's guide video

Everything needed to make `public/guide/guide.mp4` again after the interface or the text changes. Work in a scratch copy of this folder, not here: recordings are large.

1. In the scratch copy create `fonts/` (from `public/fonts/*.woff2`), `mock/hero-signature-*.webp` (from `public/brand`), `mock/g/` (the pictures named in `mock/gallery.html`, from `public/brand` and `public/demo`), and `cap/`.
2. `python -m venv venv`, then `pip install edge-tts numpy scipy`.
3. Edit `script.json`. `python tts.py` makes only the lines that changed, into `ref/` (the service is slow at times; run it again). `python vo.py` turns them into the track, `vo/`. `node timeline.mjs` writes the timing.
4. Build the site with `NEXT_PUBLIC_BASE_PATH=/Koralevents` and put the standalone copy (with `.next/static` and `public`, without `.env.local`) in `app/`. The management app changes its colours by the hour, so `node serve.mjs` runs six copies, one per hour of the day, on ports 3311 to 3316, each with its clock moved by `clock.cjs`. The film uses the morning copy for everything and the evening copy only at the door: the owner asked to show only what is needed, and not to mention the colours. They share the database `data/video-demo.sqlite`, filled by `seed-video.ts.txt` (run it from the project as a `.ts` file). Put the admin password of that copy in `pw.txt`. `rig.mjs` sends every request to the local copy and blocks everything else, so the live site is never touched.
5. Record in this order: `sceneA.mjs login` with `sceneA.mjs dash`, then `sceneA.mjs create`, then `sceneA.mjs share,approve`, then `sceneB.mjs list` with `sceneB.mjs outro`, then `sceneB.mjs change` with `sceneA.mjs door`, then `sceneB.mjs after`. The opening is only the title picture (`heroes.json`). Start every round from a fresh, newly seeded database (delete `video-demo.sqlite`, `cookie.txt` and `story.json`): copies of events left from an earlier round get recorded instead of the real one.
6. `node render.mjs preview 10,50,120` for stills, `python mix.py` for the sound, `node render.mjs full film-silent.mp4 8` for the picture. Then two encodes with ffmpeg from `film-silent.mp4` and `mix.wav`: 1080x1920, `-crf 23`, AAC 160k for the video library, and 900x1600, `-crf 30`, AAC 112k, `+faststart` for `public/guide/guide.mp4`.
   The phone must stand still for the whole film: no zooms, and nothing that sticks out of the page (lights floating over the edge once widened it, and the whole picture slid sideways and jumped back). `node edge.mjs` measures it: the phone's edge has to stay on one number.
7. Copy the chapter start times from `timeline.json` to `lib/guide.ts`.

All names, phones and events in the recording are fictional.

## Codex as the narrator (tried again 28.12.2026)

Sound, the audio tool in Codex, has 227 ready voices. None of them is Israeli and all the samples are in English. The best one (a young Iranian American woman) sounds warm, but only 6 of 35 lines were said correctly, even with vowel points on the hard words, and Sound blocked two sections (six lines). Its own guide says that Hebrew needs a voice made for it, which is saved in the private voice library of the account and has no delete action in the tool. That needs the owner of the account to agree first.

## The Hebrew voice: what works

The owner is a woman and everything said to her is feminine. The first version said "lekha" and "shelkha". What fixed it:

- The voice is `en-US-AvaMultilingualNeural`. In a blind test it sounded the most Israeli (9 of 10). `he-IL-HilaNeural` got 6.
- Plain spelling, no vowel points. Full vowel points made every voice worse.
- Spoken future forms for instructions (תלחצי, תבחרי, תשלחי). They cannot be read as masculine.
- Avoid words that are written the same for both genders or read two ways: לך, שלך, אותך, את, רוצה, שם, רואה, מחכה. Where לך is a must, the line has a `tts` field with "לאכ", which is heard as "lakh". The subtitle still shows `say`.
- After every change of words let Codex listen to the lines (`codex exec`, files in its folder, "judge by ear only") and reword what it hears wrong. Its own Sound generator needs a saved reference voice for Hebrew and blocked some of the takes.
