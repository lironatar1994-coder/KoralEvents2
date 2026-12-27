# The owner's guide video

Everything needed to make `public/guide/guide.mp4` again after the interface or the text changes. Work in a scratch copy of this folder, not here: recordings are large.

1. In the scratch copy create `fonts/` (from `public/fonts/*.woff2`), `mock/hero-signature-*.webp` (from `public/brand`), `mock/g/` (the pictures named in `mock/gallery.html`, from `public/brand` and `public/demo`), and `cap/`.
2. `python -m venv venv`, then `pip install edge-tts numpy scipy`.
3. Edit `script.json`. `python tts.py` makes only the lines that changed, into `ref/` (the service is slow at times; run it again). `node timeline.mjs` writes the timing.
4. Build the site with `NEXT_PUBLIC_BASE_PATH=/Koralevents` and run the standalone copy on `127.0.0.1:3300` with `APP_ORIGIN=https://lawebs.co.il` and its own database `video-demo.sqlite`, filled by `seed-video.ts.txt` (run it from the project as a `.ts` file). Put the admin password of that copy in `pw.txt`. `rig.mjs` sends every request to the local copy and blocks everything else, so the live site is never touched.
5. Record in this order: `sceneA.mjs login,dash`, `sceneA.mjs create`, `sceneA.mjs share,approve`, then `sceneB.mjs intro`, `list`, `change`, `after`, `outro`, and `sceneA.mjs door` last. `reset.mjs` prepares another round.
6. `node render.mjs preview 10,50,120` for stills, `python mix.py` for the sound, `node render.mjs full film-silent.mp4 8` for the picture, then join them with ffmpeg.
7. Copy the chapter start times from `timeline.json` to `lib/guide.ts`.

All names, phones and events in the recording are fictional.

## The Hebrew voice: what works

The owner is a woman and everything said to her is feminine. The first version said "lekha" and "shelkha". What fixed it:

- The voice is `en-US-AvaMultilingualNeural`. In a blind test it sounded the most Israeli (9 of 10). `he-IL-HilaNeural` got 6.
- Plain spelling, no vowel points. Full vowel points made every voice worse.
- Spoken future forms for instructions (תלחצי, תבחרי, תשלחי). They cannot be read as masculine.
- Avoid words that are written the same for both genders or read two ways: לך, שלך, אותך, את, רוצה, שם, רואה, מחכה. Where לך is a must, the line has a `tts` field with "לאכ", which is heard as "lakh". The subtitle still shows `say`.
- After every change of words let Codex listen to the lines (`codex exec`, files in its folder, "judge by ear only") and reword what it hears wrong. Its own Sound generator needs a saved reference voice for Hebrew and blocked some of the takes.
