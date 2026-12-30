'use strict';
{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app');
const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALL = Object.values(WORDS);

/* ---------- lưu tiến độ ---------- */
const KEY = 'kotoba-island-v1';
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };
const num = (v, max = 1e7) => Number.isFinite(+v) ? Math.min(max, Math.max(0, Math.floor(+v))) : 0;
function clean(o) {               // chỉ nhận dữ liệu hợp lệ (mã lưu có thể bị dán sai)
  o = o && typeof o === 'object' ? o : {};
  const d0 = today();
  const s = { v:1, lang:o.lang === 'vi' ? 'vi' : 'ja', xp:num(o.xp), coins:num(o.coins), streak:num(o.streak), day:num(o.day), abc:num(o.abc, 3), open:!!o.open, music:o.music !== false, best:num(o.best), tower:num(o.tower, 20), whack:num(o.whack), race:num(o.race), guess:num(o.guess), deco:[], stars:{}, w:{}, hats:[], hat:'', skins:[], skin:'', stk:[], q:null };
  for (const t of THEMES) s.stars[t.id] = [0,1,2,3,4,5,6,7].map(i => num(o.stars?.[t.id]?.[i], 3));
  for (const id in WORDS) { const x = o.w?.[id]; if (x) s.w[id] = { b:num(x.b, 5), t:num(x.t) }; }
  for (const [h] of HATS) if (Array.isArray(o.hats) && o.hats.includes(h)) s.hats.push(h);
  if (s.hats.includes(o.hat)) s.hat = o.hat;
  for (const [sk, p] of SKINS) if (p > 0 && Array.isArray(o.skins) && o.skins.includes(sk)) s.skins.push(sk);
  if (o.skin && s.skins.includes(o.skin)) s.skin = o.skin;
  if (Array.isArray(o.stk)) for (const x of o.stk) if (STICKERS.includes(x) && !s.stk.includes(x)) s.stk.push(x);
  s.q = num(o.q?.d) === d0
    ? { d:d0, n:[0,1,2].map(i => num(o.q?.n?.[i], 999)), g:[0,1,2].map(i => !!o.q?.g?.[i]) }
    : { d:d0, n:[0,0,0], g:[false,false,false] };
  if (Array.isArray(o.deco)) for (const d of o.deco.slice(0, 40)) if (d && (Object.hasOwn(WORDS, d.id) || /^m\d+$/.test(d.id) && +d.id.slice(1) < THEMES.length)) s.deco.push({ id:d.id, x:num(d.x, 97), y:num(d.y, 97) });
  return s;
}
let S;
try { S = clean(JSON.parse(localStorage.getItem(KEY))); } catch { S = clean(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
navigator.storage?.persist?.().catch(() => {});

const t = k => (Array.isArray(k) ? k : T[k])[S.lang === 'vi' ? 1 : 0];
const nameOf = th => S.lang === 'vi' ? th.vi : th.ja;
const mean = w => S.lang === 'vi' ? w.vi : w.ja;
const bi = w => S.lang === 'vi' ? `<span lang="vi">${w.vi}</span><span lang="ja">${w.ja}</span>` : `<span lang="ja">${w.ja}</span><span lang="vi">${w.vi}</span>`;

/* ---------- nhiệm vụ mỗi ngày ---------- */
function dayQuests(d = today()) {
  const a = QUESTS.map((_, i) => i);
  let x = (d * 1103515245 + 12345) >>> 0;
  for (let i = a.length - 1; i > 0; i--) { x = (x * 1664525 + 1013904223) >>> 0; const j = x % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, 3).map(i => QUESTS[i]);
}
function syncQ() {
  const d = today();
  if (!S.q || S.q.d !== d) S.q = { d, n:[0,0,0], g:[false,false,false] };
}
function qAdd(type, val = 1, setMax = false) {
  syncQ();
  const qs = dayQuests();
  let changed = false, doneNow = false;
  qs.forEach(([id, goal], idx) => {
    if (id !== type || S.q.g[idx]) return;
    const prev = S.q.n[idx], next = Math.min(goal, setMax ? Math.max(prev, val) : prev + val);
    if (next !== prev) { S.q.n[idx] = next; changed = true; if (prev < goal && next >= goal) doneNow = true; }
  });
  if (changed) save();
  if (doneNow) toast(t('qDone'));
}

/* ---------- cấp độ ---------- */
const need = l => 60 + l * 25;                       // xp để qua cấp l
function level(xp = S.xp) { let l = 1; while (xp >= need(l)) { xp -= need(l); l++; } return { l, xp, need: need(l) }; }
const GROW = [1, 2, 6, 11, 16];
const stageOf = l => GROW.filter(g => l >= g).length - 1;
const me = () => dragon(stageOf(level().l), S.hat, S.skin);

/* ---------- âm thanh ---------- */
const voice = new Audio();
/* ---------- nhạc nền: chỉ ở bản đồ và trò chơi, tự tắt khi đang đọc tiếng Anh ---------- */
const TUNES = {
  menu:[.29,[72,0,76,0,79,0,76,0,77,0,81,0,79,0,0,0,76,0,79,0,77,0,74,0,76,74,72,0,67,0,0,0],[48,55,53,57,55,50,48,55]],
  boss:[.19,[69,0,69,72,0,71,69,0,67,0,67,71,0,69,67,0,65,0,65,69,0,67,65,0,64,0,68,0,71,0,68,0],[45,45,43,43,41,41,40,40]],
  fly:[.2,[79,0,76,79,0,84,0,79,81,0,77,81,0,84,0,81,79,0,76,79,0,84,0,83,81,79,77,76,74,0,67,0],[48,48,53,53,48,48,55,55]] };
let ac, mg, cur = '', step = 0, at = 0;
function ctx() { if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); mg = ac.createGain(); mg.connect(ac.destination); } if (ac.state !== 'running') ac.resume(); return ac; }
function note(m, s, len, vol, type) {
  const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = 440 * 2 ** ((m - 69) / 12);
  g.gain.setValueAtTime(.0001, s); g.gain.linearRampToValueAtTime(vol, s + .015); g.gain.exponentialRampToValueAtTime(.0001, s + len); o.connect(g).connect(mg); o.start(s); o.stop(s + len + .02);
}
function tune(n) { if (cur === n) return; cur = n; step = 0; at = 0; if (n) try { ctx(); } catch {} }
const duck = quiet => { try { mg?.gain.setTargetAtTime(quiet ? 0 : 1, ac.currentTime, quiet ? .02 : .25); } catch {} };
setInterval(() => {
  if (!cur || !S.music || !ac || ac.state !== 'running' || document.hidden) { at = 0; return; }
  const [d, lead, bass] = TUNES[cur]; if (at < ac.currentTime) at = ac.currentTime + .05;
  while (at < ac.currentTime + .35) { const i = step++ % 32; if (lead[i]) note(lead[i], at, d * 1.8, .045, 'triangle'); if (i % 4 === 0) note(bass[i / 4], at, d * 3.6, .05, 'sine'); at += d; }
}, 100);
let vtok = 0, vend = null;
function sfx(k) {
  try {
    ctx();
    const seq = { ok:[[660,0],[880,.09]], no:[[240,0],[190,.12]], tap:[[520,0]], pop:[[900,0],[300,.04]], win:[[523,0],[659,.12],[784,.24],[1047,.36]], lv:[[523,0],[784,.1],[1047,.2],[1319,.3],[1568,.4]], coin:[[988,0],[1319,.07]], chest:[[587,0],[740,.08],[880,.16],[1175,.25]], boing:[[330,0],[523,.06],[784,.13]], spin:[[523,0],[659,.05],[784,.1],[988,.15],[1047,.2]], fire:[[220,0],[330,.05],[280,.1],[180,.16]], heart:[[659,0],[880,.08],[1047,.16]] }[k];
    for (const [f, d] of seq) {
      const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + d;
      o.type = k === 'no' ? 'sine' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(.13, s); g.gain.exponentialRampToValueAtTime(.001, s + .2);
      o.connect(g).connect(ac.destination); o.start(s); o.stop(s + .22);
    }
  } catch {}
}
// Đọc file âm thanh; nếu không có file thì dùng giọng tiếng Anh của máy
function say(file, text, rate = 1) {
  const my = ++vtok; vend?.();                 // kết thúc lượt đọc trước
  return new Promise(res => {
    const end = () => { clearTimeout(guard); if (my === vtok) duck(false); res(my === vtok); };
    vend = end; duck(true);
    const guard = setTimeout(end, 7000);
    const fallback = () => {
      if (my !== vtok || !window.speechSynthesis) return end();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text); u.lang = 'en-US'; u.rate = .85 * rate; u.onend = u.onerror = end; speechSynthesis.speak(u);
    };
    voice.onended = end; voice.onerror = fallback;
    voice.src = `audio/${file}.mp3`; voice.defaultPlaybackRate = voice.playbackRate = rate;
    voice.play().catch(e => { if (e.name === 'NotSupportedError') return; end(); });
  });
}
const sayW = (w, r) => say('w_' + w.en, w.en, r);
const sayS = w => say('s_' + w.en, w.s);
const hush = () => { vtok++; voice.pause(); duck(false); };
const preload = ws => ws.forEach(w => { const a = new Audio(); a.preload = 'auto'; a.src = `audio/w_${w.en}.mp3`; if (/^[a-z]/.test(w.pic)) new Image().src = `img/${w.pic}.webp`; });

/* ---------- chuyển màn ---------- */
let tok = 0, offs = [];
function show(html, lang = true) {
  tok++; offs.forEach(f => f()); offs = []; hush();
  document.documentElement.lang = S.lang; document.title = t('title');
  app.innerHTML = html;
  return $('.screen');
}
const later = (f, ms) => { const k = tok; return setTimeout(() => { if (k === tok) f(); }, ms); };
const on = (el, f) => el && el.addEventListener('click', f);
let tt;
function toast(m) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2200); }
const X = `<svg viewBox="0 0 24 24" fill="none" stroke="#12344a" stroke-width="4" stroke-linecap="round"><path d="M5 5L19 19M19 5L5 19"/></svg>`;
const BACK = `<svg viewBox="0 0 24 24" fill="none" stroke="#12344a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4L7 12 15 20"/></svg>`;
const starRow = n => `<span class="stars" role="img" aria-label="${n}/3">${[1,2,3].map(i => img('star', i > n ? 'o' : '')).join('')}</span>`;
const spk = (cls = '', id = 'spk') => `<button class="snd ${cls}" id="${id}" aria-label="${t('listen')}">${img('speaker-high-volume')}</button>`;

/* ---------- mở đầu ---------- */
function title() {
  show(`<div class="screen title">${SCENE}<div><h1>${t('title')}</h1><p>${t('sub')}</p></div>${me()}<div class="row"><button class="btn" id="go">${t('start')}</button><button class="btn alt sm" id="lang">${t('other')}</button></div></div>`);
  on($('#go'), () => { sfx('win'); map(); });
  on($('#lang'), () => { flip(); title(); });
}
const flip = () => { S.lang = S.lang === 'vi' ? 'ja' : 'vi'; save(); };

/* ---------- khung chính ---------- */
const fmt = (k, m) => t(k).replace(/\{(\w+)\}/g, (_, x) => m[x]);
const starsOf = i => S.stars[THEMES[i].id];
const sumStars = i => starsOf(i).reduce((a, b) => a + b, 0);
const passed = i => { const st = S.stars[THEMES[i]?.id]; return !!st && st.every(x => x > 0) && st.reduce((a, b) => a + b, 0) >= PASS; };
const passedCount = () => THEMES.filter((_, i) => passed(i)).length;
const isOpen = i => {
  if (S.open || i === 0) return true;
  if (S.stars[THEMES[i].id].some(x => x > 0)) return true;
  if (i === NEWSEA) return passed(0);
  if (i === SEA3) return passedCount() >= 4;
  return passed(i - 1);
};
function lockMsg(i) {
  if (i === SEA3) return fmt('lockSea3', { n: Math.max(1, 4 - passedCount()) });
  const req = i === NEWSEA ? 0 : i - 1, st = starsOf(req);
  const leftSt = st.filter(x => !x).length, needS = Math.max(0, PASS - sumStars(req)), nm = nameOf(THEMES[req]);
  if (leftSt && needS) return fmt('lockBoth', { t: nm, s: leftSt, n: needS });
  if (leftSt) return fmt('lockStOnly', { t: nm, s: leftSt });
  return fmt('lockStarOnly', { t: nm, n: Math.max(1, needS) });
}
function missMsg(i) {
  const st = starsOf(i), leftSt = st.filter(x => !x).length, needS = Math.max(0, PASS - sumStars(i));
  if (leftSt && needS) return fmt('needBoth', { s: leftSt, n: needS });
  if (leftSt) return fmt('needStOnly', { s: leftSt });
  return fmt('needStarOnly', { n: Math.max(1, needS) });
}
const alive = () => S.day >= today() - 1 ? S.streak : 0;
function frame(cur, cls, body, redraw) {
  const L = level(), n = [['map','world-map',map],['review','video-game',review],['book','open-book',book],['friends','red-heart',friends],['room','t-rex',room]];
  show(`<div class="screen"><header class="hud"><div class="me">${me()}</div><div class="lv">${t('lv')} ${L.l}<div class="bar"><i style="width:${L.xp / L.need * 100}%"></i></div></div>
    <div class="pill fire" aria-label="${alive()} ${t('streak')}">${img('fire')}${alive()}</div><div class="pill">${img('coin')}${S.coins}</div><button class="x snd2" id="mus" aria-label="${t('music')}" aria-pressed="${S.music}">${img(S.music ? 'musical-notes' : 'muted-speaker')}</button><button class="btn alt sm" id="lang">${S.lang === 'vi' ? '日本' : 'Việt'}</button></header>
    <main class="fill ${cls}">${body}</main><nav class="nav">${n.map(([k, i]) => `<button data-k="${k}" ${k === cur ? 'aria-current="page"' : ''}>${img(i)}${t(k)}</button>`).join('')}</nav></div>`);
  $$('.nav button').forEach((b, i) => on(b, () => { sfx('tap'); n[i][2](); }));
  on($('#lang'), () => { flip(); redraw(); }); tune('menu');
  on($('#mus'), () => { S.music = !S.music; save(); redraw(); });
}

function map() {
  const cols = innerWidth > 760 ? 3 : 2;
  const cur = THEMES.findIndex((_, i) => isOpen(i) && !passed(i));
  const groups = [
    { head: null, items: [{ abc:1 }, ...THEMES.slice(0, NEWSEA).map((th, i) => ({ th, k:i }))] },
    { head: 'sea2', items: THEMES.slice(NEWSEA, SEA3).map((th, i) => ({ th, k:NEWSEA + i })) },
    { head: 'sea3', items: THEMES.slice(SEA3).map((th, i) => ({ th, k:SEA3 + i })) }
  ];
  let row = 0, heads = '', isl = '', idx = 0;
  const spans = [];
  for (const g of groups) {
    if (g.head) {
      heads += `<h2 class="sea2" data-sea="${g.head}" style="grid-row:${row + 1}">${t(g.head)}</h2>`;
      row++;
    }
    const start = idx;
    g.items.forEach((item, j) => {
      const q = Math.floor(j / cols), c = q % 2 ? cols - 1 - j % cols : j % cols, r = row + q;
      const pos = `style="grid-column:${c + 1};grid-row:${r + 1}"`;
      if (item.abc) {
        isl += `<button class="isl" data-i="-1" ${pos}>${island('#ffe9b8', '#e0b060')}<span class="art">${img('input-latin-letters')}${img('palm-tree')}${img('spiral-shell')}</span><span class="sign">${t('abc')}<span>${starRow(S.abc)}</span></span></button>`;
      } else {
        const x = item.th, k = item.k, op = isOpen(k), ok = passed(k), sum = sumStars(k);
        isl += `<button class="isl ${op ? '' : 'locked'} ${ok ? 'done' : ''} ${k === cur ? 'now' : ''}" data-i="${k}" ${pos}>${island(x.c, x.d)}<span class="art">${x.art.map(a => img(a)).join('')}</span>${k === cur ? `<span class="here">${me()}</span>` : ''}<span class="sign">${nameOf(x)}<span>${op ? (ok ? img('trophy', 'tr') : '') + img('star') + sum + ' / 24' : img('locked')}</span></span></button>`;
      }
      idx++;
    });
    spans.push([start, idx]);
    row += Math.ceil(g.items.length / cols);
  }
  const learned = Object.keys(S.w).length;
  frame('map', 'mapbox', `${learned >= 5 && S.day !== today() ? `<button class="banner" id="daily">${img('wrapped-gift')}<span><b>${t('daily')}</b><small>${t('dailyBonus')}</small></span></button>` : ''}
    ${isOpen(NEWSEA) && !starsOf(NEWSEA).some(x => x > 0) ? `<button class="banner" id="sea2">${img('world-map')}<span><b>${t('sea2')}</b><small>${t('sea2D')}</small></span></button>` : ''}
    ${isOpen(SEA3) && !starsOf(SEA3).some(x => x > 0) ? `<button class="banner" id="sea3">${img('world-map')}<span><b>${t('sea3')}</b><small>${t('sea3D')}</small></span></button>` : ''}
    <div class="isles" style="grid-template-columns:repeat(${cols},minmax(0,1fr))"><svg class="path"></svg>${isl}${heads}</div><button class="link" id="par">${t('parent')}</button>`, map);
  const draw = () => {
    const p = $$('.isl').map(e => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight * .5]);
    if (!p.length) return;
    $('.path').innerHTML = spans.map(([a, b]) => `<polyline points="${p.slice(a, b).map(x => x.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 20" opacity=".9"/>`).join('');
  };
  draw(); const ro = new ResizeObserver(draw); ro.observe($('.isles')); offs.push(() => ro.disconnect());
  let w = innerWidth > 760; const rs = () => { if (w !== innerWidth > 760) map(); }; addEventListener('resize', rs); offs.push(() => removeEventListener('resize', rs));
  $$('.isl').forEach(b => on(b, () => { const i = +b.dataset.i; if (i < 0) return sfx('tap'), abc(); if (!isOpen(i)) return sfx('no'), toast(lockMsg(i)); sfx('tap'); stages(i); }));
  on($('#sea2'), () => { sfx('tap'); $('[data-sea="sea2"]')?.scrollIntoView({ behavior:calm ? 'auto' : 'smooth', block:'start' }); });
  on($('#sea3'), () => { sfx('tap'); $('[data-sea="sea3"]')?.scrollIntoView({ behavior:calm ? 'auto' : 'smooth', block:'start' }); });
  on($('#daily'), daily); on($('#par'), parent);
  if (cur > 1) $(`.isl[data-i="${cur}"]`)?.scrollIntoView({ block:'center' });
}

function stages(i) {
  const th = THEMES[i], st = S.stars[th.id], ic = ['open-book','open-book','balloon','puzzle-piece','input-latin-letters','','writing-hand',''];
  const now = st.findIndex(x => !x), sum = sumStars(i), leftSt = st.filter(x => !x).length, ok = passed(i), needRetry = leftSt === 0 && !ok;
  const progHtml = `<div class="isl-prog ${ok ? 'done' : ''}"><div class="isl-ptxt">${ok
    ? `${img('trophy')}<b>${t('islPass')}</b><span>${img('star')}${sum} / 24</span>`
    : `<span>${img('star')}<b>${fmt('islNeed', { n: sum, p: PASS })}</b></span><small>${leftSt ? fmt('leftSt', { n: leftSt }) : t('retryHint')}</small>`}</div>
    <div class="bar"><i style="width:${Math.min(100, (ok ? 1 : sum / PASS) * 100)}%"></i></div></div>`;
  show(`<div class="screen th" style="--c:${th.c};--d:${th.d}"><header class="top"><button class="x" id="bk" aria-label="${t('map')}">${BACK}</button><h2>${nameOf(th)}</h2></header>
    <main class="fill"><div class="wrap">${progHtml}<div class="stages">${T.st.map((n, k) => { const op = S.open || k === 0 || st[k - 1] > 0;
      const icon = k === 5 ? monster(i) : k === 7 ? `<span class="sico">${monster(i)}${img('crown', 'cr')}</span>` : img(op ? ic[k] : 'locked');
      return `<button class="stage ${op ? '' : 'locked'} ${k === now && op ? 'now' : ''} ${needRetry && st[k] < 3 ? 'retry' : ''}" data-k="${k}">${icon}<span><b>${t(n)}</b><small>${t(T.std[k])}</small>${starRow(st[k])}</span></button>`; }).join('')}</div></div></main></div>`);
  on($('#bk'), map); tune('menu');
  $$('.stage').forEach((b, k) => on(b, () => { if (b.classList.contains('locked')) return sfx('no'), toast(t('lockSt')); sfx('tap'); play(i, k); }));
}

/* ---------- khung trò chơi ---------- */
let missed;                                     // từ sai trong màn này
function mark(w, good) {                        // hộp nhớ 0..5: đúng lên, sai xuống; ngày ôn lại giãn dần
  if (!WORDS[w.id]) return;
  const x = S.w[w.id] || { b:0, t:0 };
  if (good) { if (!missed.has(w.id)) x.b = Math.min(5, x.b + (x.t <= today() ? 1 : 0)); } else { missed.add(w.id); x.b = Math.max(0, x.b - 1); }
  x.t = today() + (good ? [0,1,2,4,8,16][x.b] : 0); S.w[w.id] = x; save();
}
function shell(th, inner, quit) {
  show(`<div class="screen play" style="--c:${th.c};--d:${th.d}"><header class="top"><button class="x" id="q" aria-label="${t('quit')}">${X}</button><div class="prog"><i style="width:0"></i><span class="rider">${me()}</span></div><div class="combo"></div></header>${inner || '<main class="fill"></main>'}</div>`);
  on($('#q'), quit); tune('');
}
const prog = p => { $('.prog i').style.width = p * 100 + '%'; $('.rider').style.left = p * 100 + '%'; };
const combo = n => {
  if (n) { const r = $('.rider'); r.classList.remove('hop'); void r.offsetWidth; r.classList.add('hop'); qAdd('run', n, true); }
  $('.play')?.classList.toggle('fever', n >= 5);
  $('.combo').innerHTML = n > 1 ? `${n}<br>${t('combo')}` : ''; };

function play(i, k) {
  const th = THEMES[i]; missed = new Set(); topRun = 0; preload(th.words);
  const tier = i < 3 ? 0 : i < 8 ? 1 : i < NEWSEA ? 2 : i < NEWSEA + 2 ? 0 : i < NEWSEA + 5 ? 1 : i < SEA3 ? 2 : i < SEA3 + 3 ? 1 : 2, back = () => stages(i);
  const fin = (miss, good = true) => finish({ i, k, miss, good });
  if (k < 2) learn(th, th.words.slice(k * 5, k * 5 + 5), tier, back, fin);
  else if (k === 2) balloons(th, tier, back, fin);
  else if (k === 3) pairs(th, tier, back, fin);
  else if (k === 4) { shell(th, '', back); quiz(shuf(th.words).slice(0, 6 + tier).map(w => ({ w, type:'S' })), { th, tier, fin }); }
  else if (k === 5) boss(th, i, tier, back, fin);
  else if (k === 6) { shell(th, '', back); quiz(shuf(th.words).slice(0, 6 + tier).map(w => ({ w, type:'O' })), { th, tier, fin }); }
  else boss(th, i, tier, back, fin, true);
}

function learn(th, ws, tier, back, fin) {
  shell(th, '', back); let n = 0;
  const card = () => {
    const w = ws[n]; prog(n / (ws.length * 3));
    $('.fill').innerHTML = `<p class="ask">${t('say')}</p><article class="lcard">${pic(w)}<div class="sndrow"><span class="en w">${w.en}</span></div>
      <div class="sndrow">${spk()}<button class="snd s" id="slow" aria-label="${t('slow')}">${img('turtle')}</button></div><p class="mean">${bi(w)}</p>
      <div class="sen">${spk('s', 'sen')}<div><p class="en" lang="en">${w.s}</p><p lang="ja">${w.sja}</p><p lang="vi">${w.svi}</p></div></div></article><button class="btn" id="nx">${t(n < ws.length - 1 ? 'next' : 'quizGo')}</button>`;
    on($('#spk'), () => sayW(w)); on($('#slow'), () => sayW(w, .6)); on($('#sen'), () => sayS(w));
    on($('#nx'), () => { sfx('tap'); mark(w, true); if (++n < ws.length) card(); else quiz([...shuf(ws).map(w => ({ w, type:'L', text:1 })), ...shuf(ws).map(w => ({ w, type:'W' }))], { th, tier, fin, from:1 / 3 }); });
    later(() => sayW(w), 250);
  };
  card();
}

/* Câu đố. type: L nghe→hình, W hình→chữ, M chữ→nghĩa, S ghép chữ, O xếp câu, A nghe chữ cái
   o: {th, tier, fin, from, hook(good), stop()} */
function quiz(qs, o) {
  qs = [...qs]; const total = qs.length; let done = 0, miss = 0, run = 0;
  const box = $('.fill');
  const ask = () => {
    const q = qs.shift(), w = q.w; let firstTry = true;
    prog((o.from || 0) + (1 - (o.from || 0)) * done / total);
    $$(':scope > :not(.arena)', box).forEach(e => e.remove());
    const put = h => box.insertAdjacentHTML('beforeend', h);
    const right = async () => {
      const target = $('.tile.good', box) || $('.slots', box) || $('.line', box);
      sfx('ok'); done++; run = firstTry ? run + 1 : 0; combo(run); topRun = Math.max(topRun, run); burst(target); if (CHEERS[run]) shoutAt(target, CHEERS[run]); mark(w, firstTry); qAdd('ans', 1); prog((o.from || 0) + (1 - (o.from || 0)) * done / total);
      const k = tok;
      if (q.type === 'O') { await new Promise(r => later(r, 250)); if (k !== tok) return; await sayS(w); }
      else if (q.type !== 'L' && q.type !== 'A') { await new Promise(r => later(r, 250)); if (k !== tok) return; await sayW(w); }
      else await new Promise(r => later(r, 750));
      if (k !== tok) return; if (o.hook?.(true, w)) return;
      later(() => qs.length ? ask() : o.fin(miss), 250);
    };
    const wrong = () => {
      sfx('no'); run = 0; combo(0);
      if (firstTry) { miss++; mark(w, false); }
      firstTry = false; return o.hook?.(false, w);
    };
    if (q.type === 'S') return spell(w, o.tier, put, right, wrong);
    if (q.type === 'O') return order(w, o.tier, put, right, wrong);
    const hear = () => q.type === 'A' ? say('l_' + w.l, w.l) : sayW(w);
    const n = q.type === 'M' ? 3 : [3, 4, 6][o.tier];
    const pool = q.type === 'A' ? ABC : THEMES.find(x => x.id === w.th).words;
    const opts = shuf([w, ...shuf(pool.filter(x => x !== w && (q.type !== 'M' || mean(x) !== mean(w)))).slice(0, n - 1)]);
    const head = { L:`<p class="ask">${t('qL')}</p><div class="sndrow">${spk(q.text ? '' : 'xl')}${q.text ? `<span class="en word">${w.en}</span>` : ''}</div>`, A:`<p class="ask">${t('abcQ')}</p>${spk('xl')}`,
      W:`<p class="ask">${t('qW')}</p><div class="askpic">${pic(w)}</div>`, M:`<p class="ask">${t('qM')}</p><div class="sndrow">${spk()}<span class="en word">${w.en}</span></div>` }[q.type];
    const per = q.type === 'M' ? 1 : n === 6 ? 3 : n === 3 && q.type !== 'W' ? 3 : n === 3 ? 1 : 2;
    put(head + `<div class="choices" style="--n:${per}">${opts.map((x, i) => `<button class="tile" data-i="${i}" ${q.type === 'L' ? `aria-label="${i + 1}"` : ''}>${q.type === 'L' ? pic(x) : q.type === 'A' ? `<span class="en">${q.up ? x.l.toUpperCase() : x.l}</span>` : q.type === 'W' ? `<span class="en">${x.en}</span>` : mean(x)}</button>`).join('')}</div>`);
    on($('#spk'), hear); if (q.type !== 'W') later(hear, 200);
    let lock = false;
    $$('.tile', box).forEach((b, i) => on(b, () => {
      if (lock || b.classList.contains('bad')) return;
      if (opts[i] === w) { lock = true; b.classList.add('good'); right(); }
      else { b.classList.add('bad'); if (!wrong() && q.type !== 'W') later(hear, 450); }
    }));
  };
  ask();
}

function spell(w, tier, put, right, wrong) {
  const L = [...w.en], given = tier === 0 ? 1 : 0; let at = given, bad = 0;
  const extra = tier === 2 ? shuf([...'abcdefghijklmnoprstuwy'].filter(c => !L.includes(c))).slice(0, 2) : [];
  put(`<p class="ask">${t('qS')}</p><div class="sndrow askpic">${pic(w)}<div>${spk()}<p style="font-weight:700;margin-top:8px">${mean(w)}</p></div></div><div class="slots">${L.map((c, i) => `<b class="${i < given ? 'on' : ''}">${i < given ? c : ''}</b>`).join('')}</div>
    <div class="letters">${shuf([...L.slice(given), ...extra]).map(c => `<button>${c}</button>`).join('')}</div>`);
  on($('#spk'), () => sayW(w)); later(() => sayW(w), 200);
  const bs = $$('.letters button');
  bs.forEach(b => on(b, () => {
    if (at >= L.length || b.classList.contains('used')) return;
    if (b.textContent === L[at]) {
      bs.forEach(x => x.classList.remove('hint')); b.classList.add('used'); const s = $$('.slots b')[at]; s.textContent = L[at]; s.classList.add('on'); at++; bad = 0;
      if (at === L.length) { $('.slots').classList.add('done'); right(); } else { sfx('tap'); say('l_' + b.textContent, b.textContent); }
    } else {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); wrong();
      if (++bad > 1) bs.find(x => !x.classList.contains('used') && x.textContent === L[at])?.classList.add('hint');
    }
  }));
}

function order(w, tier, put, right, wrong) {
  const parts = w.s.trim().split(' '), given = tier === 0 ? 1 : 0; let at = given, bad = 0;
  const low = new Set(parts.map(x => x.toLowerCase().replace(/[^a-z']/g, '')));
  const extra = tier === 2 ? [shuf(ALL.filter(x => x !== w && !low.has(x.en)))[0].en] : [];
  const rest = [...parts.slice(given), ...extra], needLen = parts.length - given;
  let list = shuf(rest);
  if (new Set(rest).size > 1) {
    for (let i = 0; i < 20 && list.slice(0, needLen).every((x, j) => x === parts[given + j]); i++) list = shuf(rest);
    if (list.slice(0, needLen).every((x, j) => x === parts[given + j])) { const j = list.findIndex(x => x !== list[0]); if (j > 0) [list[0], list[j]] = [list[j], list[0]]; }
  }
  put(`<p class="ask">${t('qO')}</p><div class="sndrow askpic">${pic(w)}<div>${spk()}<p class="smean">${S.lang === 'vi' ? w.svi : w.sja}</p></div></div>
    <div class="line" lang="en">${given ? `<span class="en">${parts[0]}</span>` : ''}</div>
    <div class="chunks" lang="en">${list.map(c => `<button>${c}</button>`).join('')}</div>`);
  on($('#spk'), () => sayS(w)); later(() => sayS(w), 200);
  const bs = $$('.chunks button');
  bs.forEach(b => on(b, () => {
    if (at >= parts.length || b.classList.contains('used')) return;
    if (b.textContent === parts[at]) {
      bs.forEach(x => x.classList.remove('hint')); b.classList.add('used');
      const s = document.createElement('span'); s.className = 'en'; s.textContent = parts[at]; $('.line').append(s);
      at++; bad = 0;
      if (at === parts.length) { $('.line').classList.add('done'); right(); } else sfx('tap');
    } else {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); wrong();
      if (++bad > 1) bs.find(x => !x.classList.contains('used') && x.textContent === parts[at])?.classList.add('hint');
    }
  }));
}

function balloons(th, tier, back, fin) {
  shell(th, `<main class="sky"><div class="goal">${spk('s')}<span class="en"></span></div></main>`, back);
  const sky = $('.sky'), secs = [9, 7.5, 6][tier], order = shuf(th.words), cols = ['#ff5d6e','#ffb52e','#4fc36b','#a06cf0','#ff8a3c','#f07ac0'];
  let n = 0, miss = 0, run = 0, w, sinceT = 0, lane = 0, first, busy = false;
  const target = () => { w = order[n]; first = true; busy = false; sinceT = 9; prog(n / order.length); $('.goal .en').textContent = tier < 2 ? w.en : '? ? ?'; sayW(w); };
  const spawn = () => {
    if (busy) return;
    const has = $$('.balloon:not(.gone)').some(b => b.w === w && b.getBoundingClientRect().bottom > sky.getBoundingClientRect().top + 170);
    const x = !has && sinceT > 0 ? w : shuf(th.words.filter(a => a !== w))[0]; sinceT = x === w ? 0 : sinceT + 1;
    const lanes = innerWidth > 700 ? 5 : 3; lane = (lane + 1 + rnd(lanes - 1)) % lanes;
    const b = document.createElement('button'), c = cols[rnd(6)]; b.className = 'balloon'; b.w = x;
    b.style.cssText = `left:calc(${(lane + .5) / lanes * 100}% - clamp(46px,10.5vw,65px));animation-duration:${secs}s`;
    b.innerHTML = `<svg class="b" viewBox="0 0 100 140"><path d="M50 116Q42 126 52 140" fill="none" stroke="#12344a" stroke-width="2"/><path d="M50 4C78 4 96 26 96 54S68 110 50 112 4 82 4 54 22 4 50 4Z" fill="${c}"/><path d="M42 120L50 110 58 120Z" fill="${c}"/><ellipse cx="50" cy="50" rx="35" ry="36" fill="#fff" opacity=".88"/><path d="M14 40Q18 22 32 14" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" opacity=".7"/></svg>${pic(x)}`;
    b.addEventListener('animationend', e => { if (e.target === b) b.remove(); });
    const hit = () => {
      if (busy || b.classList.contains('gone')) return;
      if (x === w) { busy = true; b.classList.add('gone'); burst(b); sfx('pop'); setTimeout(() => sfx('ok'), 90); mark(w, first); qAdd('ans', 1); run = first ? run + 1 : 0; topRun = Math.max(topRun, run); if (CHEERS[run]) shoutAt(b, CHEERS[run]); combo(run); later(() => b.remove(), 260);
        n++; prog(n / order.length); later(() => n < order.length ? target() : fin(miss), 700); }
      else { sfx('no'); run = 0; combo(0); if (first) { miss++; mark(w, false); } first = false; b.classList.remove('wob'); void b.offsetWidth; b.classList.add('wob'); later(() => sayW(w), 350); }
    };
    b.addEventListener('pointerdown', hit); on(b, hit);
    sky.append(b);
  };
  on($('#spk'), () => sayW(w));
  target(); spawn(); const iv = setInterval(() => { if (!document.hidden) spawn(); }, [1300, 1100, 900][tier]); offs.push(() => clearInterval(iv));
}

function pairs(th, tier, back, fin) {
  const ws = shuf(th.words).slice(0, [5, 6, 6][tier]), cards = shuf(ws.flatMap(w => [{ w, p:1 }, { w }]));
  shell(th, `<main class="fill"><p class="ask">${t('qC')}</p><div class="pairs">${cards.map((_, i) => `<button class="card" aria-label="${i + 1}">${img('sparkles', 'q')}</button>`).join('')}</div></main>`, back);
  let open = [], done = 0, tries = 0, run = 0, busy = false;
  const seen = new Set(); let miss = 0;
  const els = $$('.card');
  els.forEach((e, i) => on(e, () => {
    if (busy || e.classList.contains('open')) return;
    const c = cards[i]; sfx('tap'); e.classList.add('open'); e.innerHTML = c.p ? pic(c.w) : `<span class="en">${c.w.en}</span>`; sayW(c.w); open.push(i);
    if (open.length < 2) return;
    const [a, b] = open; open = []; tries++;
    if (cards[a].w === cards[b].w) { done++; run++; topRun = Math.max(topRun, run); burst(e); combo(run); prog(done / ws.length); mark(c.w, true); qAdd('ans', 1); later(() => sfx('ok'), 200); els[a].classList.add('done'); els[b].classList.add('done'); if (done === ws.length) later(() => fin(miss), 1100); }
    else { run = 0; combo(0); if (seen.has(a) && seen.has(b)) miss++; busy = true; later(() => { for (const j of [a, b]) { els[j].classList.remove('open'); els[j].innerHTML = img('sparkles', 'q'); } busy = false; }, 1100); }
    seen.add(a); seen.add(b);
  }));
}

function boss(th, i, tier, back, fin, hard = false) {
  shell(th, '', back); tune('boss');
  let ws = shuf(th.words);
  if (hard) { const ex = shuf(th.words).slice(0, 4); if (ex[0] === ws[ws.length - 1]) ex.push(ex.shift()); ws = [...ws, ...ex]; }
  const kinds = hard
    ? [['L','W','M','L','W','M','S','O','W','M','S','O','S','O'], ['L','W','M','W','L','S','M','O','W','S','O','S','O','S'], ['L','W','M','S','W','O','M','S','O','S','O','S','O','O']][tier]
    : [['L','W','M','L','W','M','L','W','L','W'], ['L','W','S','M','L','W','S','M','L','W'], ['L','S','M','W','S','L','S','M','W','S']][tier];
  const maxHp = ws.length; let hp = maxHp, hearts = hard ? [4, 4, 3][tier] : (tier ? 4 : 5); const full = hearts;
  $('.fill').innerHTML = `<div class="arena">${me()}<div class="hp">${hard ? img('crown', 'cr') : ''}${S.lang === 'vi' ? th.mvi : th.mja}<div class="bar"><i style="width:100%"></i></div><div class="hearts"></div></div>${monster(i)}</div>`;
  const hs = () => { $('.hearts').innerHTML = Array.from({ length:full }, (_, j) => img('red-heart', j < hearts ? '' : 'o')).join(''); }; hs();
  const hit = s => { const e = $('.arena ' + s); e.classList.remove('hit'); void e.getBoundingClientRect(); e.classList.add('hit'); };
  let hurt = null;
  quiz(ws.map((w, j) => ({ w, type:kinds[j] })), { th, tier, fin, hook(good, w) {
    if (good) { hp--; $('.hp .bar i').style.width = hp / maxHp * 100 + '%'; shoot($('.arena .dragon'), $('.arena .monster'), 'fire').then(() => { if ($('.arena')) { hit('.monster'); burst($('.arena .monster'), 8); } }); hurt = null; return false; }
    if (hurt === w) return false;             // mỗi câu mất nhiều nhất một tim
    hurt = w; hearts--; hs(); shoot($('.arena .monster'), $('.arena .dragon'), 'goo').then(() => $('.arena') && hit('.dragon'));
    if (hearts <= 0) { $$('.tile,.letters button,.chunks button').forEach(b => b.disabled = true); later(() => fin(9, false), 900); return true; }
    return false;
  } });
}

/* ---------- kết quả ---------- */
let playStart = Date.now();
function bumpDay() {                             // chuỗi ngày học
  const d = today(); if (S.day === d) return false;
  S.streak = S.day === d - 1 ? S.streak + 1 : 1; S.day = d; return true;
}
function finish({ i, k, miss, good, special, dbl, note:extra }) {
  tune('');
  const again = special || (() => play(i, k)), stars = !good ? 0 : miss === 0 ? 3 : miss <= 2 ? 2 : 1;
  const L0 = level().l; let xp = good ? 30 + stars * 10 + (k === 7 ? 50 : k === 5 ? 30 : 0) : 10, coins = good ? 5 + stars * 5 + (k === 7 ? 30 : k === 5 ? 15 : 0) : 2, newFriend = false;
  if (dbl) coins *= 2;
  const bonus = good && topRun >= 3 ? Math.min(10, topRun) : 0; coins += bonus;
  const wasPassed = i >= 0 && passed(i);
  const openBefore = i >= 0 ? THEMES.map((_, idx) => isOpen(idx)) : [];
  if (i >= 0 && good) { const st = S.stars[THEMES[i].id]; newFriend = k === 5 && !st[5]; st[k] = Math.max(st[k], stars); }
  if (i === -1 && good) S.abc = Math.max(S.abc, stars);
  S.xp += xp; S.coins += coins; save();
  if (i <= -2) qAdd('mini', 1);
  if (good && i >= 0) qAdd('stage', 1);
  if (good && stars === 3) qAdd('star3', 1);
  const L = level(), up = L.l > L0, evo = stageOf(L.l) > stageOf(L0), rest = Date.now() - playStart > 20 * 6e4; if (rest) playStart = Date.now();
  const hero = newFriend ? monster(i) : (evo || up || !good) ? me() : '';
  const nowPassed = i >= 0 && passed(i);
  const justPassed = i >= 0 && good && !wasPassed && nowPassed;
  const newlyOpened = justPassed && THEMES.some((_, idx) => !openBefore[idx] && isOpen(idx));
  let nxTxt = '', nxAct = null, passNote = '';
  if (i >= 0 && good) {
    const hasNext = newlyOpened || (i < THEMES.length - 1 && isOpen(i + 1));
    if (justPassed && hasNext) {
      nxTxt = t('nextIsl'); nxAct = map;
      if (newlyOpened) passNote = t('newIslOpen');
    } else if (k < 7) {
      nxTxt = t('nextSt'); nxAct = () => play(i, k + 1);
    } else if (nowPassed) {
      if (hasNext) { nxTxt = t('nextIsl'); nxAct = map; }
    } else {
      nxTxt = t('moreStars'); nxAct = () => stages(i);
      passNote = missMsg(i);
    }
  }
  const missList = [...(missed || [])].map(id => WORDS[id]).filter(Boolean).slice(0, 5);
  show(`<div class="screen res"><main class="fill">${hero}<h2>${good ? t('clear') : t('lose')}</h2>${newFriend ? `<p class="note">${(S.lang === 'vi' ? THEMES[i].mvi + ' ' : THEMES[i].mja) + t('bossWin')}</p>` : ''}
    ${good ? `<div class="big" role="img" aria-label="${stars}/3">${[1,2,3].map(n => img('star', n > stars ? 'o' : '')).join('')}</div>` : `<p>${t('loseSub')}</p>`}
    <div class="gain"><span>${img('sparkles')}+${xp}</span><span id="gcoins">${img('coin')}+${coins}</span></div>
    ${good ? `<button class="chest" id="chest" type="button">${img('wrapped-gift')}<span>${t('chest')}</span></button>` : ''}
    <div class="bar"><i style="width:${L.xp / L.need * 100}%"></i></div>${up ? `<p class="note">${evo ? t('evo') : t('lvup')} ${t('lv')} ${L.l}</p>` : ''}${passNote ? `<p class="note">${passNote}</p>` : ''}${extra ? `<p class="note">${extra}</p>` : ''}${bonus ? `<p>${t('bonus')} +${bonus}</p>` : ''}${i >= 0 && good && (k < 2 || newFriend) ? `<p>${t('deco')}</p>` : ''}${rest ? `<p class="note">${t('rest')}</p>` : ''}
    ${missList.length ? `<div class="missed"><p>${t('missTitle')}</p><div class="mlist">${missList.map(w => `<button class="mword" data-w="${w.id}" type="button">${pic(w)}<span class="en">${w.en}</span></button>`).join('')}</div></div>` : ''}
    <div class="row">${nxTxt ? `<button class="btn" id="nx">${nxTxt}</button>` : ''}<button class="btn ${nxTxt ? 'alt' : ''}" id="ag">${t('again')}</button><button class="btn alt" id="mp">${t('toMap')}</button></div></main></div>`);
  let chestOpened = false;
  const claimUnopened = () => {
    if (!good || chestOpened) return;
    chestOpened = true;
    const ex = 5 + rnd(21); S.coins += ex; coins += ex; save();
  };
  on($('#chest'), () => {
    if (chestOpened) return;
    chestOpened = true;
    const ch = $('#chest'), missing = STICKERS.filter(x => !S.stk.includes(x));
    ch.classList.add('open'); ch.disabled = true;
    if (missing.length && Math.random() < .25) {
      const st = missing[rnd(missing.length)];
      S.stk.push(st); save(); qAdd('chest', 1);
      sfx('chest'); burst(ch, 16);
      ch.innerHTML = `${img(st)}<span><b>${t('stkNew')}</b></span>`;
    } else {
      const ex = 5 + rnd(21); S.coins += ex; coins += ex; save(); qAdd('chest', 1);
      $('#gcoins').innerHTML = `${img('coin')}+${coins}`;
      sfx('coin'); burst(ch, 14);
      ch.innerHTML = `${img('coin')}<span><b>+${ex}</b></span>`;
    }
  });
  if (good) {
    sfx(up ? 'lv' : 'win'); const p = rnd(PRAISE.length); later(() => say('p_' + p, PRAISE[p]), 900);
    $('.fill').insertAdjacentHTML('beforeend', Array.from({ length:26 }, (_, n) => `<i class="conf" style="left:${2 + rnd(92)}%;background:${['#ffc93d','#ff5d4d','#5fe0d0','#fff','#a88bff'][n % 5]};animation-delay:${rnd(9) / 10}s"></i>`).join(''));
  }
  $$('.mword').forEach(b => on(b, () => { const w = WORDS[b.dataset.w]; if (w) sayW(w); }));
  on($('#nx'), () => { claimUnopened(); sfx('tap'); nxAct(); });
  on($('#ag'), () => { claimUnopened(); again(); });
  on($('#mp'), () => { claimUnopened(); map(); });
}

/* ---------- ABC ---------- */
function abc() {
  const th = { c:'#ffe3a3', d:'#b97a1e' };
  show(`<div class="screen th" style="--c:${th.c};--d:${th.d}"><header class="top"><button class="x" id="bk" aria-label="${t('map')}">${BACK}</button><h2>${t('abc')}</h2></header><main class="fill"><div class="wrap"><p class="ask" style="margin-bottom:12px">${t('abcHow')}</p>
    <div class="abc">${ABC.map(a => `<button>${a.l.toUpperCase()} ${a.l}${img(a.pic)}<small>${a.en}</small></button>`).join('')}</div><div class="row"><button class="btn" id="qz">${t('abcQuiz')}</button></div></div></main></div>`);
  on($('#bk'), map); tune('menu');
  $$('.abc button').forEach((b, i) => on(b, async () => { $$('.abc .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); const a = ABC[i]; toast(`${a.en} = ${mean(a)}`); if (await say('l_' + a.l, a.l)) say('w_' + a.en, a.en); }));
  const run = () => { missed = new Set(); shell(th, '', abc); quiz(shuf(ABC).slice(0, 10).map((w, i) => ({ w, type:'A', up:i % 2 === 0 })), { th, tier:1, fin:m => finish({ i:-1, k:0, miss:m, good:true, special:run }) }); topRun = 0; };
  on($('#qz'), run);
}

/* ---------- ôn tập ---------- */
const fl = n => S.lang === 'vi' ? `${t('floor')} ${n}` : `${n}${t('floor')}`;
function review() {
  syncQ();
  const ids = Object.keys(S.w), ok = ids.length >= 5, ok10 = ids.length >= 10;
  const qs = dayQuests(), allGot = S.q.g.every(Boolean);
  const qHtml = `<section class="quests"><div class="qhead"><h2>${t('qTitle')}</h2><span class="qbon ${allGot ? 'done' : ''}">${img('coin')}${allGot ? t('qAllDone') : t('qBonus')}</span></div>
    <div class="qlist">${qs.map(([id, goal, ic], idx) => {
      const n = Math.min(goal, S.q.n[idx]), got = S.q.g[idx], ready = !got && n >= goal;
      return `<button class="qcard ${ready ? 'ready' : ''} ${got ? 'got' : ''}" data-qi="${idx}" ${ready ? '' : 'disabled'}>${img(ic)}<span class="qbody"><b>${t('q_' + id)}</b><span class="bar"><i style="width:${n / goal * 100}%"></i></span><small>${n} / ${goal}</small></span><span class="qact">${got ? img('star') : ready ? `<span class="qget">${img('coin')}+20</span>` : `<span class="price">${img('coin')}20</span>`}</span></button>`;
    }).join('')}</div></section>`;
  const games = [['fly','rocket',ok,t('need5'),S.best ? `${t('best2')} ${S.best} ${t('pts')}` : ''],['whack','',ok,t('need5'),S.whack ? `${t('best2')} ${S.whack} ${t('pts')}` : ''],['race','racing-car',ok,t('need5'),S.race ? `${t('wins')} ${S.race}` : ''],['guess','magnifying-glass-tilted-left',ok,t('need5'),S.guess ? `${t('best2')} ${S.guess} ${t('pts')}` : ''],['catch','basket',ok,t('need5'),''],['feed','fork-and-knife-with-plate',level().l > 1,t('egg'),''],['echo','ear',ok,t('need5'),''],['tower','tokyo-tower',ok10,t('need10'),S.tower ? `${t('best2')} ${fl(S.tower)}` : ''],['isle','desert-island',ids.length > 0,t('need5'),'']];
  frame('review', 'page', `<div class="wrap"><div class="home today">${me()}<div class="stat"><h2>${t('daily')}</h2><span>${ok ? t('dailyD') : t('dailyNo')}</span><span>${S.day === today() ? t('dailyDone') : t('dailyBonus')}</span>
    <span><b>${alive()}</b> ${t('streak')}</span>${ok ? `<button class="btn" id="go">${t('start')}</button>` : ''}</div></div>${qHtml}
    <div class="stages hub">${games.map(([k, ic, op, why, more]) => `<button class="stage ${op ? '' : 'locked'}" id="g-${k}">${op ? (ic ? img(ic) : monster(1)) : img('locked')}<span><b>${t(k)}</b><small>${op ? t(k + 'D') : why}</small>${more ? `<small><b>${more}</b></small>` : ''}</span></button>`).join('')}</div></div>`, review);
  [['fly', fly], ['whack', whack], ['race', race], ['guess', guess], ['catch', catchL], ['feed', feed], ['echo', echo], ['tower', tower], ['isle', myIsle]].forEach(([k, f]) => on($('#g-' + k), () => { if ($('#g-' + k).classList.contains('locked')) return sfx('no'); sfx('tap'); f(); }));
  $$('.qcard.ready').forEach(b => on(b, () => {
    const idx = +b.dataset.qi; if (S.q.g[idx]) return;
    S.q.g[idx] = true; const all = S.q.g.every(Boolean), add = all ? 50 : 20;
    S.coins += add; save(); sfx(all ? 'lv' : 'coin');
    toast(all ? `${t('qAllDone')} +${add}` : '+20');
    review(); burst($(`.qcard[data-qi="${idx}"]`), all ? 16 : 10);
  }));
  on($('#go'), daily);
}
function daily() {
  missed = new Set(); topRun = 0;
  const ids = shuf(Object.keys(S.w)).sort((a, b) => (S.w[a].t > today()) - (S.w[b].t > today()) || S.w[a].b - S.w[b].b).slice(0, 10), th = { c:'#8fdce0', d:'#0b6480' };
  preload(ids.map(i => WORDS[i])); shell(th, '', review);
  quiz(shuf(ids).map((id, i) => { const b = S.w[id].b; return { w:WORDS[id], type:b < 2 ? 'LWM'[i % 3] : 'LWMS'[i % 4] }; }), { th, tier:1, fin:m => { const dbl = bumpDay(); finish({ i:-2, k:0, miss:m, good:true, special:daily, dbl }); } });
}

/* ---------- hiệu ứng ---------- */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const mid = e => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
function fx(cls, x, y, html, frames, ms) {
  const e = document.createElement('i'); e.className = 'fx ' + cls; e.style.cssText = `left:${x}px;top:${y}px`; e.innerHTML = html; app.append(e);
  return e.animate(frames, { duration:ms, easing:'ease-out', fill:'forwards' }).finished.then(() => e.remove(), () => e.remove());
}
function burst(el, n = 12) {
  if (calm || !el) return; const [x, y] = mid(el);
  for (let i = 0; i < n; i++) { const a = i / n * 6.28 + Math.random(), d = 50 + rnd(70);
    fx('dot', x, y, '', [{ transform:'translate(-50%,-50%) scale(1.2)', opacity:1 }, { transform:`translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(.2)`, opacity:0 }], 600).catch(() => {});
    app.lastChild.style.background = ['#ffc93d','#ff5d4d','#5fe0d0','#fff','#a88bff'][i % 5]; }
}
const shoutAt = (el, txt) => { const [x, y] = mid(el); fx('shout', Math.min(innerWidth - 90, Math.max(90, x)), y, txt, calm ? [{ opacity:1 }, { opacity:0 }] : [{ transform:'translate(-50%,-20%) scale(.5)', opacity:1 }, { transform:'translate(-50%,-110%) scale(1.15)', opacity:1, offset:.4 }, { transform:'translate(-50%,-170%) scale(1)', opacity:0 }], 1000); };
function shoot(from, to, cls) {                 // quả cầu lửa bay từ nhân vật này sang nhân vật kia
  if (calm) return Promise.resolve(); const [x, y] = mid(from), [u, v] = mid(to);
  return fx('ball ' + cls, x, y, '', [{ transform:'translate(-50%,-50%) scale(.4)' }, { transform:`translate(calc(-50% + ${(u - x) / 2}px),calc(-50% + ${(v - y) / 2 - 46}px)) scale(1.3)` }, { transform:`translate(calc(-50% + ${u - x}px),calc(-50% + ${v - y}px)) scale(1)` }], 380);
}
let topRun = 0;                                 // chuỗi đúng dài nhất trong màn
const CHEERS = { 3:'Nice!', 5:'Super!', 7:'Amazing!', 10:'Perfect!' };

/* ---------- Bay cùng rồng ---------- */
const known = () => Object.keys(S.w).map(id => WORDS[id]);
function fly() {
  missed = new Set(); topRun = 0; const th = { c:'#49b8ee', d:'#0b6480' }, N = 20;
  const all = known(), ws = []; while (ws.length < N) ws.push(...shuf(all).sort((a, b) => S.w[a.id].b - S.w[b.id].b).slice(0, 12)); ws.length = N; preload(ws);
  shell(th, `<main class="sky fly"><div class="goal">${spk('s')}<span class="en"></span><span class="hearts"></span></div><div class="flyer">${me()}</div><p class="tip">${t('flyQ')}</p></main>`, review); tune('fly');
  const sky = $('.sky'), me1 = $('.flyer'); let lane = 1, n = 0, hearts = 3, miss = 0, run = 0, score = 0, anim, w;
  const hs = () => { $('.hearts').innerHTML = [1,2,3].map(i => img('red-heart', i > hearts ? 'o' : '')).join(''); }; hs();
  const go = l => { lane = Math.max(0, Math.min(2, l)); me1.style.top = `${lane * 29 + 13}%`; }; go(1);
  sky.addEventListener('pointerdown', e => { if (e.target.closest('.snd')) return; const r = sky.getBoundingClientRect(); go(Math.floor(((e.clientY - r.top) / r.height * 100 - 13) / 29)); });
  const key = e => { if (e.key === 'ArrowUp') go(lane - 1); if (e.key === 'ArrowDown') go(lane + 1); }; addEventListener('keydown', key);
  const vis = () => { if (anim) document.hidden ? anim.pause() : anim.play(); }; document.addEventListener('visibilitychange', vis);
  offs.push(() => { removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); anim?.cancel(); });
  on($('#spk'), () => sayW(w));
  const wave = () => {
    w = ws[n]; const box = document.createElement('div'); box.className = 'wave';
    const opts = shuf([w, ...shuf(THEMES.find(x => x.id === w.th).words.filter(x => x !== w)).slice(0, 2)]);
    box.innerHTML = opts.map((x, i) => `<div class="bub" style="top:${i * 29 + 13}%">${pic(x)}</div>`).join(''); $$('.bub', box).forEach((b, i) => { b.w = opts[i]; });
    sky.append(box); $('.goal .en').textContent = w.en; sayW(w); prog(n / N);
    const k = tok; anim = box.animate([{ transform:`translateX(${sky.clientWidth}px)` }, { transform:`translateX(${me1.offsetLeft + me1.offsetWidth * .55}px)` }], { duration:Math.max(3000, 5600 - n * 140), fill:'forwards' });
    anim.finished.then(() => {
      if (k !== tok) return; const b = $$('.bub', box)[lane], ok = opts[lane] === w; n++; mark(w, ok);
      if (ok) { run++; topRun = Math.max(topRun, run); score += 10 + Math.min(run, 10) * 2; qAdd('ans', 1); sfx('ok'); burst(b); b.classList.add('eat'); if (CHEERS[run]) shoutAt(me1, CHEERS[run]); }
      else { run = 0; miss++; hearts--; hs(); sfx('no'); me1.classList.remove('shake'); void me1.offsetWidth; me1.classList.add('shake'); $$('.bub', box)[opts.indexOf(w)].classList.add('right'); sayW(w); }
      combo(run); prog(n / N);
      later(() => { box.remove(); if (hearts && n < N) return wave(); const rec = score > S.best; if (rec) S.best = score;
        finish({ i:-3, k:0, miss, good:hearts > 0, special:fly, note:`${score} ${t('pts')}${rec ? ' ・ ' + t('rec') : ''}` }); }, ok ? 550 : 1500);
    }, () => {});
  };
  later(wave, 900);
}

/* ---------- Cho rồng ăn ---------- */
function feed() {
  missed = new Set(); topRun = 0; const th = { c:'#ffd98a', d:'#a35c00' }, foods = Object.keys(WANT).map(id => WORDS[id]);
  const mine = foods.filter(w => S.w[w.id]), pool = mine.length >= 6 ? mine : foods.filter(w => w.th === 'fruits'), ask = shuf(pool).slice(0, 8);
  while (ask.length < 8) { const rest = shuf(pool.filter(x => x !== ask[ask.length - 1])); ask.push(...rest.slice(0, 8 - ask.length)); }
  preload(pool);
  shell(th, `<main class="fill feed"><p class="ask">${t('feedQ')}</p><div class="eater"><div class="think">${spk()}<span class="en"></span></div>${me()}</div><div class="choices" style="--n:4"></div></main>`, review); tune('menu');
  let n = 0, miss = 0, run = 0, first, lock, w;
  const hear = () => say('f_' + w.en, `Can I have ${WANT[w.en]} ${w.en}, please?`); on($('#spk'), hear);
  const next = () => {
    w = ask[n]; first = true; lock = false; prog(n / ask.length); $('.think .en').textContent = `${w.en}`;
    const opts = shuf([w, ...shuf(pool.filter(x => x !== w)).slice(0, 3)]);
    $('.choices').innerHTML = opts.map((x, i) => `<button class="tile" aria-label="${i + 1}">${pic(x)}</button>`).join(''); later(hear, 250);
    $$('.tile').forEach((b, i) => on(b, async () => {
      if (lock || b.classList.contains('bad')) return; const x = opts[i], k = tok, d = $('.eater .dragon');
      if (x === w) {
        lock = true; n++; run = first ? run + 1 : 0; topRun = Math.max(topRun, run); combo(run); if (S.w[w.id]) mark(w, first); qAdd('ans', 1); prog(n / ask.length);
        const [a, c] = mid(b), [u, v] = mid(d); b.style.visibility = 'hidden';
        if (!calm) await fx('bite', a, c, pic(w), [{ transform:'translate(-50%,-50%)' }, { transform:`translate(calc(-50% + ${u - a}px),calc(-50% + ${v - c}px)) scale(.3)` }], 450);
        if (k !== tok) return; sfx('ok'); burst(d, 9); d.classList.add('munch'); await say(n < ask.length ? 'd_yum' : 'd_full', n < ask.length ? 'Yummy! Thank you!' : "I'm full! Thank you!");
        if (k !== tok) return; d.classList.remove('munch');
        n < ask.length ? next() : finish({ i:-4, k:0, miss, good:true, special:feed, note:t('full') });
      } else { sfx('no'); b.classList.add('bad'); run = 0; combo(0); if (first) { miss++; if (S.w[w.id]) mark(w, false); } first = false; if (await say('d_no', 'No, thank you.') && k === tok && !lock) hear(); }
    }));
  };
  next();
}

/* ---------- Nhớ theo rồng ---------- */
function echo() {
  missed = new Set(); topRun = 0; const th = { c:'#c3a6ff', d:'#5a37a0' }, LENS = [2,2,3,3,3,4,4,5], all = known();
  shell(th, `<main class="fill echo"><p class="ask">${t('echoQ')}</p><div class="echo-top">${me()}${spk()}<div class="edots"></div></div><div class="choices" style="--n:3"></div></main>`, review);
  const box = $('.echo'); let r = 0, miss = 0, run = 0, speaking = false, seq = [], opts = [], at = 0, badRound = false, marked;
  const drawDots = () => { $('.edots').innerHTML = seq.map((_, i) => `<i class="${i < at ? 'on' : ''}"></i>`).join(''); };
  const speakSeq = async () => {
    speaking = true; box.classList.add('busy'); const k = tok;
    for (let i = 0; i < seq.length; i++) {
      if (k !== tok) return;
      const d = $('.echo-top .dragon'); d?.classList.remove('hop'); void d?.offsetWidth; d?.classList.add('hop');
      await sayW(seq[i]);
      if (k !== tok) return;
      if (i < seq.length - 1) { await new Promise(res => later(res, 300)); if (k !== tok) return; }
    }
    speaking = false; box.classList.remove('busy');
  };
  on($('#spk'), () => { if (!speaking) speakSeq(); });
  const round = () => {
    opts = shuf(all).slice(0, Math.min(6, all.length)); seq = shuf(opts).slice(0, LENS[r]); preload(opts);
    at = 0; badRound = false; marked = new Set(); speaking = true; box.classList.add('busy');
    prog(r / LENS.length); drawDots();
    $('.choices', box).innerHTML = opts.map((w, i) => `<button class="tile" data-i="${i}" aria-label="${i + 1}">${pic(w)}</button>`).join('');
    $$('.tile', box).forEach((b, i) => on(b, () => {
      if (speaking || b.classList.contains('good')) return;
      const w = opts[i];
      if (w === seq[at]) {
        sfx('ok'); b.classList.add('good'); burst(b, 8); qAdd('ans', 1);
        if (!marked.has(w.id)) { marked.add(w.id); mark(w, true); }
        at++; drawDots();
        if (at === seq.length) {
          speaking = true; box.classList.add('busy');
          run = badRound ? 0 : run + 1; topRun = Math.max(topRun, run); combo(run);
          if (CHEERS[run]) shoutAt(b, CHEERS[run]);
          r++; prog(r / LENS.length);
          later(() => r < LENS.length ? round() : finish({ i:-5, k:0, miss, good:true, special:echo }), 750);
        }
      } else {
        sfx('no'); run = 0; combo(0); b.classList.remove('bad'); void b.offsetWidth; b.classList.add('bad');
        if (!badRound) { badRound = true; miss++; mark(seq[at], false); }
        speaking = true; box.classList.add('busy'); at = 0;
        later(() => { $$('.tile', box).forEach(x => x.classList.remove('good', 'bad')); drawDots(); speakSeq(); }, 650);
      }
    }));
    later(speakSeq, 350);
  };
  round();
}

/* ---------- Tháp rồng ---------- */
function tower() {
  missed = new Set(); topRun = 0; const th = { c:'#8fd0c0', d:'#1f6b5c' }, all = known();
  const low = shuf(all).sort((a, b) => S.w[a.id].b - S.w[b.id].b);
  let ws;
  if (low.length >= 20) ws = shuf(low.slice(0, 20));
  else { const p1 = shuf(low), p2 = shuf(low.slice(0, 20 - low.length)); if (p1[p1.length - 1] === p2[0]) [p1[0], p1[p1.length - 1]] = [p1[p1.length - 1], p1[0]]; ws = [...p1, ...p2]; }
  preload(ws);
  shell(th, '', review); tune('boss');
  let floor = 1, cleared = 0, hearts = 3, hurt = -1;
  $('.fill').innerHTML = `<div class="arena towerbar">${me()}<div class="tinfo"><b class="fl"></b><div class="hearts"></div></div>${img('tokyo-tower', 'tico')}</div>`;
  const hs = () => { $('.towerbar .hearts').innerHTML = [1,2,3].map(j => img('red-heart', j > hearts ? 'o' : '')).join(''); };
  const setFl = () => { $('.towerbar .fl').textContent = `${fl(floor)} / 20`; };
  hs(); setFl();
  const done = (miss, good = true) => {
    const rec = cleared > S.tower; if (rec) S.tower = cleared;
    const note = `${good ? '' : t('towerAt') + ' '}${fl(cleared)} / 20${rec ? ' ・ ' + t('rec') : ''}`;
    finish({ i:-6, k:0, miss, good, special:tower, note });
  };
  const qs = ws.map((w, f) => ({ w, type:f < 5 ? 'LM'[f % 2] : f < 10 ? 'LWM'[(f - 5) % 3] : f < 15 ? 'WSM'[(f - 10) % 3] : 'SOW'[(f - 15) % 3] }));
  quiz(qs, { th, tier:1, fin:m => done(m, true), hook(good) {
    if (good) {
      cleared++; hurt = -1;
      if ((cleared === 5 || cleared === 10 || cleared === 15) && hearts < 3) { hearts++; hs(); burst($('.towerbar .hearts'), 8); toast(t('heal')); }
      if (cleared < 20) { floor = cleared + 1; setFl(); }
      return false;
    }
    if (hurt === floor) return false;
    hurt = floor; hearts--; hs();
    const d = $('.towerbar .dragon'); d.classList.remove('hit'); void d.getBoundingClientRect(); d.classList.add('hit');
    if (hearts <= 0) { $$('.tile,.letters button,.chunks button').forEach(b => b.disabled = true); later(() => done(9, false), 900); return true; }
    return false;
  } });
}

/* ---------- Đập quái vật ---------- */
function whack() {
  missed = new Set(); topRun = 0;
  const th = { c:'#8fd878', d:'#2c7a3b' }, all = known();
  const dur = (window.__whack > 0 ? window.__whack : 60) * 1000;
  let bag = [], prev = null;
  const pickWord = () => {
    if (!bag.length) bag = shuf(shuf(all).sort((a, b) => S.w[a.id].b - S.w[b.id].b).slice(0, Math.min(all.length, 12)));
    if (bag[0] === prev && bag.length > 1) { const j = bag.findIndex(x => x !== prev); if (j > 0) [bag[0], bag[j]] = [bag[j], bag[0]]; }
    let x = bag.shift();
    if (x === prev && all.length > 1) x = shuf(all.filter(a => a !== prev))[0];
    prev = x; return x;
  };
  preload(all.slice(0, 24));
  shell(th, `<main class="fill whack"><div class="whack-top"><div class="sndrow">${spk('s')}<span class="en word"></span></div><div class="wmeta"><span class="wscore"><b>0</b> ${t('pts')}</span><span class="wtime"></span></div></div><div class="holes">${Array.from({ length:9 }, (_, i) => `<div class="hole" data-h="${i}"><div class="pit"></div></div>`).join('')}</div></main>`, review);
  tune('fly');
  const holes = $$('.hole'), k0 = tok;
  let w, wordMarked = false, score = 0, run = 0, miss = 0, hits = 0, played = 0, lastTs = performance.now(), peekLeft = 0, lastHoles = [], busy = false, ended = false;
  const setTime = () => { const left = Math.max(0, Math.ceil((dur - played) / 1000)); $('.wtime').textContent = `${left}s`; prog(Math.max(0, 1 - played / dur)); };
  setTime();
  on($('#spk'), () => w && sayW(w));
  const clearHoles = () => { holes.forEach(h => { const m = $('.mole', h); if (m) { m.classList.remove('up'); later(() => m.remove(), 220); } }); };
  const popUp = () => {
    if (ended || k0 !== tok) return;
    busy = false;
    const pool = all.filter(x => x !== w);
    const distPool = pool.length >= 2 ? pool : THEMES.find(x => x.id === w.th).words.filter(x => x !== w);
    const opts = shuf([w, ...shuf(distPool).slice(0, 2)]);
    const avail = [0,1,2,3,4,5,6,7,8].filter(i => !lastHoles.includes(i));
    const chosen = shuf(avail).slice(0, 3);
    lastHoles = chosen;
    const mons = shuf(THEMES.map((_, i) => i)).slice(0, 3);
    holes.forEach(h => $('.mole', h)?.remove());
    chosen.forEach((hi, idx) => {
      const x = opts[idx], b = document.createElement('button');
      b.className = 'mole'; b.type = 'button'; b.w = x; b.setAttribute('aria-label', String(idx + 1));
      b.innerHTML = `${monster(mons[idx])}<span class="sign2">${pic(x)}</span>`;
      on(b, () => {
        if (ended || busy || !b.classList.contains('up')) return;
        if (x === w) {
          busy = true; hits++;
          if (!wordMarked) { mark(w, true); wordMarked = true; }
          run++; topRun = Math.max(topRun, run); combo(run); qAdd('ans', 1);
          const pts = (10 + Math.min(run, 10) * 2) * (run >= 5 ? 2 : 1);
          score += pts; $('.wscore b').textContent = score;
          sfx('pop'); later(() => sfx('ok'), 70); burst(b, run >= 5 ? 14 : 10);
          b.classList.add('bonk');
          if (CHEERS[run]) shoutAt(b, CHEERS[run]); else if (run >= 5) shoutAt(b, `+${pts}`);
          later(() => { clearHoles(); later(nextWord, 240); }, 200);
        } else {
          if (!wordMarked) { mark(w, false); wordMarked = true; miss++; }
          run = 0; combo(0); sfx('no');
          b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake');
          peekLeft = Math.max(peekLeft, 1500);
          later(() => sayW(w), 250);
        }
      });
      holes[hi].append(b);
      requestAnimationFrame(() => { if (k0 === tok && !ended && b.isConnected) b.classList.add('up'); });
    });
    peekLeft = Math.round(4000 - 1500 * Math.min(1, played / dur));
  };
  const nextWord = () => {
    if (ended || k0 !== tok) return;
    w = pickWord(); wordMarked = false;
    $('.whack-top .word').textContent = w.en;
    sayW(w); popUp();
  };
  const vis = () => { lastTs = performance.now(); };
  document.addEventListener('visibilitychange', vis);
  const iv = setInterval(() => {
    if (ended || k0 !== tok) return;
    const now = performance.now();
    if (document.hidden) { lastTs = now; return; }
    const dt = Math.min(1000, Math.max(0, now - lastTs));
    lastTs = now; played += dt; setTime();
    if (played >= dur) {
      ended = true; clearInterval(iv);
      const rec = score > S.whack; if (rec) S.whack = score;
      const m = hits === 0 ? Math.max(miss, 3) : miss;
      finish({ i:-7, k:0, miss:m, good:true, special:whack, note:`${score} ${t('pts')}${rec ? ' ・ ' + t('rec') : ''}` });
      return;
    }
    if (!busy && peekLeft > 0) {
      peekLeft -= dt;
      if (peekLeft <= 0) { busy = true; clearHoles(); later(() => { popUp(); sayW(w); }, 320); }
    }
  }, 50);
  offs.push(() => { clearInterval(iv); document.removeEventListener('visibilitychange', vis); });
  later(nextWord, 300);
}

/* ---------- Đua với quái vật ---------- */
function lowWords(n, pool = known()) {
  const ws = [];
  while (ws.length < n) {
    const batch = shuf(shuf(pool).sort((a, b) => S.w[a.id].b - S.w[b.id].b).slice(0, Math.min(pool.length, 12)));
    if (ws.length && batch.length > 1 && batch[0] === ws[ws.length - 1]) [batch[0], batch[1]] = [batch[1], batch[0]];
    ws.push(...batch);
  }
  ws.length = n;
  return ws;
}

function race() {
  missed = new Set(); topRun = 0;
  const th = { c:'#ffbe6b', d:'#b8540b' }, all = known(), monIdx = rnd(THEMES.length);
  let bag = [], prev = null;
  const pickWord = () => {
    if (!bag.length) bag = shuf(shuf(all).sort((a, b) => S.w[a.id].b - S.w[b.id].b).slice(0, Math.min(all.length, 12)));
    if (bag[0] === prev && bag.length > 1) { const j = bag.findIndex(x => x !== prev); if (j > 0) [bag[0], bag[j]] = [bag[j], bag[0]]; }
    let x = bag.shift();
    if (x === prev && all.length > 1) x = shuf(all.filter(a => a !== prev))[0];
    prev = x; return x;
  };
  preload(all.slice(0, 24));
  shell(th, `<main class="fill race"><div class="tracks"><div class="lane lane-d"><div class="track-run"><div class="racer" id="rd">${me()}</div></div><div class="flag">${img('chequered-flag')}</div></div><div class="lane lane-m"><div class="track-run"><div class="racer" id="rm">${monster(monIdx)}</div></div><div class="flag">${img('chequered-flag')}</div></div></div><div class="sndrow">${spk()}</div><div class="choices" style="--n:3"></div></main>`, review);
  tune('fly');
  const rd = $('#rd'), rm = $('#rm'), k0 = tok;
  let dp = 0, mp = 0, run = 0, miss = 0, w, first = true, busy = false, ended = false;
  let lastTs = performance.now(), grace = 1000, qTime = 0;
  const place = (el, p) => { const v = Math.min(100, Math.max(0, p)); el.style.left = v + '%'; el.style.transform = `translateX(${-v}%)`; };
  place(rd, 0); place(rm, 0);
  on($('#spk'), () => w && sayW(w));
  const next = () => {
    if (ended || k0 !== tok) return;
    w = pickWord(); first = true; busy = false; grace = 1000; qTime = 0;
    const pool = all.filter(x => x !== w);
    const distPool = pool.length >= 2 ? pool : THEMES.find(x => x.id === w.th).words.filter(x => x !== w);
    const opts = shuf([w, ...shuf(distPool).slice(0, 2)]);
    $('.choices').innerHTML = opts.map((x, i) => `<button class="tile" aria-label="${i + 1}">${pic(x)}</button>`).join('');
    later(() => sayW(w), 150);
    $$('.tile').forEach((b, i) => on(b, () => {
      if (ended || busy || b.classList.contains('bad')) return;
      if (opts[i] === w) {
        busy = true; b.classList.add('good');
        run = first ? run + 1 : 0; topRun = Math.max(topRun, run); combo(run);
        mark(w, first); qAdd('ans', 1);
        const fast = qTime < 3000, turbo = run >= 3;
        const step = 8.5 + (fast ? 1.5 : 0) + (turbo ? 2 : 0);
        dp = Math.min(100, dp + step);
        place(rd, dp); prog(dp / 100);
        rd.classList.toggle('turbo', turbo);
        sfx(turbo ? 'boing' : 'ok'); burst(b, turbo ? 14 : 10);
        if (turbo) shoutAt(rd, CHEERS[run] || t('turbo'));
        else if (CHEERS[run]) shoutAt(b, CHEERS[run]);
        if (dp >= 100) {
          ended = true; clearInterval(iv);
          S.race++; save();
          later(() => finish({ i:-8, k:0, miss, good:true, special:race, note:`${t('raceWin')} ・ ${t('wins')} ${S.race}` }), 600);
        } else {
          later(next, 450);
        }
      } else {
        sfx('no'); b.classList.add('bad'); run = 0; combo(0); rd.classList.remove('turbo');
        if (first) { miss++; mark(w, false); } first = false;
        later(() => sayW(w), 350);
      }
    }));
  };
  const vis = () => { lastTs = performance.now(); };
  document.addEventListener('visibilitychange', vis);
  const iv = setInterval(() => {
    if (ended || k0 !== tok) return;
    const now = performance.now();
    if (document.hidden) { lastTs = now; return; }
    const dt = Math.min(250, Math.max(0, now - lastTs));
    lastTs = now;
    if (busy) return;
    qTime += dt;
    if (grace > 0) { grace -= dt; return; }
    mp = Math.min(100, mp + dt * (100 / 51000));
    place(rm, mp);
    if (mp >= 100) {
      ended = true; clearInterval(iv);
      $$('.tile').forEach(b => b.disabled = true);
      sfx('no');
      later(() => finish({ i:-8, k:0, miss:Math.max(miss, 1), good:false, special:race, note:t('raceLose') }), 700);
    }
  }, 50);
  offs.push(() => { clearInterval(iv); document.removeEventListener('visibilitychange', vis); });
  next();
}

/* ---------- Hình bí mật ---------- */
function guess() {
  missed = new Set(); topRun = 0;
  const th = { c:'#8fc9ff', d:'#1c5999' }, N = 10, all = known();
  const ws = lowWords(N, all); preload(ws);
  shell(th, `<main class="fill guess"><div class="gmeta"><p class="ask">${t('guessQ')}</p><span class="wscore"><b>0</b> ${t('pts')}</span></div><div class="secret"><div class="secret-img"></div><div class="cover"></div></div><div class="choices" style="--n:2"></div></main>`, review);
  tune('menu');
  const k0 = tok;
  let n = 0, score = 0, miss = 0, run = 0, w, first = true, busy = false, covered = [], cells = [];
  let lastTs = performance.now(), acc = 0;
  const reveal = cnt => {
    for (let j = 0; j < cnt && covered.length; j++) {
      const idx = covered.pop();
      cells[idx]?.classList.add('open');
    }
  };
  const next = () => {
    if (k0 !== tok) return;
    w = ws[n]; first = true; busy = false; acc = 0; lastTs = performance.now();
    prog(n / N);
    $('.secret-img').innerHTML = pic(w);
    $('.cover').innerHTML = Array.from({ length: 16 }, () => '<i></i>').join('');
    cells = $$('.cover i');
    covered = shuf(Array.from({ length: 16 }, (_, i) => i));
    const pool = all.filter(x => x !== w);
    const distPool = pool.length >= 3 ? pool : THEMES.find(x => x.id === w.th).words.filter(x => x !== w);
    const opts = shuf([w, ...shuf(distPool).slice(0, 3)]);
    $('.choices').innerHTML = opts.map(x => `<button class="tile"><span class="en">${x.en}</span></button>`).join('');
    $$('.tile').forEach((b, i) => on(b, async () => {
      if (busy || b.classList.contains('bad')) return;
      if (opts[i] === w) {
        busy = true; b.classList.add('good');
        const pts = covered.length * 5 + 20;
        reveal(covered.length);
        score += pts; $('.wscore b').textContent = score;
        run = first ? run + 1 : 0; topRun = Math.max(topRun, run); combo(run);
        mark(w, first); qAdd('ans', 1);
        sfx('ok'); burst(b); shoutAt($('.secret'), `+${pts}`);
        n++; prog(n / N);
        const k = tok;
        await sayW(w);
        if (k !== tok) return;
        later(() => {
          if (n < N) next();
          else {
            const rec = score > S.guess; if (rec) S.guess = score;
            finish({ i:-9, k:0, miss, good:true, special:guess, note:`${score} ${t('pts')}${rec ? ' ・ ' + t('rec') : ''}` });
          }
        }, 450);
      } else {
        sfx('no'); b.classList.add('bad');
        run = 0; combo(0);
        if (first) { miss++; mark(w, false); } first = false;
        reveal(2);
      }
    }));
  };
  const vis = () => { lastTs = performance.now(); };
  document.addEventListener('visibilitychange', vis);
  const iv = setInterval(() => {
    if (k0 !== tok) return;
    const now = performance.now();
    if (document.hidden || busy) { lastTs = now; return; }
    acc += Math.min(500, Math.max(0, now - lastTs));
    lastTs = now;
    if (acc >= 1000) { acc -= 1000; reveal(1); }
  }, 100);
  offs.push(() => { clearInterval(iv); document.removeEventListener('visibilitychange', vis); });
  next();
}

/* ---------- Hứng chữ ---------- */
function catchL() {
  missed = new Set(); topRun = 0;
  const th = { c:'#7ad9c0', d:'#14705e' }, all = known();
  const sortLow = a => shuf(a).sort((x, y) => S.w[x.id].b - S.w[y.id].b);
  const short = all.filter(w => w.en.length >= 3 && w.en.length <= 6);
  const rest = all.filter(w => w.en.length < 3 || w.en.length > 6);
  const pickShort = sortLow(short).slice(0, Math.min(short.length, 10));
  const ws = [...shuf(pickShort), ...shuf(sortLow(rest))].slice(0, 5);
  preload(ws);
  shell(th, `<main class="catch"><div class="catch-top"><div class="catch-pic"></div><div class="catch-info"><div class="catch-row"><span class="catch-mean"></span><span class="hearts"></span></div><div class="slots"></div></div></div><div class="catch-field"><div class="catcher" id="catcher"><span class="cbask">${img('basket')}</span>${me()}</div></div></main>`, review);
  tune('fly');
  const field = $('.catch-field'), catcher = $('#catcher'), k0 = tok;
  const ALPHA = [...'abcdefghijklmnopqrstuvwxyz'];
  let wi = 0, col = 2, hearts = 5, miss = 0, run = 0, w, L = [], at = 0;
  let wordMarked = false, wordBad = false, busy = false, ended = false;
  let sinceRight = 0, lastCol = -1, spawnT = 0, waitVis = false;
  const drops = [];
  const hs = () => { $('.catch-top .hearts').innerHTML = [1,2,3,4,5].map(j => img('red-heart', j > hearts ? 'o' : '')).join(''); };
  const goCol = c => { col = Math.max(0, Math.min(4, c)); catcher.style.left = col * 20 + '%'; };
  hs(); goCol(2);
  const clearDrops = () => {
    clearTimeout(spawnT); spawnT = 0; waitVis = false;
    while (drops.length) { const d = drops.pop(); d.hit = true; d.anim.cancel(); d.el.remove(); }
  };
  const spawn = () => {
    if (ended || busy || k0 !== tok || at >= L.length) return;
    const need = L[at];
    const isRight = sinceRight >= 2 || Math.random() < .48;
    const ch = isRight ? need : ALPHA.filter(c => c !== need)[rnd(25)];
    sinceRight = ch === need ? 0 : sinceRight + 1;
    const c = lastCol < 0 ? rnd(5) : (lastCol + 1 + rnd(4)) % 5;
    lastCol = c;
    const el = document.createElement('span');
    el.className = 'drop en'; el.textContent = ch;
    el.style.left = c * 20 + '%';
    field.append(el);
    const dist = Math.max(240, field.clientHeight + 70);
    const fallMs = Math.round(4600 - wi * 280);
    const anim = el.animate([{ transform:'translateY(0)' }, { transform:`translateY(${dist}px)` }], { duration:fallMs, easing:'linear', fill:'forwards' });
    const item = { el, ch, col:c, anim, hit:false, right:ch === need };
    drops.push(item);
    anim.finished.then(() => {
      el.remove();
      const idx = drops.indexOf(item); if (idx >= 0) drops.splice(idx, 1);
    }, () => {});
  };
  const schedSpawn = () => {
    if (ended || busy || k0 !== tok) return;
    const spawnMs = Math.max(950, 1300 - wi * 70);
    spawnT = later(() => {
      if (ended || busy || k0 !== tok) return;
      if (document.hidden) { waitVis = true; return; }
      spawn();
      schedSpawn();
    }, spawnMs);
  };
  const startWord = () => {
    if (ended || k0 !== tok) return;
    clearDrops();
    w = ws[wi]; L = [...w.en]; at = 0; wordMarked = false; wordBad = false; busy = false; sinceRight = 2; lastCol = -1;
    prog(wi / ws.length);
    $('.catch-pic').innerHTML = pic(w);
    $('.catch-mean').textContent = mean(w);
    $('.catch-top .slots').innerHTML = L.map(() => '<b></b>').join('');
    spawnT = later(() => {
      if (ended || busy || k0 !== tok) return;
      if (document.hidden) { waitVis = true; return; }
      spawn(); schedSpawn();
    }, 350);
  };
  const hitDrop = async d => {
    d.hit = true; d.anim.cancel(); d.el.remove();
    const idx = drops.indexOf(d); if (idx >= 0) drops.splice(idx, 1);
    if (d.ch === L[at]) {
      const slot = $$('.catch-top .slots b')[at];
      if (slot) { slot.textContent = d.ch; slot.classList.add('on'); }
      at++; sinceRight = 0;
      qAdd('ans', 1); burst(catcher, 8);
      if (at === L.length) {
        busy = true; clearDrops();
        $('.catch-top .slots').classList.add('done');
        if (!wordMarked) { mark(w, true); wordMarked = true; }
        run = wordBad ? 0 : run + 1; topRun = Math.max(topRun, run); combo(run);
        if (CHEERS[run]) shoutAt(catcher, CHEERS[run]);
        sfx('ok'); if (hearts < 5) { hearts++; hs(); } wi++; prog(wi / ws.length);
        const k = tok;
        await new Promise(r => later(r, 200));
        if (k !== tok) return;
        await sayW(w);
        if (k !== tok) return;
        later(() => wi < ws.length ? startWord() : finish({ i:-10, k:0, miss, good:true, special:catchL }), 400);
      } else {
        sfx('tap'); say('l_' + d.ch, d.ch);
      }
    } else if (!d.right) {                     // chữ từng đúng lúc rơi xuống thì không phạt
      sfx('no'); run = 0; combo(0);
      catcher.classList.remove('shake'); void catcher.offsetWidth; catcher.classList.add('shake');
      if (!wordMarked) { mark(w, false); wordMarked = true; }
      if (!wordBad) { wordBad = true; miss++; }
      hearts--; hs();
      if (hearts <= 0) {
        ended = true; busy = true; clearDrops();
        later(() => finish({ i:-10, k:0, miss:Math.max(miss, 1), good:false, special:catchL }), 700);
      }
    }
  };
  const colFromX = x => { const r = field.getBoundingClientRect(); return Math.floor((x - r.left) / r.width * 5); };
  let dragging = false;
  field.addEventListener('pointerdown', e => { dragging = true; try { field.setPointerCapture(e.pointerId); } catch {} goCol(colFromX(e.clientX)); });
  field.addEventListener('pointermove', e => { if (dragging) goCol(colFromX(e.clientX)); });
  const stopDrag = () => { dragging = false; };
  field.addEventListener('pointerup', stopDrag); field.addEventListener('pointercancel', stopDrag);
  const key = e => { if (e.key === 'ArrowLeft') goCol(col - 1); if (e.key === 'ArrowRight') goCol(col + 1); };
  addEventListener('keydown', key);
  const vis = () => {
    if (document.hidden) drops.forEach(d => d.anim.pause());
    else {
      drops.forEach(d => d.anim.play());
      if (waitVis && !busy && !ended && k0 === tok) { waitVis = false; spawn(); schedSpawn(); }
    }
  };
  document.addEventListener('visibilitychange', vis);
  const iv = setInterval(() => {
    if (ended || busy || document.hidden || k0 !== tok) return;
    const cr = catcher.getBoundingClientRect();
    for (let j = drops.length - 1; j >= 0; j--) {
      const d = drops[j];
      if (d.hit || d.col !== col) continue;
      const dr = d.el.getBoundingClientRect();
      if (dr.bottom >= cr.top + 8 && dr.top <= cr.bottom - 10) { hitDrop(d); break; }
    }
  }, 30);
  offs.push(() => { clearInterval(iv); clearDrops(); removeEventListener('keydown', key); document.removeEventListener('visibilitychange', vis); });
  startWord();
}

/* ---------- Đảo của con ---------- */
const MAXDECO = 40;
function myIsle() {
  const tray = [...THEMES.map((x, i) => S.stars[x.id][5] ? 'm' + i : '').filter(Boolean), ...known().filter(w => /^[a-z]/.test(w.pic)).map(w => w.id)];
  const face = id => WORDS[id] ? pic(WORDS[id]) : monster(+id.slice(1));
  show(`<div class="screen isle-me"><header class="top"><button class="x" id="bk" aria-label="${t('review')}">${BACK}</button><h2>${t('isle')}</h2></header><main class="land">${SCENE}<div class="mine">${me()}</div></main><p class="tip2">${t('isleH')}</p><div class="tray">${tray.map(id => `<button data-id="${id}" aria-label="${WORDS[id]?.en || 'friend'}">${face(id)}</button>`).join('')}</div></div>`); tune('menu');
  on($('#bk'), review); const land = $('.land');
  const hello = (id, el) => { burst(el, 7); if (WORDS[id]) { sayW(WORDS[id]); toast(`${WORDS[id].en} = ${mean(WORDS[id])}`); } else { sfx('lv'); el.classList.remove('hop'); void el.offsetWidth; el.classList.add('hop'); } };
  const add = d => {
    const e = document.createElement('button'); e.className = 'it'; e.dataset.id = d.id; e.innerHTML = face(d.id); land.append(e);
    const put = () => { e.style.cssText = `left:${d.x}%;top:${d.y}%;z-index:${Math.round(d.y) + 1};--s:${(.55 + d.y / 110).toFixed(2)}`; }; put();
    let p = null;
    e.addEventListener('pointerdown', ev => { e.setPointerCapture(ev.pointerId); p = { x:ev.clientX, y:ev.clientY, m:false }; });
    e.addEventListener('pointermove', ev => { if (!p) return; if (!p.m && Math.hypot(ev.clientX - p.x, ev.clientY - p.y) < 7) return; p.m = true; const r = land.getBoundingClientRect();
      d.x = Math.max(3, Math.min(97, (ev.clientX - r.left) / r.width * 100)); d.y = Math.max(4, (ev.clientY - r.top) / r.height * 100); put(); });
    const up = () => { if (!p) return; const m = p.m; p = null; if (!m) return hello(d.id, e); d.x = Math.round(d.x); d.y = Math.round(d.y);
      if (d.y > 98) { S.deco.splice(S.deco.indexOf(d), 1); e.remove(); sfx('pop'); } save(); };
    e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
    return e;
  };
  S.deco.forEach(add);
  $$('.tray button').forEach(b => on(b, () => { if (S.deco.length >= MAXDECO) return sfx('no'), toast(t('isleFull'));
    const d = { id:b.dataset.id, x:18 + rnd(64), y:58 + rnd(28) }; S.deco.push(d); save(); sfx('tap'); hello(d.id, add(d)); }));
  on($('.mine'), () => { sfx('lv'); burst($('.mine')); });
}

/* ---------- từ điển, bạn bè, rồng ---------- */
let bookT = 0;
function book() {
  const th = THEMES[bookT], n = Object.keys(S.w).length;
  frame('book', 'page', `<div class="wrap"><div class="head"><h2>${t('book')}</h2><span>${t('bookD')}</span><b>${t('known')} ${n} / ${ALL.length}</b></div><div class="tabs">${THEMES.map((x, i) => `<button aria-pressed="${i === bookT}">${nameOf(x)}</button>`).join('')}</div>
    <div class="grid">${th.words.map(w => `<button class="ent">${pic(w)}<span class="en">${w.en}</span><span>${w.ja}</span><span class="vi" lang="vi">${w.vi}</span><span class="dots">${[1,2,3,4,5].map(i => `<i class="${(S.w[w.id]?.b || 0) >= i ? 'on' : ''}"></i>`).join('')}</span></button>`).join('')}</div></div>`, book);
  $$('.tabs button').forEach((b, i) => on(b, () => { bookT = i; book(); })); $('.tabs [aria-pressed=true]').scrollIntoView({ inline:'center', block:'nearest' });
  $$('.ent').forEach((b, i) => on(b, async () => { $$('.ent.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); if (await sayW(th.words[i])) sayS(th.words[i]); }));
}
function friends() {
  const got = THEMES.map(x => S.stars[x.id][5] > 0);
  frame('friends', 'page', `<div class="wrap"><div class="head"><h2>${t('friends')} ${got.filter(Boolean).length} / ${THEMES.length}</h2><span>${t('friendsD')}</span></div><div class="grid">${THEMES.map((x, i) => `<div class="ent ${got[i] ? '' : 'locked'}">${monster(i)}<b>${got[i] ? (S.lang === 'vi' ? x.mvi : x.mja) : '？？？'}</b><span>${nameOf(x)}</span></div>`).join('')}</div>
    <div class="head stk-head"><h2>${t('stickers')} ${S.stk.length} / ${STICKERS.length}</h2><span>${t('stickersD')}</span></div>
    <div class="grid stk-grid">${STICKERS.map(s => `<div class="ent stk ${S.stk.includes(s) ? '' : 'locked'}">${img(s)}</div>`).join('')}</div></div>`, friends);
}
function room() {
  const L = level(), nx = GROW.find(g => g > L.l), ws = Object.values(S.w);
  frame('room', 'page', `<div class="wrap"><div class="home"><button class="pet" id="pet" type="button" aria-label="${t('pet')}">${me()}<small>${t('petHint')}</small></button><div class="stat"><span><b>${t('lv')} ${L.l}</b></span><span>${nx ? `${t('grow')} ${nx}` : t('grown')}</span><span>${t('known')} <b>${ws.length}</b></span><span>${t('best')} <b>${ws.filter(x => x.b >= 4).length}</b></span></div></div>
    <div class="head"><h2>${t('shop')}</h2></div><div class="grid hats">${HATS.map(([h, p]) => `<button class="ent ${S.hat === h ? 'on' : ''}">${img(h)}${S.hats.includes(h) ? `<b>${t(S.hat === h ? 'off' : 'wear')}</b>` : `<span class="price">${img('coin')}${p}</span>`}</button>`).join('')}</div>
    <div class="head stk-head"><h2>${t('colors2')}</h2></div><div class="grid skins">${SKINS.map(([sk, p]) => {
      const own = p === 0 || S.skins.includes(sk), onSk = S.skin === sk;
      return `<button class="ent ${onSk ? 'on' : ''}">${dragon(Math.max(1, stageOf(L.l)), '', sk)}<span>${t('sk_' + sk)}</span>${own ? `<b>${t(onSk ? 'using' : 'use')}</b>` : `<span class="price">${img('coin')}${p}</span>`}</button>`;
    }).join('')}</div></div>`, room);
  let lastAct = -1;
  on($('#pet'), () => {
    const d = $('#pet .dragon'); if (!d) return;
    let act = rnd(4); if (act === lastAct) act = (act + 1 + rnd(3)) % 4; lastAct = act;
    d.classList.remove('act-jump', 'act-spin', 'act-fire'); void d.offsetWidth;
    const [x, y] = mid(d);
    if (act === 0) {
      sfx('boing');
      if (!calm) { d.classList.add('act-jump'); later(() => d.classList.remove('act-jump'), 600); }
    } else if (act === 1) {
      sfx('spin');
      if (!calm) { d.classList.add('act-spin'); later(() => d.classList.remove('act-spin'), 650); }
    } else if (act === 2) {
      sfx('fire');
      if (!calm) {
        d.classList.add('act-fire'); later(() => d.classList.remove('act-fire'), 450);
        const target = $('.home .stat');
        if (target) shoot(d, target, 'fire').then(() => { if ($('#pet')) burst(target, 7); });
        else fx('ball fire', x, y, '', [{ transform:'translate(-50%,-50%) scale(.4)' }, { transform:'translate(calc(-50% + 90px),calc(-50% - 20px)) scale(1.2)', opacity:0 }], 420);
      }
    } else {
      sfx('heart');
      for (let j = 0; j < 5; j++) {
        const dx = (j - 2) * 26 + rnd(12) - 6, dy = -60 - rnd(45);
        fx('fheart', x + dx * .4, y - 10, img('red-heart'), calm
          ? [{ transform:'translate(-50%,-50%)', opacity:1 }, { transform:'translate(-50%,-50%)', opacity:0 }]
          : [{ transform:'translate(-50%,-50%) scale(.5)', opacity:1 }, { transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1.15)`, opacity:0 }], 850 + j * 80);
      }
    }
    const list = known();
    if (list.length) { const w = list[rnd(list.length)]; toast(`${w.en} = ${mean(w)}`); later(() => sayW(w), 180); }
    else toast(t('petHi'));
  });
  $$('.hats .ent').forEach((b, i) => on(b, () => { const [h, p] = HATS[i];
    if (!S.hats.includes(h)) { if (S.coins < p) return sfx('no'), toast(t('poor')); S.coins -= p; S.hats.push(h); S.hat = h; } else S.hat = S.hat === h ? '' : h;
    sfx('coin'); save(); room(); }));
  $$('.skins .ent').forEach((b, i) => on(b, () => { const [sk, p] = SKINS[i];
    if (p > 0 && !S.skins.includes(sk)) { if (S.coins < p) return sfx('no'), toast(t('poor')); S.coins -= p; S.skins.push(sk); S.skin = sk; }
    else S.skin = sk;
    sfx('coin'); save(); room(); }));
}

/* ---------- phụ huynh ---------- */
function parent() {
  const ws = Object.values(S.w), code = btoa(JSON.stringify(S)); let sure = false;
  app.insertAdjacentHTML('beforeend', `<div class="modal" role="dialog" aria-modal="true"><div><h2>${t('parent')}</h2><p>${t('known')}: <b>${ws.length} / ${ALL.length}</b>　${t('best')}: <b>${ws.filter(x => x.b >= 4).length}</b></p>
    <button class="btn sm alt" id="ul">${t('unlock')}: ${S.open ? 'ON' : 'OFF'}</button><label>${t('code')}<textarea id="cd" rows="3" readonly>${code}</textarea></label><button class="btn sm" id="cp">${t('copy')}</button>
    <label>${t('paste')}<input id="pc" autocomplete="off"></label><button class="btn sm alt" id="ld">${t('load')}</button><button class="btn sm alt" id="rs">${t('reset')}</button><button class="btn" id="cl">${t('close')}</button></div></div>`);
  $('#cl').focus();
  on($('#ul'), () => { S.open = !S.open; save(); map(); parent(); });
  on($('#cp'), async () => { try { await navigator.clipboard.writeText(code); } catch { $('#cd').select(); document.execCommand('copy'); } toast(t('copied')); });
  on($('#ld'), () => { try { const o = JSON.parse(atob($('#pc').value.trim())); if (o.v !== 1) throw 0; S = clean(o); save(); map(); toast(t('loaded')); } catch { toast(t('bad')); } });
  on($('#rs'), () => { if (!sure) { sure = true; $('#rs').textContent = t('reset2'); return; } const l = S.lang; S = clean({ lang:l }); save(); title(); });
  on($('#cl'), () => $('.modal').remove());
}

document.addEventListener('visibilitychange', () => { if (document.hidden) { hush(); ac?.suspend(); } else if (ac) ac.resume(); });
document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.ready.then(() => setTimeout(async () => {      // tải sẵn mọi file để chơi khi mất mạng
    const files = new Set([...ALL.flatMap(w => [`audio/w_${w.en}.mp3`, `audio/s_${w.en}.mp3`, /^[a-z]/.test(w.pic) && `img/${w.pic}.webp`]), ...ABC.flatMap(a => [`audio/l_${a.l}.mp3`, `audio/w_${a.en}.mp3`, `img/${a.pic}.webp`]),
      ...PRAISE.map((_, i) => `audio/p_${i}.mp3`), ...Object.keys(WANT).map(w => `audio/f_${w}.mp3`), ...['yum','no','full'].map(d => `audio/d_${d}.mp3`), ...HATS.map(h => `img/${h[0]}.webp`), ...THEMES.flatMap(x => x.art.map(a => `img/${a}.webp`)),
      ...'speaker-high-volume turtle star locked red-heart sparkles coin fire balloon puzzle-piece input-latin-letters open-book wrapped-gift video-game musical-notes muted-speaker desert-island fork-and-knife-with-plate t-rex world-map palm-tree spiral-shell trophy racing-car chequered-flag magnifying-glass-tilted-left basket'.split(' ').map(n => `img/${n}.webp`)].filter(Boolean));
    for (const f of files) { try { await (await fetch(f)).arrayBuffer(); } catch { return; } }
  }, 4000));
}
title();
}
