"""Tự chơi thử game trên Edge: python tools/test_game.py [thư_mục_ảnh_chụp]
Kiểm tra: mọi file có đủ, chơi hết các màn của 6 đảo (3 mức khó), ôn tập, mua đồ, mã lưu, không lỗi JS."""
import base64, functools, http.server, json, subprocess, sys, threading
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
ARGS = [a for a in sys.argv[1:] if not a.startswith("--")]
OUT = Path(ARGS[0]) if ARGS else None
PART = next((a[7:] for a in sys.argv if a.startswith("--part=")), "")
if not PART:      # chạy các phần song song, mỗi phần một trình duyệt, tối đa 4 phần một lúc
    run = lambda x: subprocess.run([sys.executable, __file__, *ARGS, "--part=" + x]).returncode
    with ThreadPoolExecutor(4) as ex:
        sys.exit(max(ex.map(run, ("misc", "gate", "games", "layout", "0", "3", "11", "12", "16", "19", "20", "25"))))


class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


class Srv(http.server.ThreadingHTTPServer):
    request_queue_size = 128      # mặc định 5: từ chối kết nối khi game tải nhiều file
    def handle_error(self, *a): pass      # trình duyệt ngắt tải giữa chừng là bình thường


srv = Srv(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_port}/"

# Robot chơi: nhìn vào game như người chơi (nghe = file âm thanh vừa phát)
BOT = r"""
const EA=Element.prototype.animate;Element.prototype.animate=function(k,o){return EA.call(this,k,{...o,duration:o.duration/4})};const ST=window.setTimeout;window.setTimeout=(f,ms,...a)=>ST(f,ms/3,...a);window.__heard='';window.__seq=[];window.__eb=false;const P=HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play=function(){const m=/audio\/([wlfs]_.+)\.mp3/.exec(this.src);
  if(m){if(m[1][0]=='w'&&document.querySelector('.echo.busy')){if(!window.__eb){window.__seq=[];window.__eb=true}window.__seq.push(m[1].slice(2))}
    else if(!(m[1][0]=='l'&&document.querySelector('.slots'))&&!(m[1][0]=='s'&&document.querySelector('.line.done'))&&!(m[1][0]=='w'&&document.querySelector('.tile.good,.slots.done')))window.__heard=m[1].slice(2)}
  this.muted=true;this.playbackRate=8;return P.call(this)};
window.__wrong=false;const norm=w=>{const d=document.createElement('div');d.innerHTML=pic(w);return d.innerHTML};
window.__step=()=>{const q=s=>document.querySelector(s),a=s=>[...document.querySelectorAll(s)],h=window.__heard;
  if(q('.res')){window.__heard='';window.__seq=[];window.__eb=false;return 'done'}
  if(q('.lcard')){q('#nx').click();return}
  if(q('.echo')){if(q('.echo.busy'))return;window.__eb=false;const idx=a('.edots i.on').length,nm=window.__seq[idx],w=nm&&WORDS[nm];if(!w)return;
    const r=a('.tile').find(t=>t.innerHTML==norm(w));if(r)r.click();return}
  if(q('.whack')){const nm=q('.whack .word')?.textContent.trim()||h;const m=a('.mole.up:not(.bonk)').find(x=>x.w&&x.w.en==nm);if(m)m.click();return}
  if(q('.race')){if(q('.tile.good')||!h)return;const w=WORDS[h];if(!w)return;const r=a('.tile').find(t=>!t.matches('.bad')&&t.innerHTML==norm(w));if(r){window.__heard='';r.click()}return}
  if(q('.guess')){if(q('.tile.good'))return;const p=q('.secret-img .pic')?.outerHTML;if(!p)return;const cand=Object.values(WORDS).filter(x=>norm(x)==p||(q('.secret-img img')&&q('.secret-img img').getAttribute('src')==`img/${x.pic}.webp`));const r=a('.tile').find(t=>cand.some(c=>c.en==t.textContent.trim()));if(r&&!r.disabled)r.click();return}
  if(q('.catch')){const ds=a('.drop'),p=q('.catch-pic .pic')?.outerHTML;if(!ds.length||!p)return;const w=Object.values(WORDS).find(x=>norm(x)==p||(q('.catch-pic img')&&q('.catch-pic img').getAttribute('src')==`img/${x.pic}.webp`));const at=a('.slots b.on').length,need=w&&w.en[at];if(!need)return;const cr=q('#catcher')?.getBoundingClientRect(),fr=q('.catch-field')?.getBoundingClientRect();if(!cr||!fr)return;const colOf=e=>Math.max(0,Math.min(4,Math.floor((e.getBoundingClientRect().left+e.getBoundingClientRect().width/2-fr.left)/fr.width*5)));const curCol=Math.round((parseFloat(q('#catcher').style.left)||0)/20);const good=ds.filter(d=>d.textContent.trim()==need).sort((x,y)=>y.getBoundingClientRect().bottom-x.getBoundingClientRect().bottom)[0];let tgt=good?colOf(good):curCol;const bad=c=>ds.some(d=>d.textContent.trim()!=need&&colOf(d)==c&&d.getBoundingClientRect().bottom>cr.top-130&&d.getBoundingClientRect().top<cr.bottom&&(!good||colOf(good)!=c||d.getBoundingClientRect().bottom>good.getBoundingClientRect().bottom));if(bad(tgt)){const s=[0,1,2,3,4].find(c=>!bad(c));if(s!==undefined)tgt=s}q('.catch-field').dispatchEvent(new PointerEvent('pointerdown',{clientX:fr.left+fr.width*(tgt+.5)/5,clientY:fr.top+10}));return}
  if(q('.fly')){const i=a('.wave:last-of-type .bub').findIndex(b=>b.w.en==h);if(i>=0){const r=q('.sky').getBoundingClientRect();q('.sky').dispatchEvent(new PointerEvent('pointerdown',{clientY:r.top+r.height*(.28+.29*i)}))}return}
  if(q('.feed')&&(!h||a('.tile').some(t=>t.style.visibility)))return;
  if(q('.sky')){const b=a('.balloon:not(.gone)').find(b=>b.w.en==h);if(b)b.dispatchEvent(new PointerEvent('pointerdown'));return}
  if(q('.pairs')){const c=a('.card:not(.open)');if(!c.length||a('.card.open:not(.done)').length>1)return;
    const M=window.__m||(window.__m=new Map());if(M.root!==q('.pairs')){M.clear();M.root=q('.pairs')}
    const cs=a('.card'),o=cs.findIndex(x=>x.matches('.open:not(.done)'));
    let k=o>=0?cs.findIndex((x,i)=>i!=o&&M.get(i)==M.get(o)&&!x.matches('.open')):-1;if(k<0)k=cs.indexOf(c.find(x=>!M.has(cs.indexOf(x)))||c[0]);
    cs[k].click();M.set(k,window.__heard);return}
  if(q('.chunks')){if(q('.line.done')){window.__heard='';return}
    const sm=q('.smean')?.textContent,w=WORDS[h]||Object.values(WORDS).find(x=>x.sja==sm||x.svi==sm);if(!w)return;
    const ps=w.s.trim().split(' '),n=a('.line span').length,b=a('.chunks button:not(.used)');if(!b.length||b[0].disabled||n>=ps.length){window.__heard='';return}
    if(window.__wrong){const x=b.find(x=>x.textContent!=ps[n]);(x||b[0]).click();return}
    const x=b.find(x=>x.textContent==ps[n]);if(x){x.click();if(q('.line.done'))window.__heard=''}return}
  if(q('.slots')){const n=a('.slots b.on').length,b=a('.letters button:not(.used)');if(!b.length||b[0].disabled||n==a('.slots b').length){window.__heard='';return}if(!h)return;
    if(window.__wrong){const x=b.find(b=>b.textContent!=h[n]);(x||b[0]).click();return}
    const x=b.find(b=>b.textContent==h[n]);if(x){x.click();if(q('.slots.done'))window.__heard=''}return}
  const T=a('.tile');if(!T.length)return;if(q('.tile.good')){window.__heard='';return}
  if(!h&&!q('.askpic'))return;const w=q('.askpic')?null:(typeof WORDS!='undefined'&&WORDS[h]);
  let r;if(q('.askpic')){const p=q('.askpic .pic').outerHTML;const cand=Object.values(WORDS).filter(x=>norm(x)==p||(q('.askpic img')&&q('.askpic img').getAttribute('src')==`img/${x.pic}.webp`));r=T.find(t=>cand.some(c=>c.en==t.textContent.trim()))}
  else r=T.find(t=>{const s=t.textContent.trim().toLowerCase();if(!t.querySelector('.pic')||/^\d/.test(w?.pic))return t.querySelector('.pic')?t.innerHTML==norm(w):(s==h||(w&&(t.textContent==w.ja||t.textContent==w.vi)));
    return t.querySelector('img')?t.querySelector('img').getAttribute('src')==`img/${w.pic}.webp`:t.innerHTML.includes(`fill="${w.pic}"`)});
  if(window.__wrong)r=T.find(t=>t!=r&&!t.matches('.bad')&&!t.disabled)||r;if(r&&r.disabled)return;
  if(!h&&!q('.askpic'))return;if(r){window.__heard='';r.click()}};
"""

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", args=["--autoplay-policy=no-user-gesture-required"])
    ctx = b.new_context(viewport={"width": 390, "height": 780}, service_workers="block")
    pg = ctx.new_page(); pg.set_default_timeout(8000); errs = []
    pg.on("pageerror", lambda e: (errs.append("JS " + str(e)), print("JS LỖI", e)))
    pg.on("response", lambda r: r.status >= 400 and errs.append(f"{r.status} {r.url}"))
    pg.add_init_script(BOT); pg.goto(URL); pg.wait_for_load_state("networkidle")

    def shot(n):
        w = pg.evaluate("Math.max(document.documentElement.scrollWidth,...[...document.querySelectorAll('.fill')].map(e=>e.scrollWidth-e.clientWidth+innerWidth))-innerWidth")
        if w > 0: errs.append(f"tràn ngang {w}px ở {n}")
        if OUT: OUT.mkdir(exist_ok=True); pg.screenshot(path=str(OUT / f"{n}.png"))

    def bot(name, limit=900):
        for i in range(limit):
            if pg.evaluate("__step()") == "done": return pg.evaluate("document.querySelectorAll('.big img:not(.o)').length")
            if i == 8 and name: shot(name)
            pg.wait_for_timeout(110)
        print("KẸT", name, pg.evaluate("[__heard,document.querySelector('.screen').className,[...document.querySelectorAll('.tile')].map(t=>t.className+t.style.visibility+t.textContent+(t.querySelector('img')?.getAttribute('src')||'')),document.querySelector('.think .en')?.textContent,document.querySelectorAll('.fx').length]"))
        errs.append("kẹt ở " + str(name)); return -1

    if PART == "misc":
        miss = pg.evaluate("""async()=>{const u=[...Object.values(WORDS).flatMap(w=>[`audio/w_${w.en}.mp3`,`audio/s_${w.en}.mp3`,...(/^[a-z]/.test(w.pic)?[`img/${w.pic}.webp`]:[])]),
          ...ABC.flatMap(a=>[`audio/l_${a.l}.mp3`,`audio/w_${a.en}.mp3`,`img/${a.pic}.webp`]),...PRAISE.map((_,i)=>`audio/p_${i}.mp3`),...Object.keys(WANT).map(w=>`audio/f_${w}.mp3`),'audio/d_yum.mp3','audio/d_no.mp3','audio/d_full.mp3',...HATS.map(h=>`img/${h[0]}.webp`),...STICKERS.map(s=>`img/${s}.webp`),...THEMES.flatMap(t=>t.art.map(a=>`img/${a}.webp`))];
          const bad=[];for(const x of u){const r=await fetch(x,{method:'HEAD'});if(!r.ok)bad.push(x)}return[u.length,bad]}""")
        print("file kiểm tra:", miss[0], "thiếu:", miss[1])
        print("dữ liệu:", pg.evaluate("THEMES.map(t=>t.words.length+(t.words.every(w=>w.svi&&/^[a-z]+$/.test(w.en))?'':'!')).join()"))
    if PART == "0": shot("title"); pg.click("#go"); PART == "0" and shot("map0")
    if PART not in ("0", "gate"):
        pg.evaluate("()=>{S0={v:1,open:true,w:{}};THEMES[0].words.forEach(w=>S0.w[w.id]={b:1,t:0});S0.coins=100;S0.xp=XP;localStorage['kotoba-island-v1']=JSON.stringify(S0)}".replace("XP", "200" if PART == "games" else "0")); pg.reload(); pg.click("#go")
    if PART.isdigit():
        for th in [int(PART)]:

            pg.click(f'.isl[data-i="{th}"]'); shot(f"stages{th}"); pg.click('.stage[data-k="0"]')
            if th == 0: pg.wait_for_timeout(300); shot("learn")
            r = []
            for k in range(8):
                r.append(bot(f"t{th}s{k}"))
                if k == 5:
                    shot(f"win{th}")
                    if pg.locator("#bn").count(): errs.append(f"vẫn còn #bn ở đảo {th}")
                if k == 7:
                    shot(f"win2_{th}")
                    if th == 25:
                        if pg.locator("#nx").count(): errs.append(f"còn nút tiếp sau màn 7 ở đảo {th}")
                        pg.click("#mp")
                    else:
                        if not pg.locator("#nx").count(): errs.append(f"thiếu nút sang đảo mới sau màn 7 ở đảo {th}")
                        pg.click("#nx")
                else:
                    pg.click("#nx")
            print("đảo", th, "sao:", r)
    if PART == "gate":
        def check_gate(label, stars, open_flag, expects):
            pg.evaluate("([st,op])=>{localStorage['kotoba-island-v1']=JSON.stringify({v:1,open:op,stars:st,w:{}})}", [stars, open_flag])
            pg.reload(); pg.click("#go")
            for idx, want_open in expects:
                locked = pg.locator(f'.isl[data-i="{idx}"]').evaluate("e=>e.classList.contains('locked')")
                if locked == want_open:
                    errs.append(f"gate {label}: đảo {idx} mong {'mở' if want_open else 'khóa'}")
        check_gate("15sao", {"animals": [3,2,2,2,2,2,1,1]}, False, [(0, True), (1, False), (12, False), (20, False)])
        pg.click('.isl[data-i="1"]'); pg.wait_for_timeout(150)
        if not pg.locator("#toast.on").count(): errs.append("gate 15sao: chạm đảo khóa không hiện toast")
        pg.click('.isl[data-i="0"]')
        if pg.locator(".stage.retry").count() != 7: errs.append(f"gate 15sao: sai số màn retry ({pg.locator('.stage.retry').count()})")
        pg.click("#bk")
        check_gate("16sao", {"animals": [2,2,2,2,2,2,2,2]}, False, [(1, True), (2, False), (12, True), (13, False), (20, False)])
        check_gate("21sao_thieu1", {"animals": [3,3,3,3,3,3,3,0]}, False, [(1, False), (12, False)])
        p8 = [2]*8
        check_gate("3dao", {"animals": p8, "fruits": p8, "colors": p8}, False, [(3, True), (20, False)])
        check_gate("4dao", {"animals": p8, "fruits": p8, "colors": p8, "numbers": p8}, False, [(20, True), (21, False)])
        check_gate("cu_co_sao", {"animals": [1,0,0,0,0,0,0,0], "colors": [1,0,0,0,0,0,0,0], "space": [1,0,0,0,0,0,0,0]}, False, [(0, True), (1, False), (2, True), (3, False), (20, False), (24, True)])
        check_gate("open_all", {}, True, [(i, True) for i in range(26)])
        shot("gate_open")
    if PART == "misc":
        pg.click(f'.isl[data-i="0"]'); pg.click('.stage[data-k="5"]'); pg.evaluate("window.__wrong=true"); bot("bosslose"); shot("lose")
        if not pg.locator(".mword").count(): errs.append("thiếu từ cần nhớ lại khi sai")
        pg.evaluate("window.__wrong=false"); pg.click("#mp")
        pg.click('.isl[data-i="-1"]'); shot("abc"); pg.click("#qz"); print("abc sao:", bot("abcq")); pg.click("#mp")
        pg.click('[data-k=review]'); shot("review"); pg.click("#go"); print("ôn tập sao:", bot("daily")); pg.click("#mp")
    if PART == "games":
        pg.click('[data-k=review]'); pg.click("#g-fly"); pg.wait_for_timeout(900); shot("fly"); print("bay sao:", bot("fly2")); shot("flywin"); pg.click("#mp")
        pg.click('[data-k=review]'); pg.click("#g-race"); pg.wait_for_timeout(400); shot("race"); print("đua sao:", bot("race2")); print("thắng đua:", pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).race")); pg.click("#mp")
        pg.click('[data-k=review]'); pg.click("#g-guess"); pg.wait_for_timeout(400); shot("guess"); print("đoán sao:", bot("guess2")); print("kỷ lục đoán:", pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).guess")); pg.click("#mp")
        pg.click('[data-k=review]'); pg.click("#g-catch"); pg.wait_for_timeout(500); shot("catch"); print("hứng sao:", bot("catch2")); pg.click("#mp")
        pg.click('[data-k=review]'); pg.click("#g-feed"); pg.wait_for_timeout(500); shot("feed"); print("cho ăn sao:", bot("feed2")); pg.click("#mp")
        pg.click('[data-k=review]'); pg.click("#g-echo"); pg.wait_for_timeout(400); shot("echo"); print("nhớ sao:", bot("echo2")); pg.click("#mp")
        pg.click('[data-k=review]'); pg.click("#g-tower"); pg.wait_for_timeout(400); shot("tower"); print("tháp sao:", bot("tower2")); print("kỷ lục tháp:", pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).tower")); pg.click("#mp")
        pg.click('[data-k=review]'); pg.evaluate("window.__whack=4"); pg.click("#g-whack"); pg.wait_for_timeout(500); shot("whack"); print("đập sao:", bot("whack2"))
        c0, s0 = pg.evaluate("(()=>{const d=JSON.parse(localStorage['kotoba-island-v1']);return [d.coins,d.stk.length]})()")
        pg.click("#chest"); pg.wait_for_timeout(300); shot("whackwin")
        c1, s1 = pg.evaluate("(()=>{const d=JSON.parse(localStorage['kotoba-island-v1']);return [d.coins,d.stk.length]})()")
        if not (c1 > c0 or s1 > s0): errs.append("mở rương không có thưởng")
        print("kỷ lục đập:", pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).whack")); pg.click("#mp")
        pg.evaluate("()=>{const d=JSON.parse(localStorage['kotoba-island-v1']);d.q.n[0]=99;d.q.g[0]=false;localStorage['kotoba-island-v1']=JSON.stringify(d)}")
        pg.reload(); pg.click("#go"); pg.click('[data-k=review]')
        qc0 = pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).coins")
        pg.click('.qcard[data-qi="0"]'); pg.wait_for_timeout(300); shot("quests")
        qc1 = pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).coins")
        if qc1 < qc0 + 20: errs.append("nhận nhiệm vụ không cộng xu")
        pg.click('[data-k=review]'); pg.click("#g-isle")
        for i in range(6): pg.locator(".tray button").nth(i).click()
        pg.wait_for_timeout(600); q = pg.locator(".it").nth(5).bounding_box(); pg.mouse.move(q["x"]+q["width"]/2, q["y"]+q["height"]/2); pg.mouse.down(); pg.mouse.move(80, 300, steps=5); pg.mouse.up(); shot("isle")
        q = pg.locator(".it").nth(5).bounding_box(); pg.mouse.move(q["x"]+q["width"]/2, q["y"]+q["height"]/2); pg.mouse.down(); pg.mouse.move(80, 740, steps=5); pg.mouse.up()
        print("đảo của con (mong 5):", pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).deco.length")); pg.click("#bk"); shot("hub")
        pg.click('[data-k=book]'); shot("book"); pg.click('[data-k=friends]'); shot("friends")
        if pg.locator(".stk").count() != 24: errs.append("thiếu nhãn dán")
        pg.click('[data-k=room]'); pg.locator(".hats .ent").first.click(); pg.locator(".skins .ent").nth(1).click()
        if not pg.evaluate("JSON.parse(localStorage['kotoba-island-v1']).skin"): errs.append("mua màu rồng sai")
        pg.click("#pet"); pg.wait_for_timeout(300); shot("room"); pg.click("#lang"); shot("room_vi"); pg.click('[data-k=map]'); shot("map_vi")
        pg.click("#par"); shot("parent"); code = pg.input_value("#cd"); pg.click("#rs"); pg.click("#rs"); pg.click("#go"); pg.click("#par")
        pg.fill("#pc", "rác"); pg.click("#ld"); pg.fill("#pc", code); pg.click("#ld")
        same = json.loads(pg.evaluate("localStorage['kotoba-island-v1']")) == json.loads(base64.b64decode(code)); print("mã lưu khôi phục:", same); same or errs.append("mã lưu sai")
        old = json.loads(base64.b64decode(code))
        for k in ("tower", "whack", "race", "guess", "stk", "skins", "skin", "q"): old.pop(k, None)
        old["stars"] = {k: v[:6] for k, v in list(old["stars"].items())[:20]}; old["stars"]["animals"] = [3, 2, 1, 3, 2, 3]
        pg.click("#par"); pg.fill("#pc", base64.b64encode(json.dumps(old).encode()).decode()); pg.click("#ld")
        st = json.loads(pg.evaluate("localStorage['kotoba-island-v1']"))
        ok_old = (st.get("tower") == 0 and st.get("whack") == 0 and st.get("race") == 0 and st.get("guess") == 0
                  and st.get("stk") == [] and st.get("skins") == [] and st.get("skin") == ""
                  and isinstance(st.get("q"), dict) and st["q"].get("n") == [0, 0, 0] and st["q"].get("g") == [False, False, False]
                  and len(st["stars"]) == 26
                  and all(len(v) == 8 and (v[:6] == old["stars"][k] and v[6:] == [0, 0] if k in old["stars"] else v == [0]*8) for k, v in st["stars"].items()))
        print("mã lưu cũ:", ok_old); ok_old or errs.append("mã lưu cũ sai")
    if PART == "layout":
        for n, w, h in (("ipad", 1024, 768), ("land", 780, 390), ("small", 360, 640)):
            pg.set_viewport_size({"width": w, "height": h}); pg.reload(); pg.wait_for_timeout(500); shot(n + "_title"); pg.click("#go"); pg.wait_for_timeout(300); shot(n + "_map"); pg.click("[data-k=review]"); pg.evaluate("localStorage['kotoba-island-v1']=JSON.stringify({...JSON.parse(localStorage['kotoba-island-v1']),xp:3000})"); pg.reload(); pg.click("#go"); pg.click("[data-k=review]"); shot(n + "_hub"); pg.click("#g-fly"); pg.wait_for_timeout(700); shot(n + "_fly"); pg.click("#q"); pg.click("#g-whack"); pg.wait_for_timeout(500); shot(n + "_whack"); pg.click("#q"); pg.click("#g-race"); pg.wait_for_timeout(400); shot(n + "_race"); pg.click("#q"); pg.click("#g-guess"); pg.wait_for_timeout(400); shot(n + "_guess"); pg.click("#q"); pg.click("#g-catch"); pg.wait_for_timeout(500); shot(n + "_catch"); pg.click("#q"); pg.click("#g-feed"); pg.wait_for_timeout(300); shot(n + "_feed"); pg.click("#q"); pg.click("#g-echo"); pg.wait_for_timeout(400); shot(n + "_echo"); pg.click("#q"); pg.click("#g-tower"); pg.wait_for_timeout(400); shot(n + "_tower"); pg.click("#q"); pg.click("#g-isle"); [pg.locator(".tray button").nth(i).click() for i in range(4)]; pg.wait_for_timeout(700); shot(n + "_isle"); pg.click("#bk"); pg.click("[data-k=friends]"); shot(n + "_friends"); pg.click("[data-k=room]"); shot(n + "_room"); pg.click("[data-k=map]")
            for k, s in ((0, "learn"), (2, "pop"), (3, "pairs"), (5, "boss"), (6, "order")):
                pg.click('.isl[data-i="11"]'); pg.click(f'.stage[data-k="{k}"]'); pg.wait_for_timeout(2500 if k == 2 else 400); shot(f"{n}_{s}"); pg.click("#q"); pg.click("#bk")
    print(PART, "LỖI:", errs or "không có"); b.close()
    sys.exit(bool(errs))
