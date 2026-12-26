'use strict';
{
const $ = (q, r = document) => r.querySelector(q), $$ = (q, r = document) => [...r.querySelectorAll(q)];
const app = $('#app');
const rnd = n => Math.floor(Math.random() * n);
const shuf = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ALL = Object.values(WORDS);

/* ---------- lưu tiến độ ---------- */
const KEY = 'kotoba-island-v1';
const num = (v, max = 1e7) => Number.isFinite(+v) ? Math.min(max, Math.max(0, Math.floor(+v))) : 0;
function clean(o) {               // chỉ nhận dữ liệu hợp lệ (mã lưu có thể bị dán sai)
  o = o && typeof o === 'object' ? o : {};
  const s = { v:1, lang:o.lang === 'vi' ? 'vi' : 'ja', xp:num(o.xp), coins:num(o.coins), streak:num(o.streak), day:num(o.day), abc:num(o.abc, 3), open:!!o.open, stars:{}, w:{}, hats:[], hat:'' };
  for (const t of THEMES) s.stars[t.id] = [0,1,2,3,4,5].map(i => num(o.stars?.[t.id]?.[i], 3));
  for (const id in WORDS) { const x = o.w?.[id]; if (x) s.w[id] = { b:num(x.b, 5), t:num(x.t) }; }
  for (const [h] of HATS) if (Array.isArray(o.hats) && o.hats.includes(h)) s.hats.push(h);
  if (s.hats.includes(o.hat)) s.hat = o.hat;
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
const today = () => { const d = new Date(); return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

/* ---------- cấp độ ---------- */
const need = l => 60 + l * 25;                       // xp để qua cấp l
function level(xp = S.xp) { let l = 1; while (xp >= need(l)) { xp -= need(l); l++; } return { l, xp, need: need(l) }; }
const GROW = [1, 2, 6, 11, 16];
const stageOf = l => GROW.filter(g => l >= g).length - 1;
const me = () => dragon(stageOf(level().l), S.hat);

/* ---------- âm thanh ---------- */
const voice = new Audio();
let ac, vtok = 0, vend = null;
function sfx(k) {
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state !== 'running') ac.resume();
    const seq = { ok:[[660,0],[880,.09]], no:[[240,0],[190,.12]], tap:[[520,0]], pop:[[900,0],[300,.04]], win:[[523,0],[659,.12],[784,.24],[1047,.36]], lv:[[523,0],[784,.1],[1047,.2],[1319,.3],[1568,.4]], coin:[[988,0],[1319,.07]] }[k];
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
    const end = () => { clearTimeout(guard); res(my === vtok); };
    vend = end;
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
const hush = () => { vtok++; voice.pause(); };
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
const isOpen = i => S.open || i === 0 || S.stars[THEMES[i - 1].id][5] > 0;
const alive = () => S.day >= today() - 1 ? S.streak : 0;
function frame(cur, cls, body, redraw) {
  const L = level(), n = [['map','world-map',map],['review','counterclockwise-arrows-button',review],['book','open-book',book],['friends','red-heart',friends],['room','t-rex',room]];
  show(`<div class="screen"><header class="hud"><div class="me">${me()}</div><div class="lv">${t('lv')} ${L.l}<div class="bar"><i style="width:${L.xp / L.need * 100}%"></i></div></div>
    <div class="pill" aria-label="${alive()} ${t('streak')}">${img('fire')}${alive()}</div><div class="pill">${img('coin')}${S.coins}</div><button class="btn alt sm" id="lang">${S.lang === 'vi' ? '日本語' : 'Việt'}</button></header>
    <main class="fill ${cls}">${body}</main><nav class="nav">${n.map(([k, i]) => `<button data-k="${k}" ${k === cur ? 'aria-current="page"' : ''}>${img(i)}${t(k)}</button>`).join('')}</nav></div>`);
  $$('.nav button').forEach((b, i) => on(b, () => { sfx('tap'); n[i][2](); }));
  on($('#lang'), () => { flip(); redraw(); });
}

function map() {
  const cols = innerWidth > 760 ? 3 : 2;
  const cur = Math.max(0, THEMES.findIndex((x, i) => isOpen(i) && !S.stars[x.id][5]));
  const cells = [{ abc:1 }, ...THEMES];
  const isl = cells.map((x, i) => {
    const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - i % cols : i % cols, k = i - 1;
    const pos = `style="grid-column:${c + 1};grid-row:${r + 1}"`;
    if (x.abc) return `<button class="isl" data-i="-1" ${pos}>${island('#ffe9b8', '#e0b060')}<span class="art">${img('input-latin-letters')}${img('palm-tree')}${img('spiral-shell')}</span><span class="sign">${t('abc')}<span>${starRow(S.abc)}</span></span></button>`;
    const op = isOpen(k), sum = S.stars[x.id].reduce((a, b) => a + b, 0);
    return `<button class="isl ${op ? '' : 'locked'} ${k === cur ? 'now' : ''}" data-i="${k}" ${pos}>${island(x.c, x.d)}<span class="art">${x.art.map(a => img(a)).join('')}</span>${k === cur ? `<span class="here">${me()}</span>` : ''}<span class="sign">${nameOf(x)}<span>${op ? img('star') + sum + ' / 18' : img('locked')}</span></span></button>`;
  }).join('');
  const learned = Object.keys(S.w).length;
  frame('map', 'mapbox', `${learned >= 5 && S.day !== today() ? `<button class="banner" id="daily">${img('wrapped-gift')}<span><b>${t('daily')}</b><small>${t('dailyBonus')}</small></span></button>` : ''}
    <div class="isles" style="grid-template-columns:repeat(${cols},minmax(0,1fr))"><svg class="path"></svg>${isl}</div><button class="link" id="par">${t('parent')}</button>`, map);
  const draw = () => {
    const p = $$('.isl').map(e => [e.offsetLeft + e.offsetWidth / 2, e.offsetTop + e.offsetHeight * .5]);
    if (!p.length) return;
    $('.path').innerHTML = `<polyline points="${p.map(a => a.join()).join(' ')}" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 20" opacity=".9"/>`;
  };
  draw(); const ro = new ResizeObserver(draw); ro.observe($('.isles')); offs.push(() => ro.disconnect());
  let w = innerWidth > 760; const rs = () => { if (w !== innerWidth > 760) map(); }; addEventListener('resize', rs); offs.push(() => removeEventListener('resize', rs));
  $$('.isl').forEach(b => on(b, () => { const i = +b.dataset.i; if (i < 0) return sfx('tap'), abc(); if (!isOpen(i)) return sfx('no'), toast(t('lock')); sfx('tap'); stages(i); }));
  on($('#daily'), daily); on($('#par'), parent);
  if (cur > 1) $(`.isl[data-i="${cur}"]`).scrollIntoView({ block:'center' });
}

function stages(i) {
  const th = THEMES[i], st = S.stars[th.id], ic = ['open-book','open-book','balloon','puzzle-piece','input-latin-letters',''];
  const now = st.findIndex(x => !x);
  show(`<div class="screen th" style="--c:${th.c};--d:${th.d}"><header class="top"><button class="x" id="bk" aria-label="${t('map')}">${BACK}</button><h2>${nameOf(th)}</h2></header>
    <main class="fill"><div class="wrap stages">${T.st.map((n, k) => { const op = S.open || k === 0 || st[k - 1] > 0;
      return `<button class="stage ${op ? '' : 'locked'} ${k === now && op ? 'now' : ''}" data-k="${k}">${k === 5 ? monster(i) : img(op ? ic[k] : 'locked')}<span><b>${t(n)}</b><small>${t(T.std[k])}</small>${starRow(st[k])}</span></button>`; }).join('')}</div></main></div>`);
  on($('#bk'), map);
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
  show(`<div class="screen play" style="--c:${th.c};--d:${th.d}"><header class="top"><button class="x" id="q" aria-label="${t('quit')}">${X}</button><div class="prog"><i style="width:0"></i></div><div class="combo"></div></header>${inner || '<main class="fill"></main>'}</div>`);
  on($('#q'), quit);
}
const prog = p => { $('.prog i').style.width = p * 100 + '%'; };
const combo = n => { $('.combo').innerHTML = n > 1 ? `${n}<br>${t('combo')}` : ''; };

function play(i, k) {
  const th = THEMES[i]; missed = new Set(); preload(th.words);
  const tier = i < 3 ? 0 : i < 8 ? 1 : 2, back = () => stages(i);
  const fin = (miss, good = true) => finish({ i, k, miss, good });
  if (k < 2) learn(th, th.words.slice(k * 5, k * 5 + 5), tier, back, fin);
  else if (k === 2) balloons(th, tier, back, fin);
  else if (k === 3) pairs(th, tier, back, fin);
  else if (k === 4) { shell(th, '', back); quiz(shuf(th.words).slice(0, 5 + tier).map(w => ({ w, type:'S' })), { th, tier, fin }); }
  else boss(th, i, tier, back, fin);
}

function learn(th, ws, tier, back, fin) {
  shell(th, '', back); let n = 0;
  const card = () => {
    const w = ws[n]; prog(n / (ws.length * 2.6));
    $('.fill').innerHTML = `<p class="ask">${t('say')}</p><article class="lcard">${pic(w)}<div class="sndrow"><span class="en w">${w.en}</span></div>
      <div class="sndrow">${spk()}<button class="snd s" id="slow" aria-label="${t('slow')}">${img('turtle')}</button></div><p class="mean">${bi(w)}</p>
      <div class="sen">${spk('s', 'sen')}<div><p class="en" lang="en">${w.s}</p><p lang="ja">${w.sja}</p><p lang="vi">${w.svi}</p></div></div></article><button class="btn" id="nx">${t(n < ws.length - 1 ? 'next' : 'quizGo')}</button>`;
    on($('#spk'), () => sayW(w)); on($('#slow'), () => sayW(w, .6)); on($('#sen'), () => sayS(w));
    on($('#nx'), () => { sfx('tap'); mark(w, true); if (++n < ws.length) card(); else quiz([...shuf(ws).map(w => ({ w, type:'L', text:1 })), ...shuf(ws).slice(0, 3).map(w => ({ w, type:'W' }))], { th, tier, fin, from:.38 }); });
    later(() => sayW(w), 250);
  };
  card();
}

/* Câu đố. type: L nghe→hình, W hình→chữ, M chữ→nghĩa, S ghép chữ, A nghe chữ cái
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
      sfx('ok'); done++; run = firstTry ? run + 1 : 0; combo(run); mark(w, firstTry); prog((o.from || 0) + (1 - (o.from || 0)) * done / total);
      const k = tok;
      if (q.type !== 'L' && q.type !== 'A') { await new Promise(r => setTimeout(r, 250)); if (k !== tok) return; await sayW(w); } else await new Promise(r => setTimeout(r, 750));
      if (k !== tok) return; if (o.hook?.(true, w)) return;
      later(() => qs.length ? ask() : o.fin(miss), 250);
    };
    const wrong = () => {
      sfx('no'); run = 0; combo(0);
      if (firstTry) { miss++; mark(w, false); }
      firstTry = false; return o.hook?.(false, w);
    };
    if (q.type === 'S') return spell(w, o.tier, put, right, wrong);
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
      if (at === L.length) right(); else { sfx('tap'); say('l_' + b.textContent, b.textContent); }
    } else {
      b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); wrong();
      if (++bad > 1) bs.find(x => !x.classList.contains('used') && x.textContent === L[at])?.classList.add('hint');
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
      if (x === w) { busy = true; b.classList.add('gone'); sfx('pop'); setTimeout(() => sfx('ok'), 90); mark(w, first); run = first ? run + 1 : 0; combo(run); later(() => b.remove(), 260);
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
  const ws = shuf(th.words).slice(0, [4, 5, 6][tier]), cards = shuf(ws.flatMap(w => [{ w, p:1 }, { w }]));
  shell(th, `<main class="fill"><p class="ask">${t('qC')}</p><div class="pairs">${cards.map((_, i) => `<button class="card" aria-label="${i + 1}">${img('sparkles', 'q')}</button>`).join('')}</div></main>`, back);
  let open = [], done = 0, tries = 0, run = 0, busy = false;
  const seen = new Set(); let miss = 0;
  const els = $$('.card');
  els.forEach((e, i) => on(e, () => {
    if (busy || e.classList.contains('open')) return;
    const c = cards[i]; sfx('tap'); e.classList.add('open'); e.innerHTML = c.p ? pic(c.w) : `<span class="en">${c.w.en}</span>`; sayW(c.w); open.push(i);
    if (open.length < 2) return;
    const [a, b] = open; open = []; tries++;
    if (cards[a].w === cards[b].w) { done++; run++; combo(run); prog(done / ws.length); mark(c.w, true); later(() => sfx('ok'), 200); els[a].classList.add('done'); els[b].classList.add('done'); if (done === ws.length) later(() => fin(miss), 1100); }
    else { run = 0; combo(0); if (seen.has(a) && seen.has(b)) miss++; busy = true; later(() => { for (const j of [a, b]) { els[j].classList.remove('open'); els[j].innerHTML = img('sparkles', 'q'); } busy = false; }, 1100); }
    seen.add(a); seen.add(b);
  }));
}

function boss(th, i, tier, back, fin) {
  shell(th, '', back);
  const ws = shuf(th.words), kinds = [['L','W','M','L','W','M','L','W','L','W'], ['L','W','S','M','L','W','S','M','L','W'], ['L','S','M','W','S','L','S','M','W','S']][tier];
  let hp = 10, hearts = tier ? 4 : 5; const full = hearts;
  $('.fill').innerHTML = `<div class="arena">${me()}<div class="hp">${S.lang === 'vi' ? th.mvi : th.mja}<div class="bar"><i style="width:100%"></i></div><div class="hearts"></div></div>${monster(i)}</div>`;
  const hs = () => { $('.hearts').innerHTML = Array.from({ length:full }, (_, j) => img('red-heart', j < hearts ? '' : 'o')).join(''); }; hs();
  const hit = s => { const e = $('.arena ' + s); e.classList.remove('hit'); void e.getBoundingClientRect(); e.classList.add('hit'); };
  let hurt = null;
  quiz(ws.map((w, j) => ({ w, type:kinds[j] })), { th, tier, fin, hook(good, w) {
    if (good) { hp--; $('.hp .bar i').style.width = hp * 10 + '%'; hit('.monster'); hurt = null; return false; }
    if (hurt === w) return false;             // mỗi câu mất nhiều nhất một tim
    hurt = w; hearts--; hs(); hit('.dragon');
    if (hearts <= 0) { $$('.tile,.letters button').forEach(b => b.disabled = true); later(() => fin(9, false), 900); return true; }
    return false;
  } });
}

/* ---------- kết quả ---------- */
let playStart = Date.now();
function bumpDay() {                             // chuỗi ngày học
  const d = today(); if (S.day === d) return false;
  S.streak = S.day === d - 1 ? S.streak + 1 : 1; S.day = d; return true;
}
function finish({ i, k, miss, good, special, dbl }) {
  const again = special || (() => play(i, k)), stars = !good ? 0 : miss === 0 ? 3 : miss <= 2 ? 2 : 1;
  const L0 = level().l; let xp = good ? 30 + stars * 10 + (k === 5 ? 30 : 0) : 10, coins = good ? 5 + stars * 5 + (k === 5 ? 15 : 0) : 2, newFriend = false;
  if (dbl) coins *= 2;
  if (i >= 0 && good) { const st = S.stars[THEMES[i].id]; newFriend = k === 5 && !st[5]; st[k] = Math.max(st[k], stars); }
  if (i === -1 && good) S.abc = Math.max(S.abc, stars);
  S.xp += xp; S.coins += coins; save();
  const L = level(), up = L.l > L0, evo = stageOf(L.l) > stageOf(L0), rest = Date.now() - playStart > 20 * 6e4; if (rest) playStart = Date.now();
  const hero = newFriend ? monster(i) : (evo || up || !good) ? me() : '';
  const canNext = i >= 0 && good && (k < 5 || i < 11);
  show(`<div class="screen res"><main class="fill">${hero}<h2>${good ? t('clear') : t('lose')}</h2>${newFriend ? `<p class="note">${(S.lang === 'vi' ? THEMES[i].mvi + ' ' : THEMES[i].mja) + t('bossWin')}</p>` : ''}
    ${good ? `<div class="big" role="img" aria-label="${stars}/3">${[1,2,3].map(n => img('star', n > stars ? 'o' : '')).join('')}</div>` : `<p>${t('loseSub')}</p>`}
    <div class="gain"><span>${img('sparkles')}+${xp}</span><span>${img('coin')}+${coins}</span></div>
    <div class="bar"><i style="width:${L.xp / L.need * 100}%"></i></div>${up ? `<p class="note">${evo ? t('evo') : t('lvup')} ${t('lv')} ${L.l}</p>` : ''}${rest ? `<p class="note">${t('rest')}</p>` : ''}
    <div class="row">${canNext ? `<button class="btn" id="nx">${t(k < 5 ? 'nextSt' : 'nextIsl')}</button>` : ''}<button class="btn ${canNext ? 'alt' : ''}" id="ag">${t('again')}</button><button class="btn alt" id="mp">${t('toMap')}</button></div></main></div>`);
  if (good) {
    sfx(up ? 'lv' : 'win'); const p = rnd(PRAISE.length); later(() => say('p_' + p, PRAISE[p]), 900);
    $('.fill').insertAdjacentHTML('beforeend', Array.from({ length:26 }, (_, n) => `<i class="conf" style="left:${rnd(100)}%;background:${['#ffc93d','#ff5d4d','#5fe0d0','#fff','#a88bff'][n % 5]};animation-delay:${rnd(9) / 10}s"></i>`).join(''));
  }
  on($('#nx'), () => { sfx('tap'); k < 5 ? play(i, k + 1) : map(); }); on($('#ag'), again); on($('#mp'), map);
}

/* ---------- ABC ---------- */
function abc() {
  const th = { c:'#ffe3a3', d:'#b97a1e' };
  show(`<div class="screen th" style="--c:${th.c};--d:${th.d}"><header class="top"><button class="x" id="bk" aria-label="${t('map')}">${BACK}</button><h2>${t('abc')}</h2></header><main class="fill"><div class="wrap"><p class="ask" style="margin-bottom:12px">${t('abcHow')}</p>
    <div class="abc">${ABC.map(a => `<button>${a.l.toUpperCase()} ${a.l}${img(a.pic)}<small>${a.en}</small></button>`).join('')}</div><div class="row"><button class="btn" id="qz">${t('abcQuiz')}</button></div></div></main></div>`);
  on($('#bk'), map);
  $$('.abc button').forEach((b, i) => on(b, async () => { $$('.abc .on').forEach(x => x.classList.remove('on')); b.classList.add('on'); const a = ABC[i]; toast(`${a.en} = ${mean(a)}`); if (await say('l_' + a.l, a.l)) say('w_' + a.en, a.en); }));
  const run = () => { missed = new Set(); shell(th, '', abc); quiz(shuf(ABC).slice(0, 10).map((w, i) => ({ w, type:'A', up:i % 2 === 0 })), { th, tier:1, fin:m => finish({ i:-1, k:0, miss:m, good:true, special:run }) }); };
  on($('#qz'), run);
}

/* ---------- ôn tập ---------- */
function review() {
  const ids = Object.keys(S.w), ok = ids.length >= 5, due = ids.filter(i => S.w[i].t <= today()).length;
  frame('review', 'page', `<div class="wrap"><div class="home">${me()}<div class="stat"><h2>${t('daily')}</h2><span>${ok ? t('dailyD') : t('dailyNo')}</span><span>${S.day === today() ? t('dailyDone') : t('dailyBonus')}</span>
    <span><b>${alive()}</b> ${t('streak')}</span>${ok ? `<button class="btn" id="go">${t('start')}</button>` : ''}</div></div></div>`, review);
  on($('#go'), daily);
}
function daily() {
  missed = new Set();
  const ids = shuf(Object.keys(S.w)).sort((a, b) => (S.w[a].t > today()) - (S.w[b].t > today()) || S.w[a].b - S.w[b].b).slice(0, 10), th = { c:'#8fdce0', d:'#0b6480' };
  preload(ids.map(i => WORDS[i])); shell(th, '', review);
  quiz(shuf(ids).map((id, i) => { const b = S.w[id].b; return { w:WORDS[id], type:b < 2 ? 'LWM'[i % 3] : 'LWMS'[i % 4] }; }), { th, tier:1, fin:m => { const dbl = bumpDay(); finish({ i:-2, k:0, miss:m, good:true, special:daily, dbl }); } });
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
  frame('friends', 'page', `<div class="wrap"><div class="head"><h2>${t('friends')} ${got.filter(Boolean).length} / 12</h2><span>${t('friendsD')}</span></div><div class="grid">${THEMES.map((x, i) => `<div class="ent ${got[i] ? '' : 'locked'}">${monster(i)}<b>${got[i] ? (S.lang === 'vi' ? x.mvi : x.mja) : '？？？'}</b><span>${nameOf(x)}</span></div>`).join('')}</div></div>`, friends);
}
function room() {
  const L = level(), nx = GROW.find(g => g > L.l), ws = Object.values(S.w);
  frame('room', 'page', `<div class="wrap"><div class="home">${me()}<div class="stat"><span><b>${t('lv')} ${L.l}</b></span><span>${nx ? `${t('grow')} ${nx}` : t('grown')}</span><span>${t('known')} <b>${ws.length}</b></span><span>${t('best')} <b>${ws.filter(x => x.b >= 4).length}</b></span></div></div>
    <div class="head"><h2>${t('shop')}</h2></div><div class="grid">${HATS.map(([h, p]) => `<button class="ent ${S.hat === h ? 'on' : ''}">${img(h)}${S.hats.includes(h) ? `<b>${t(S.hat === h ? 'off' : 'wear')}</b>` : `<span class="price">${img('coin')}${p}</span>`}</button>`).join('')}</div></div>`, room);
  $$('.ent').forEach((b, i) => on(b, () => { const [h, p] = HATS[i];
    if (!S.hats.includes(h)) { if (S.coins < p) return sfx('no'), toast(t('poor')); S.coins -= p; S.hats.push(h); S.hat = h; } else S.hat = S.hat === h ? '' : h;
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

document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
document.addEventListener('contextmenu', e => { if (!e.target.closest('textarea,input')) e.preventDefault(); });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
  navigator.serviceWorker.ready.then(() => setTimeout(async () => {      // tải sẵn mọi file để chơi khi mất mạng
    const files = new Set([...ALL.flatMap(w => [`audio/w_${w.en}.mp3`, `audio/s_${w.en}.mp3`, /^[a-z]/.test(w.pic) && `img/${w.pic}.webp`]), ...ABC.flatMap(a => [`audio/l_${a.l}.mp3`, `audio/w_${a.en}.mp3`, `img/${a.pic}.webp`]),
      ...PRAISE.map((_, i) => `audio/p_${i}.mp3`), ...HATS.map(h => `img/${h[0]}.webp`), ...THEMES.flatMap(x => x.art.map(a => `img/${a}.webp`)),
      ...'speaker-high-volume turtle star locked red-heart sparkles coin fire balloon puzzle-piece input-latin-letters open-book wrapped-gift counterclockwise-arrows-button t-rex world-map palm-tree spiral-shell'.split(' ').map(n => `img/${n}.webp`)].filter(Boolean));
    for (const f of files) { try { await (await fetch(f)).arrayBuffer(); } catch { return; } }
  }, 4000));
}
title();
}
