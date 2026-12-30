"""Tạo giọng đọc (audio/*.mp3) và hình (img/*.webp) còn thiếu, theo js/data.js.

Cần:  pip install edge-tts playwright pillow   (dùng Microsoft Edge có sẵn trên máy)
Chạy: python tools/make_assets.py
Muốn tạo lại một file: xóa file đó rồi chạy lại.
"""
import asyncio, io, json, re, urllib.request
from pathlib import Path

import edge_tts
from PIL import Image
from playwright.async_api import async_playwright

ROOT = Path(__file__).resolve().parent.parent
VOICE = "en-US-JennyNeural"   # giọng nữ Mỹ
CHEER = "en-US-AnaNeural"     # giọng bé gái Mỹ, dùng cho lời khen
UI = ("world-map open-book sparkles coin fire speaker-high-volume turtle locked red-heart star crown bullseye "
      "artist-palette crayon rainbow input-numbers abacus game-die trophy wrapped-gift gear t-rex hatching-chick "
      "counterclockwise-arrows-button balloon puzzle-piece input-latin-letters glowing-star palm-tree spiral-shell "
      "video-game musical-notes muted-speaker desert-island fork-and-knife-with-plate "
      "racing-car chequered-flag magnifying-glass-tilted-left basket").split()

src = (ROOT / "js/data.js").read_text(encoding="utf-8")
rows = [l.strip().strip("`,;").split("|") for l in src.splitlines()
        if l.count("|") == 6 and not l.startswith("//")]
abc = [l.split("`")[-2 if l.endswith("`") else -1].split("|") for l in
       re.search(r"const ABC = (`.*?`)", src, re.S).group(1).strip("`").splitlines()]
hats = re.findall(r"\['([a-z-]+)',\d+\]", src)
praise = json.loads(re.search(r"const PRAISE = (\[.*?\]);", src).group(1).replace("'", '"'))

clips = {}
for en, *_r in rows:
    clips[f"w_{en}"] = (en.capitalize() + ".", VOICE, "-8%")
    clips[f"s_{en}"] = (_r[3], VOICE, "-12%")
for l, en, *_r in abc:
    clips[f"l_{l}"] = (l.upper() + ".", VOICE, "-8%")
    clips.setdefault(f"w_{en}", (en.capitalize() + ".", VOICE, "-8%"))
for w, art in re.findall(r"(\w+):'(an?|some)'", re.search(r"const WANT = \{(.*?)\}", src, re.S).group(1)):
    clips[f"f_{w}"] = (f"Can I have {art} {w}, please?", CHEER, "-10%")
clips |= {"d_yum": ("Yummy! Thank you!", CHEER, "+0%"), "d_no": ("No, thank you.", CHEER, "+0%"), "d_full": ("I'm full! Thank you!", CHEER, "+0%")}
for i, p in enumerate(praise):
    clips[f"p_{i}"] = (p, CHEER, "+0%")

pics = {r[3] for r in rows if re.fullmatch(r"[a-z-]+", r[3])} | {r[2] for r in abc} | set(hats) | set(UI)
pics |= set(re.findall(r"'([a-z-]+)'", " ".join(re.findall(r"\[('[a-z-]+'(?:,'[a-z-]+'){2})\]", src))))


async def speak(sem, name, text, voice, rate):
    out = ROOT / "audio" / f"{name}.mp3"
    if out.exists():
        return
    async with sem:
        for n in range(4):
            try:
                await edge_tts.Communicate(text, voice, rate=rate).save(str(out))
                return
            except Exception as e:
                out.unlink(missing_ok=True)
                if n == 3:
                    print("LỖI audio", name, e)
                await asyncio.sleep(2 * (n + 1))


async def draw():
    todo = sorted(p for p in pics if not (ROOT / "img" / f"{p}.webp").exists())
    if not todo:
        return
    icons, aliases = {}, {}
    # Microsoft Fluent Emoji (giấy phép MIT), qua kho Iconify
    for i in range(0, len(todo), 40):
        req = urllib.request.Request("https://api.iconify.design/fluent-emoji.json?icons=" + ",".join(todo[i:i+40]),
                                     headers={"User-Agent": "Mozilla/5.0"})
        d = json.load(urllib.request.urlopen(req, timeout=60))
        icons.update(d["icons"]); aliases.update(d.get("aliases", {}))
        if d.get("not_found"):
            print("KHÔNG CÓ HÌNH:", d["not_found"])
    async with async_playwright() as p:
        b = await p.chromium.launch(channel="msedge")
        pg = await b.new_page(viewport={"width": 256, "height": 256}, java_script_enabled=False)
        for n in todo:
            ic = icons.get(n) or icons.get(aliases.get(n, {}).get("parent"))
            if not ic:
                continue
            w, h = ic.get("width", 32), ic.get("height", 32)
            await pg.set_content(f'<body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 {w} {h}">{ic["body"]}</svg>')
            png = await pg.screenshot(omit_background=True)
            Image.open(io.BytesIO(png)).save(ROOT / "img" / f"{n}.webp", quality=86, method=6)
        await b.close()


async def main():
    (ROOT / "audio").mkdir(exist_ok=True); (ROOT / "img").mkdir(exist_ok=True)
    sem = asyncio.Semaphore(6)
    await asyncio.gather(draw(), *(speak(sem, k, *v) for k, v in clips.items()))
    miss = [k for k in clips if not (ROOT / "audio" / f"{k}.mp3").exists()]
    missp = [k for k in pics if not (ROOT / "img" / f"{k}.webp").exists()]
    print(f"{len(rows)} từ, {len(abc)} chữ cái | audio {len(clips)}, thiếu {miss} | hình {len(pics)}, thiếu {missp}")

asyncio.run(main())
