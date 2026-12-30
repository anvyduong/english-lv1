// Nhân vật và cảnh vẽ bằng SVG. Ánh sáng luôn từ góc trên bên trái.
const img = (n, cls = '') => `<img class="${cls}" src="img/${n}.webp" alt="" draggable="false">`;

// Hình của một từ: ảnh, vệt màu (#...), hoặc số (kèm chấm để đếm)
function pic(w) {
  const p = w.pic;
  if (p[0] === '#') return `<svg class="pic" viewBox="0 0 100 100"><path d="M50 8C62 6 64 17 74 17S92 26 88 38 96 54 91 65 77 74 74 85 56 88 48 93 30 88 26 79 9 72 10 59 4 42 13 34 20 20 31 19 40 9 50 8Z" fill="${p}" stroke="#12344a" stroke-opacity=".25" stroke-width="2.5"/><path d="M27 37C32 28 40 24 48 23" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="6" stroke-linecap="round"/><circle cx="86" cy="86" r="6" fill="${p}" stroke="#12344a" stroke-opacity=".25" stroke-width="2"/></svg>`;
  if (/^\d+$/.test(p)) {
    const n = +p, cols = ['#ff5d4d','#1f6fe0','#2ea44b','#e07a00','#8b46c9'], c = cols[n % 5];
    let dots = '';
    for (let i = 0; i < n; i++) { const r = Math.floor(i / 5), inRow = Math.min(5, n - r * 5);
      dots += `<circle cx="${50 + (i % 5 - (inRow - 1) / 2) * 15}" cy="${n > 5 ? 77 + r * 14 : 82}" r="5.5" fill="${c}"/>`; }
    return `<svg class="pic" viewBox="0 0 100 100"><text x="50" y="63" text-anchor="middle" font-family="Andika,'Baloo 2',sans-serif" font-weight="700" font-size="66" fill="${c}">${n}</text>${dots}</svg>`;
  }
  return img(p, 'pic');
}

// Rồng con: st 0 trứng, 1 bé, 2 có cánh, 3 lớn, 4 rồng vàng; skin là mã màu trong SKINS
function dragon(st, hat, skin = '') {
  const sk = skin && typeof SKINS !== 'undefined' ? SKINS.find(x => x[0] === skin) : null;
  const [c, dk, lt, cr] = sk ? sk[2] : (st > 3 ? ['#ffb52e','#d97b00','#ffd77a','#fff3cf'] : ['#ff7a5c','#d44a35','#ffa58c','#ffe9c7']);
  const eye = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#2b1a2f"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .38}" fill="#fff"/><circle cx="${x + r * .35}" cy="${y + r * .35}" r="${r * .17}" fill="#fff"/>`;
  const top = hat ? `<image href="img/${hat}.webp" x="60" y="${st ? -24 : -34}" width="80" height="80"/>` : '';
  if (!st) return `<svg class="dragon" viewBox="0 -36 200 236"><ellipse cx="100" cy="188" rx="58" ry="8" fill="#0b3a4d" opacity=".25"/>
    <path d="M100 24C140 24 164 84 164 126S136 188 100 188 36 168 36 126 60 24 100 24Z" fill="#fff1cf"/><path d="M152 78C160 98 164 112 164 126 164 168 136 188 100 188 76 188 56 178 45 160 100 180 150 150 152 78Z" fill="#f0cf94"/>
    <g fill="${c}"><circle cx="70" cy="60" r="11"/><circle cx="134" cy="76" r="8"/><circle cx="58" cy="146" r="10"/><circle cx="136" cy="152" r="13"/><circle cx="104" cy="42" r="6"/></g>
    ${eye(80,108,11)}${eye(120,108,11)}<path d="M91 124Q100 133 109 124" fill="none" stroke="#2b1a2f" stroke-width="4" stroke-linecap="round"/><ellipse cx="64" cy="124" rx="9" ry="5" fill="#ff9aa2"/><ellipse cx="136" cy="124" rx="9" ry="5" fill="#ff9aa2"/>${top}</svg>`;
  const wing = st > 1 ? (() => { const y = st > 2 ? 62 : 92, x = st > 2 ? 2 : 20;
    const w = `<path d="M72 138C50 ${y + 18} 30 ${y} ${x} ${y}C${x + 12} ${y + 20} ${x + 4} ${y + 34} ${x + 8} ${y + 48}Q${x + 22} ${y + 40} 32 ${y + 62}Q46 ${y + 56} 56 158Z" fill="#ffd25e"/><path d="M72 138C50 ${y + 18} 30 ${y} ${x} ${y}M66 140Q40 ${y + 40} ${x + 8} ${y + 48}M62 148Q46 ${y + 58} 32 ${y + 62}" fill="none" stroke="${dk}" stroke-width="5" stroke-linecap="round"/>`;
    return w + `<g transform="matrix(-1 0 0 1 200 0)">${w}</g>`; })() : '';
  const spikes = st > 2 ? `<path d="M84 36L91 14 100 30 109 14 116 36Z" fill="#ffd25e" stroke="${dk}" stroke-width="3" stroke-linejoin="round"/>` : '';
  return `<svg class="dragon" viewBox="0 -36 200 236"><ellipse cx="100" cy="189" rx="62" ry="8" fill="#0b3a4d" opacity=".25"/>${wing}
    <path d="M130 170C168 182 190 158 178 128 172 146 158 152 132 140Z" fill="${dk}"/><path d="M168 138C156 120 170 104 188 94 190 108 204 122 186 140Z" fill="#ffd25e"/>
    <ellipse cx="100" cy="146" rx="44" ry="42" fill="${c}"/><path d="M144 146A44 42 0 0 1 70 177C104 184 132 164 136 122Q144 132 144 146Z" fill="${dk}" opacity=".55"/>
    <ellipse cx="98" cy="152" rx="27" ry="30" fill="${cr}"/><path d="M76 142H120M73 154H123M77 166H119" stroke="#e9c48e" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="76" cy="184" rx="17" ry="9" fill="${dk}"/><ellipse cx="124" cy="184" rx="17" ry="9" fill="${dk}"/>
    <path d="M62 132Q44 138 50 152" fill="none" stroke="${c}" stroke-width="15" stroke-linecap="round"/><path d="M138 132Q156 138 150 152" fill="none" stroke="${dk}" stroke-width="15" stroke-linecap="round"/>
    <path d="M62 50C48 40 44 22 52 10 60 24 72 28 82 38Z" fill="#ffd25e"/><path d="M138 50C152 40 156 22 148 10 140 24 128 28 118 38Z" fill="#f0b437"/>${spikes}
    <path d="M100 30C142 30 164 54 164 82S138 126 100 126 36 110 36 82 58 30 100 30Z" fill="${c}"/><path d="M152 54C160 62 164 72 164 82 164 110 138 126 100 126 80 126 62 121 51 113 110 122 150 96 152 54Z" fill="${dk}" opacity=".5"/>
    <path d="M52 66Q60 46 80 41" fill="none" stroke="${lt}" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="100" cy="101" rx="36" ry="21" fill="${cr}"/><circle cx="90" cy="92" r="3" fill="${dk}"/><circle cx="110" cy="92" r="3" fill="${dk}"/>
    <path d="M84 102Q100 119 116 102Q100 107 84 102Z" fill="#8e2438" stroke="#8e2438" stroke-width="4" stroke-linejoin="round"/>
    ${eye(70,75,13)}${eye(130,75,13)}<ellipse cx="53" cy="95" rx="9" ry="6" fill="#ff9aa2"/><ellipse cx="147" cy="95" rx="9" ry="6" fill="#ff9aa2"/>${top}</svg>`;
}

// 26 quái vật, mỗi con một dáng
const MON = [
  ['#8fce3c','#4f8f17','round',2,'ears'], ['#ff5f6d','#b52a45','drop',1,'leaf'], ['#b06cf0','#6b32ad','blob',3,'antenna'], ['#4a9dff','#1f5cb8','cube',2,'horns'],
  ['#ffa35c','#c2601b','tall',1,'ears'], ['#ffcb3d','#c48300','round',2,'horns'], ['#3fc4a4','#16826a','cube',3,'antenna'], ['#6b7ff2','#3543a8','blob',2,'spikes'],
  ['#7fd6f0','#2d8fb0','drop',2,'antenna'], ['#f07aa5','#ad3767','tall',2,'horns'], ['#9b86f5','#5a43b8','drop',3,'ears'], ['#ff8a3c','#b84f0c','blob',1,'spikes'],
  ['#ff9ec4','#b8477a','round',1,'leaf'], ['#4fd0c7','#17807a','tall',2,'antenna'], ['#3f8fe8','#1c4f9c','drop',1,'horns'], ['#7ac943','#3f7d14','tall',3,'leaf'],
  ['#ffd54a','#b97f00','blob',1,'ears'], ['#c98a55','#7d4a1f','round',3,'spikes'], ['#8a93a8','#474f66','cube',1,'spikes'], ['#e85d75','#962b45','cube',2,'leaf'],
  ['#73d455','#2a7a1e','blob',2,'antenna'], ['#f0ad4e','#9e5b11','round',3,'ears'], ['#ff7597','#ad2952','drop',2,'leaf'], ['#3ab8eb','#12608f','tall',1,'spikes'],
  ['#7579f0','#312f96','cube',3,'horns'], ['#c770eb','#6c2291','drop',3,'horns']];
function monster(i) {
  const [c, d, shape, eyes, top] = MON[i];
  const body = {
    round:'M100 38C148 38 174 74 174 116S146 184 100 184 26 158 26 116 52 38 100 38Z',
    drop:'M100 26C118 58 170 82 170 130 170 166 140 184 100 184S30 166 30 130C30 82 82 58 100 26Z',
    blob:'M98 42C126 28 152 48 156 74 180 88 184 124 164 142 164 172 130 188 100 180 70 188 36 172 36 142 16 124 20 88 44 74 48 48 72 32 98 42Z',
    cube:'M54 44Q100 34 146 44 168 46 168 72 176 114 168 158 166 182 142 182 100 188 58 182 34 182 32 158 24 114 32 72 32 46 54 44Z',
    tall:'M100 28C138 28 152 62 152 100 152 128 164 150 158 172 152 188 128 180 100 182S48 188 42 172C36 150 48 128 48 100 48 62 62 28 100 28Z' }[shape];
  const tops = {
    ears:`<path d="M58 66C36 50 30 26 38 12 58 16 76 30 84 48Z" fill="${c}"/><path d="M142 66C164 50 170 26 162 12 142 16 124 30 116 48Z" fill="${d}"/><path d="M58 52Q46 38 46 26 60 32 68 44Z" fill="#ffd9d0"/>`,
    leaf:`<path d="M100 40Q98 22 104 12" stroke="#5a7d1c" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M104 20Q130 0 156 14 138 40 104 26Z" fill="#6fc23a"/><path d="M98 24Q74 6 54 18 70 40 98 30Z" fill="#4f9c22"/>`,
    antenna:`<path d="M76 50Q66 26 52 20M124 50Q134 26 148 20" stroke="${d}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="50" cy="18" r="10" fill="#ffd23f"/><circle cx="150" cy="18" r="10" fill="#ffd23f"/>`,
    horns:`<path d="M60 62C38 54 32 32 38 14 50 32 68 34 82 46Z" fill="#fff1cf"/><path d="M140 62C162 54 168 32 162 14 150 32 132 34 118 46Z" fill="#ecd39c"/>`,
    spikes:`<path d="M44 74L38 38 66 52 78 16 100 44 122 16 134 52 162 38 156 74Z" fill="${d}" stroke="${d}" stroke-width="5" stroke-linejoin="round"/>` }[top];
  const ey = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x}" cy="${y + 2}" r="${r * .55}" fill="#2b1a2f"/><circle cx="${x - r * .2}" cy="${y - r * .2}" r="${r * .2}" fill="#fff"/>`;
  const es = eyes === 1 ? ey(100,94,27) : eyes === 2 ? ey(76,94,19) + ey(124,94,19) : ey(64,98,15) + ey(100,86,18) + ey(136,98,15);
  const mouth = i % 3 === 0 ? `<path d="M68 128Q100 164 132 128Z" fill="#6d1c34"/><path d="M78 129L85 141 92 130ZM108 130L115 141 122 129Z" fill="#fff"/>`
    : i % 3 === 1 ? `<path d="M72 132Q86 144 100 132T128 132" fill="none" stroke="#3b1730" stroke-width="6" stroke-linecap="round"/><path d="M104 137L111 150 118 138Z" fill="#fff"/>`
    : `<ellipse cx="100" cy="138" rx="19" ry="15" fill="#6d1c34"/><path d="M85 146Q100 134 115 146 100 160 85 146Z" fill="#ff7d8d"/>`;
  return `<svg class="monster" viewBox="0 0 200 200"><defs><clipPath id="mc${i}"><path d="${body}"/></clipPath></defs><ellipse cx="100" cy="187" rx="66" ry="8" fill="#0b3a4d" opacity=".25"/>${tops}
    <ellipse cx="70" cy="182" rx="20" ry="10" fill="${d}"/><ellipse cx="130" cy="182" rx="20" ry="10" fill="${d}"/><path d="${body}" fill="${c}"/>
    <g clip-path="url(#mc${i})"><path d="M200 40V200H20Q160 190 158 40Z" fill="${d}" opacity=".45"/><g fill="${d}" opacity=".35"><circle cx="52" cy="140" r="8"/><circle cx="44" cy="120" r="5"/><circle cx="66" cy="160" r="5"/></g><path d="M48 84Q56 62 74 54" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="8" stroke-linecap="round"/></g>${es}${mouth}</svg>`;
}

// Hòn đảo trên bản đồ
function island(c, d, id) {
  return `<svg class="isle" viewBox="0 0 240 150" aria-hidden="true"><ellipse cx="120" cy="112" rx="116" ry="34" fill="#0b7f97" opacity=".5"/><ellipse cx="120" cy="105" rx="112" ry="32" fill="#c9f5ee"/>
  <path d="M16 96C16 72 62 62 120 62S224 72 224 96 178 132 120 132 16 120 16 96Z" fill="#e8b765"/><path d="M16 92C16 68 62 58 120 58S224 68 224 92 178 124 120 124 16 114 16 92Z" fill="#ffe3a3"/>
  <path d="M34 84C32 60 60 58 74 46 92 28 116 36 132 44 158 34 178 50 186 62 208 66 212 82 204 92 184 108 150 112 120 112S38 104 34 84Z" fill="${d}"/><path d="M34 78C32 54 60 52 74 40 92 22 116 30 132 38 158 28 178 44 186 56 208 60 212 76 204 86 184 102 150 104 120 104S38 98 34 78Z" fill="${c}"/>
  <path d="M52 68Q66 60 78 50 92 38 108 40" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="6" stroke-linecap="round"/></svg>`;
}

// Cảnh màn hình mở đầu
const SCENE = `<svg class="scene" viewBox="0 0 1200 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>
<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#29a9e0"/><stop offset="1" stop-color="#bdf0ea"/></linearGradient>
<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#25c3cf"/><stop offset="1" stop-color="#0b7f9c"/></linearGradient>
<linearGradient id="hill" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8fdc57"/><stop offset="1" stop-color="#3f9d42"/></linearGradient></defs>
<rect width="1200" height="800" fill="url(#sky)"/><circle cx="250" cy="150" r="120" fill="#fff6c9" opacity=".45"/><circle cx="250" cy="150" r="74" fill="#ffe066"/>
<g fill="#fff"><path d="M800 190C800 160 840 150 860 164 876 124 940 126 950 164 990 154 1016 190 990 208H820C806 208 800 200 800 190Z"/><path opacity=".85" d="M420 110C420 90 446 84 460 94 472 66 516 68 522 94 550 88 566 112 550 124H434C424 124 420 118 420 110Z"/><path opacity=".7" d="M60 330C60 306 92 298 108 310 122 276 176 280 184 310 216 302 236 330 216 344H76C64 344 60 338 60 330Z"/></g>
<path d="M0 470C120 400 210 410 300 455 360 400 430 410 500 470Z" fill="#7ccbd0"/><path d="M760 470C860 380 960 370 1040 430 1100 400 1160 410 1200 440V470Z" fill="#69bfc6"/>
<rect y="462" width="1200" height="338" fill="url(#sea)"/><g stroke="#d6fbf5" stroke-width="6" stroke-linecap="round" opacity=".6"><path d="M70 510H170M250 540H300M960 505H1060M1100 560H1160M60 620H130M1040 640H1130"/></g>
<ellipse cx="600" cy="726" rx="560" ry="120" fill="#c9f5ee" opacity=".8"/><path d="M80 740C120 640 340 610 600 610S1080 640 1120 740 1000 830 600 830 60 830 80 740Z" fill="#ffe3a3"/><path d="M640 612C900 616 1080 650 1120 740 1140 800 1000 830 700 830 900 800 1000 700 640 612Z" fill="#f2c36d"/>
<path d="M180 690C200 590 300 560 380 590 440 520 560 540 600 590 680 540 800 540 850 600 940 580 1010 620 1020 690 960 730 780 722 600 722S230 730 180 690Z" fill="url(#hill)"/>
<g><path d="M262 640C270 540 258 470 226 400" fill="none" stroke="#a8692c" stroke-width="24" stroke-linecap="round"/><path d="M268 640C276 540 264 470 232 400" fill="none" stroke="#7c4818" stroke-width="7"/><g fill="#2e9b46"><path d="M226 404C170 340 100 350 70 400 120 384 170 392 226 404Z"/><path d="M226 404C230 320 170 290 110 300 160 320 190 350 226 404Z"/><path d="M226 404C180 410 120 440 110 490 150 450 190 430 226 404Z"/></g><g fill="#49bd55"><path d="M226 404C250 320 320 300 370 330 310 336 270 360 226 404Z"/><path d="M226 404C290 370 350 390 370 440 320 410 270 404 226 404Z"/></g><circle cx="222" cy="414" r="13" fill="#6b3d17"/><circle cx="244" cy="420" r="13" fill="#8a5230"/></g>
<g><path d="M946 640C940 560 950 500 984 440" fill="none" stroke="#a8692c" stroke-width="20" stroke-linecap="round"/><g fill="#2e9b46"><path d="M984 444C1030 380 1090 390 1120 434 1070 424 1030 430 984 444Z"/><path d="M984 444C980 370 1030 340 1084 350 1040 366 1010 394 984 444Z"/></g><g fill="#49bd55"><path d="M984 444C950 380 890 370 850 400 900 402 940 416 984 444Z"/><path d="M984 444C930 430 880 456 870 500 910 470 950 456 984 444Z"/></g></g></svg>`;
