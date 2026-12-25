{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>';
const byId = Object.fromEntries(LES.map(l => [l.id, l])), dom = id => DOM.find(d => d.id === id[0]);
/* SITE: the copy that runs on ledgerflow-uae.github.io, where embeds, printing, downloads and installing are allowed */
const SITE = !!window.LF_SITE, BASE = window.LF_BASE || '', WA = 'https://wa.me/971565625029?text=';
const NAV = [['home', 'Home', [['home', 'Home'], ['begin', 'Start here'], ['feedback', 'Give feedback']]], ['lessons', 'Units', [['lessons', 'Units and lessons'], ['videos', 'Video library']]], ['practice', 'Practice', [['practice', 'Free practice'], ['errors', 'My mistakes'], ['cases', 'Case studies'], ['journal', 'Journal entries'], ['cards', 'Flash cards']]], ['exam', 'Exam', []], ['sheet', 'Reference', [['sum', 'Unit summary'], ['sheet', 'Formulas'], ['lab', 'Lab'], ['search', 'Search']]], ['level', 'My level', [['level', 'Level and progress'], ['los', 'Road to 100'], ['cert', 'Completion certificate'], ['plan', 'Weekly'], ['sprint', 'Day by day'], ['students', 'Students']]]];
const shuf = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sum = a => a.reduce((x, y) => x + y, 0), fmt = n => Math.round(n).toLocaleString('en-US');
const today = () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); };

/* keep arithmetic left-to-right inside Arabic text */
const NUM = '[(√$]*\\d[\\d,.]*[)%]*', OPD = `(?:<b>${NUM}</b>|${NUM})`, MATH = new RegExp(`${OPD}(?:\\s*[−+×÷=≈]\\s*[(√$]*${OPD})+`, 'g');
const mth = s => s.replace(MATH, x => { const t = x.match(/[.,]$/) ? x.slice(-1) : ''; return `<bdi dir="ltr">${t ? x.slice(0, -1) : x}</bdi>${t}`; });
/* ---------- saved state ---------- */
const LANG = document.documentElement.lang === 'en' ? 'en' : 'ar', DL = LANG === 'en' ? 'en-GB' : 'ar-EG-u-nu-latn';
const KEY = 'fmaa-v1', blank = { done: {}, q: {}, cards: {}, ex: [], date: '', hrs: 6, ses: null, park: null, lang: 'en', name: '', voice: '', stu: {}, sd: {}, star: {}, days: {}, je: {}, cs: {}, sp: null, bg: null, diag: null, lv: {}, ml: [], mute: 0, rate: 1 };
let S = { ...blank };
try { S = { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch {}
let owner = false, remote = null, rt = 0, synced = '';
const packed = () => JSON.stringify({ done: S.done, q: S.q, cards: S.cards, ex: S.ex, date: S.date, hrs: S.hrs, name: S.name, stu: S.stu, sd: S.sd, star: S.star, days: S.days, je: S.je, cs: S.cs, sp: S.sp, diag: S.diag, lv: S.lv, ml: S.ml });
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {}
  if (remote) { clearTimeout(rt); rt = setTimeout(push, 2500); }
}
async function push() { const p = packed(); if (!remote || p === synced) return; try { await remote.set({ json: p }); synced = p; } catch {} }
function merge(o) {
  Object.assign(S.star, o.star); S.lv = { ...o.lv, ...S.lv }; Object.assign(S.je, o.je); if (o.sp && !S.sp) S.sp = o.sp; Object.entries(o.cs || {}).forEach(([k, v]) => S.cs[k] = Math.max(S.cs[k] || 0, v)); if (o.diag && (!S.diag || o.diag.t > S.diag.t)) S.diag = o.diag; for (const k in o.days || {}) S.days[k] = Math.max(S.days[k] || 0, o.days[k]);
  S.name = S.name || o.name || ''; for (const k in o.sd || {}) S.sd[k] = Math.max(S.sd[k] || 0, o.sd[k]);
  for (const k in o.stu || {}) S.stu[k] = [...new Map([...o.stu[k], ...(S.stu[k] || [])].map(r => [r.t, r])).values()].sort((x, y) => x.t - y.t).slice(-20);
  for (const k in S.sd) if (S.stu[k]) { S.stu[k] = S.stu[k].filter(r => r.t > S.sd[k]); if (!S.stu[k].length) delete S.stu[k]; }
  Object.assign(S.done, { ...o.done, ...S.done });
  for (const k in o.q || {}) if (!S.q[k] || o.q[k][2] > S.q[k][2]) S.q[k] = o.q[k];
  for (const k in o.cards || {}) S.cards[k] = Math.max(S.cards[k] || 0, o.cards[k]);
  const seen = new Set(S.ex.map(e => e.t)); S.ex = S.ex.concat((o.ex || []).filter(e => !seen.has(e.t))).sort((a, b) => a.t - b.t).slice(-40);
  S.ml = [...new Map([...(o.ml || []), ...(S.ml || [])].map(m => [m[0] + m[3], m])).values()].sort((a, b) => a[3] - b[3]).slice(-300);
  if (!S.date) { S.date = o.date || ''; S.hrs = o.hrs || S.hrs; }
}
(async () => {
  try {
    const [db, user] = await Promise.all([claude.use('db'), claude.use('user')]);
    try { if (await user?.isOwner()) { owner = true; nav(); } } catch {} if (!db || !user) return;
    const id = await user.id(); if (!id) return;
    const ref = db.doc('data/users/' + id + '/progress'), s = await ref.get();
    if (s.exists) { synced = s.data().json; merge(JSON.parse(synced)); }
    else if (s.metadata?.fromCache) return;
    remote = ref; save();
    if (['home', 'lessons', 'plan', 'videos'].includes(cur) && !/^#v-/.test(location.hash) && scrollY < 50 && !(player && player.on)) route();
  } catch {}
})();
let sample = null;
(async () => { try { sample = await window.claude?.use('sample'); document.querySelectorAll('.ask').forEach(e => e.hidden = !sample); } catch {} })();

/* ---------- video scenes ---------- */
const V = {
  Q: d => `<div class="qq">${mth(d)}</div>`,
  W: d => `<div class="wk">${d[0].map(x => `<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>`,
  T: d => `<div class="t1">${d[0]}</div><div class="rule" style="--i:1"></div><div class="t2" style="--i:1.5">${d[1]}</div>`,
  F: d => `<div class="fl">${d.map((x, i) => `<span class="a" style="--i:${i}"><i>${i + 1}</i><bdi>${x}</bdi></span>`).join('')}</div>`,
  C: d => `<div class="cp">${d.map((c, j) => `<div class="a" style="--i:${j * 2}"><b><bdi>${c[0]}</bdi></b>${c[1].map((x, i) => `<span class="a" style="--i:${j * 2 + 1 + i * .5}"><bdi ${/[\u0600-\u06ff]/.test(x) ? 'dir="rtl"' : ''}>${x}</bdi></span>`).join('')}</div>`).join('')}</div>`,
  E: d => `<div class="eqn">${d.map((x, i) => `<span class="a ${x.length < 2 ? 'o' : 'p'}" style="--i:${i * .7}">${x}</span>`).join('')}</div>`,
  B: d => { const m = Math.max(...d.map(x => x[1])); return `<div class="bs">${d.map((x, i) => `<div class="a" style="--i:${i}"><bdi>${x[0]}</bdi><u><i style="width:${x[1] / m * 62}%"></i><bdi>${x[2]}</bdi></u></div>`).join('')}</div>`; },
  R: d => `<table><tr class="a">${d[0].map(h => `<th><bdi>${h}</bdi></th>`).join('')}</tr>${d[1].map((r, i) => `<tr class="a" style="--i:${i + 1}">${r.map(c => `<td><bdi>${c}</bdi></td>`).join('')}</tr>`).join('')}</table>`,
  N: d => `<div class="nb"><bdi>${d[0]}</bdi></div><div class="t2" style="--i:1">${d[1]}</div><div class="en" style="--i:2">${d[2]}</div>`,
  J: d => `<div class="ta"><h4>${d[0]}</h4><div><div><em>Debit</em>${d[1].map((x, i) => `<p class="a" style="--i:${i + 1}"><span>${x[0]}</span><b>${x[1]}</b></p>`).join('')}</div><div><em>Credit</em>${d[2].map((x, i) => `<p class="a" style="--i:${i + 3}"><span>${x[0]}</span><b>${x[1]}</b></p>`).join('')}</div></div></div>`,
  G: d => `<svg viewBox="0 0 400 215" direction="ltr" font-size="13" fill="#fff" font-weight="500"><path d="M40 10V185H385" stroke="#8fc3dc" fill="none" stroke-width="2"/><path class="dr" style="--i:1" pathLength="1" d="M40 185L370 20" stroke="#fff" stroke-width="4" fill="none"/><path class="dr" style="--i:3" pathLength="1" d="M40 135L370 70" stroke="#f97355" stroke-width="4" fill="none"/><g class="a" style="--i:5"><circle cx="205" cy="102.5" r="8" fill="#ffe4dc" stroke="#f97355" stroke-width="3"/><path d="M205 112V185" stroke="#a5efe2" stroke-dasharray="4 4"/><text x="205" y="205" text-anchor="middle" font-size="15" font-weight="700">${d[1]}</text></g><text x="355" y="16" text-anchor="end" class="a" style="--i:2">Revenue</text><text x="372" y="92" text-anchor="end" class="a" fill="#ffc2b3" style="--i:4">Total cost</text><text x="46" y="106" class="a" style="--i:3.5" fill="#ffc2b3">Fixed 40,000</text></svg>`,
  X: d => `<svg viewBox="0 0 400 215" direction="ltr" fill="#fff" font-weight="700" font-size="17" text-anchor="middle"><path class="dr" style="--i:0" pathLength="1" d="M200 40L320 175H80Z" fill="none" stroke="#f97355" stroke-width="7" stroke-linejoin="round"/><text x="200" y="26" class="a" style="--i:2">${d[0]}</text><text x="85" y="202" class="a" style="--i:3">${d[1]}</text><text x="315" y="202" class="a" style="--i:4">${d[2]}</text><text x="200" y="135" class="a" style="--i:5" fill="#a5efe2" font-size="22">Fraud</text></svg>`
};
let player = null, sound = !S.mute, rate = S.rate || 1;
class Player {
  constructor(el, l, start = 0) {
    this.el = el; this.l = l; this.i = start; this.on = false; this.tok = 0; this.fresh = true; this.T = typeof AUD !== 'undefined' && AUD[l.id]?.t;
    el.className = 'pl';
    el.innerHTML = `<div class="stage"><div class="sc"></div><div class="endc" hidden><b>Video finished</b><div>${this.after()}</div></div><button class="big" aria-label="Play the video"><span>${PLAY}</span></button></div><p class="cap" aria-live="off"></p><div class="seg">${l.v.map((_, i) => `<button data-i="${i}" aria-label="Scene ${i + 1}"><i></i></button>`).join('')}</div><div class="ctl"><button class="go">Play</button><button data-c="prev">Previous</button><button data-c="next">Next</button>${this.T ? '<bdi class="tm" dir="ltr"></bdi>' : ''}<button data-c="snd" class="sp"></button><button data-c="rate"></button><button data-c="full">Full screen</button></div>${this.T ? `<p class="vo">The voice is computer generated.</p>` : SITE ? '<div class="vo"></div>' : ''}<details class="tx"><summary>Read the video text</summary><ol>${l.v.map((s, i) => `<li><button data-i="${i}">${esc(s[0])}</button></li>`).join('')}</ol></details>`;
    el.onclick = e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.i) this.go(+b.dataset.i); else if (b.classList.contains('big') || b.classList.contains('go')) this.on ? this.pause() : this.play();
      else if (b.dataset.c === 'prev') this.go(Math.max(0, this.i - 1)); else if (b.dataset.c === 'next') this.go(Math.min(l.v.length - 1, this.i + 1));
      else if (b.dataset.c === 'snd') { sound = !sound; S.mute = sound ? 0 : 1; save(); this.ui(); if (this.a) this.a.muted = !sound; else if (this.on) this.run(); }
      else if (b.dataset.c === 'rate') { rate = rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? .75 : 1; S.rate = rate; save(); this.ui(); if (this.a) this.a.playbackRate = rate; else if (this.on) this.run(); }
      else if (b.dataset.c === 'qs') { const q = $('#s3'); if (document.fullscreenElement) document.exitFullscreen(); if (q) q.scrollIntoView({ behavior: 'smooth' }); else location.hash = 'l-' + l.id; }
      else if (b.dataset.c === 'full') { const p = document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.(); p?.catch?.(() => {}); }
    };
    this.draw(); this.ui();
  }
  draw() { const s = this.l.v[this.i], c = this.el.querySelector('.sc'), n = c.cloneNode(false); n.innerHTML = V[s[1]](s[2]); c.replaceWith(n); this.el.querySelector('.cap').textContent = s[0]; }
  ui() {
    const q = s => this.el.querySelector(s);
    q('.endc').hidden = !this.end; this.clock();
    q('.big').hidden = !this.fresh; q('.go').textContent = this.on ? 'Pause' : this.end ? 'Start over' : 'Play';
    q('[data-c=snd]').textContent = sound ? 'Sound on' : 'Sound off'; q('[data-c=rate]').innerHTML = `<bdi dir="ltr">${rate}x</bdi>`; q('[data-c=rate]').setAttribute('aria-label', 'Speed ' + rate);
    this.el.querySelectorAll('.seg button').forEach((b, i) => b.className = i < this.i || this.end ? 'd' : i === this.i ? 'n' : '');
  }
  /* what to do once the video is over */
  after() {
    const l = this.l, L = l.q ? SOLVE : LES, n = L[L.indexOf(l) + 1];
    return (l.q ? `<a class="btn pri" href="#l-${l.l}">Lesson questions</a>` : '<button class="pri" data-c="qs">Solve the lesson’s questions</button>') + (n ? `<a class="btn" href="#${l.q ? 'v' : 'l'}-${n.id}">${l.q ? 'Next problem' : 'Next lesson'}</a>` : '');
  }
  clock() { const e = this.el.querySelector('.tm'), f = x => Math.floor(x / 60) + ':' + String(Math.floor(x % 60)).padStart(2, '0'); if (e && this.T) e.textContent = f(this.end ? AUD[this.l.id].end : this.a ? this.a.currentTime : this.T[this.i]) + ' / ' + f(AUD[this.l.id].end); }
  hush() { this.tok++; clearTimeout(this.tm); this.a?.pause(); }
  pause() { this.on = false; this.hush(); this.ui(); }
  play() { if (this.end) { this.end = false; this.i = 0; if (this.a) this.a.currentTime = 0; } this.on = true; clearTimeout(this.tm); this.fresh = false; this.run(); }
  go(i) { this.i = i; this.end = false; this.fresh = false; if (this.a) this.a.currentTime = this.T[i] + .02; if (this.on) this.run(); else { this.draw(); this.ui(); } }
  wait(ms) { return new Promise(r => this.tm = setTimeout(r, ms)); }
  /* the whole lesson is one sound file, so nothing stops between scenes; T has the start time of every scene */
  aud() {
    if (!this.a) {
      const a = this.a = new Audio(`${BASE}audio/${LANG}/${this.l.id}.mp3${this.bad ? '?r=' + this.bad : ''}`); a.preload = 'auto'; if (this.i) a.currentTime = this.T[this.i] + .02;
      a.ontimeupdate = () => { if (!this.on || a.seeking) return; this.clock(); let i = 0; while (i < this.T.length - 1 && this.T[i + 1] <= a.currentTime + .03) i++; if (i !== this.i) { this.i = i; this.draw(); this.ui(); } };
      a.onended = () => { if (this.on) this.fin(); }; a.onerror = () => { if (this.a !== a) return; this.a = null; this.bad = (this.bad || 0) + 1; if (this.bad > 2) { this.T = null; const b = this.el.querySelector('.vo'); if (b) b.textContent = 'The sound file did not load, so the video plays with captions only.'; } if (this.on) this.tm = setTimeout(() => this.run(), 800); };
    }
    this.draw(); this.ui(); this.a.muted = !sound; this.a.playbackRate = rate; this.a.play().catch(e => { if (e.name === 'NotAllowedError') this.pause(); });
  }
  fin() { this.on = false; this.end = true; this.ui(); if (!S.done[this.l.id]) { S.done[this.l.id] = Date.now(); save(); const b = $('#dn'); if (b) b.textContent = 'Lesson finished'; } }
  async run() {
    if (this.T) { if (this.a && Math.abs(this.a.currentTime - this.T[this.i]) > (this.T[this.i + 1] ?? 1e9) - this.T[this.i]) this.a.currentTime = this.T[this.i] + .02; return this.aud(); }
    this.hush(); const my = this.tok; this.draw(); this.ui();
    /* no sound file: captions only, never a voice of the device */
    await this.wait(Math.max(3500, this.l.v[this.i][0].length * 78 / rate));
    if (my !== this.tok) return;
    if (this.i < this.l.v.length - 1) { this.i++; this.run(); }
    else this.fin();
  }
}
const mins = l => typeof AUD !== 'undefined' && AUD[l.id] ? Math.max(1, Math.round(AUD[l.id].end / 6) / 10) : Math.max(1, Math.round(sum(l.v.map(s => s[0].length)) * 78 / 60000 * 10) / 10);

/* ---------- questions ---------- */
/* Arabic wording: whole sentences come from AR, options that are only numbers get their unit translated */
const GSK = GEN.map(f => f()[1].replace(/\$?\d[\d,]*%?/g, '#'));
const unitAr = o => /^(Under|Over)applied by/.test(o) ? (o[0] === 'U' ? 'محملة بالنقص بمبلغ ' : 'محملة بالزيادة بمبلغ ') + o.split(' by ')[1] : o.replace(/ unfavorable/, ' غير ملائم').replace(/ favorable/, ' ملائم').replace(/ units/, ' وحدة').replace(/ times/, ' مرة').replace(/ days/, ' يومًا');
function ar(e, q) {
  if (e.f) { const [t, ...o] = FIN[e.f[0]][e.f[1]].ar; return { stem: t, opts: o }; }
  if (e.c) return { stem: e.c.ar, opts: e.c.v.map(v => CF[e.c.f](v, true)) };
  if (e.g) { const n = q.stem.match(/\$?\d[\d,]*%?/g) || [], i = GSK.indexOf(q.stem.replace(/\$?\d[\d,]*%?/g, '#')); let k = 0; return i < 0 ? null : { stem: GAR[i].replace(/#/g, () => n[k++]), opts: q.opts.map(unitAr) }; }
  const [l, i] = e.id.split('.'), a = AR[l][+i]; return a && { stem: a.s, opts: a.o || q.opts.map(unitAr) };
}
const view = e => { const q = getQ(e), a = false && ar(e, q); return a ? { ...q, ...a, ar: true } : q; };
const bd = s => esc(s).replace(/\$?\(?\d[\d,.]*\d\)?%?|\$?\d%?|\$\(\d[\d,]*\)/g, x => `<bdi dir="ltr">${x}</bdi>`);
const txt = (q, s) => q.ar ? bd(s) : esc(s);
const langBtn = () => '<button class="lg" hidden></button>';
const wireLang = () => app.querySelectorAll('.lg').forEach(b => b.onclick = () => { S.lang = false ? 'en' : 'ar'; save(); const y = scrollY; P[cur === 'session' && S.ses?.done ? 'result' : cur](); scrollTo(0, y); });
/* EVERY keeps retired questions readable (bookmarks, old attempts); ALL is what new sessions draw from */
const EVERY = LES.flatMap(l => BANK[l.id].map((q, i) => ({ id: l.id + '.' + i, l: l.id }))), ALL = EVERY.filter(q => !RET.has(q.id)), nOf = l => ALL.filter(q => q.l === l).length;
/* official learning outcome of a question */
const loI = Object.fromEntries(LOS.map((x, i) => [x[0], i])), LN = LANG === 'en' ? 1 : 2, loOf = e => e.f ? LOS[loI[FIN[e.f[0]][e.f[1]].lo]] : e.id ? LOS[LM[e.id.split('.')[0]][+e.id.split('.')[1]]] : null;
/* first n of a list, never two versions of one problem, and at most `cap` per outcome while others are left */
const pick = (Q, n, cap = 9) => { if (n < 1) return []; const F = new Set(), C = {}, out = [], rest = []; for (const q of Q) { const f = FAM[q.id], o = loOf(q)?.[0]; if (f && F.has(f)) continue; if (C[o] >= cap) { rest.push(q); continue; } if (f) F.add(f); C[o] = (C[o] || 0) + 1; out.push(q); if (out.length === n) return out; } for (const q of rest) { const f = FAM[q.id]; if (out.length === n) break; if (f && F.has(f)) continue; if (f) F.add(f); out.push(q); } return out; };
const finQ = ([k, i]) => { const f = FIN[k][i], n = LANG === 'en' ? 1 : 0; return { l: f.l, stem: f.en[0], opts: f.en.slice(1), why: f.why[n], no: f.no ? f.no[n] : [] }; };
const fname = k => `Final exam ${k + 1}`, qid = e => e.id || (e.f ? `${fname(e.f[0])}, number ${e.f[1] + 1}` : 'changing numbers');
const getQ = e => e.f ? finQ(e.f) : e.c ? { l: e.c.l, stem: e.c.en, opts: e.c.v.map(v => CF[e.c.f](v)), why: e.c.why, no: [], tb: e.c.rows } : e.g ? { l: e.g[0], stem: e.g[1], opts: e.g.slice(2, 6), why: e.g[6], no: e.g[7] || [] } : (q => ({ l: e.id.split('.')[0], stem: q[0], opts: q.slice(1, 5), why: q[5], no: q[6] || [] }))(BANK[e.id.split('.')[0]][+e.id.split('.')[1]]);
const ent = x => ({ ...x, o: shuf([0, 1, 2, 3]) });
const makeG = f => { for (let k = 0; k < 60; k++) { const g = f(); if (new Set(g.slice(2, 6)).size === 4) return ent({ g: [...g, GWHY[GEN.indexOf(f)]] }); } };
const gens = p => GEN.map(f => [f, f()[0]]).filter(x => x[1].startsWith(p));
const acc = p => { let r = 0, n = 0; for (const k in S.q) if (k.startsWith(p)) { r += S.q[k][0]; n += S.q[k][0] + S.q[k][1]; } return n ? { p: Math.round(r / n * 100), n } : null; };
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
let lvT = 0;
/* level: the share of questions whose latest answer is right, weighted like the exam. How sure it is depends on how much was answered */
const LVN = [[85, 'Ready for the exam'], [75, 'Advanced'], [60, 'Intermediate'], [40, 'Building'], [0, 'Beginner']], lvn = s => LVN.find(x => s >= x[0])[1];
function level() {
  const U = DOM.map(d => { let r = 0, n = 0; for (const k in S.q) if (k[0] === d.id && S.q[k][3] != null) { n++; r += S.q[k][3]; } return { d, r, n, p: n ? Math.round(r / n * 100) : null }; }), A = U.filter(u => u.n), n = sum(U.map(u => u.n)); if (!n) return null;
  const L = LES.map(l => Object.keys(S.q).filter(k => k.startsWith(l.id + '.')).length), c = n >= 200 && Math.min(...L) >= 6 ? 2 : n >= 60 && L.filter(x => x > 1).length >= 15 ? 1 : 0;
  return { s: Math.round(100 * sum(A.map(u => u.r / u.n * u.d.w)) / sum(A.map(u => u.d.w))), U, n, c };
}
/* achievement: how much of the course is finished, whatever the score */
function achieve() {
  const best = f => Math.max(0, ...S.ex.filter(f).map(e => e.r / e.n * 100)), ue = DOM.filter(d => best(e => e.u === d.id) >= 75).length, full = best(e => !e.u && e.n >= 80), cs = Object.values(S.cs).filter(x => x >= 4).length, dn = LES.filter(l => S.done[l.id]).length, ok = okn(ALL), je = Object.keys(S.je).length;
  const R = [['Lessons', dn, LES.length, 30, 'lessons'], ['Questions answered correctly', ok, ALL.length, 30, 'practice'], ['Unit exams at 75% or more', ue, DOM.length, 15, 'exam'], ['Cases with 4 of 5 or more', cs, CASES.length, 10, 'cases'], ['Entries solved', je, JE.length, 10, 'journal'], ['Full exam at 75% or more', full >= 75 ? 1 : 0, 1, 5, 'exam']];
  return { R, p: Math.floor(sum(R.map(x => x[1] / x[2] * x[3]))) };
}
function streak() { const d = today(); let n = 0; if (!S.days[dkey(d)]) d.setDate(d.getDate() - 1); while (S.days[dkey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function mark(e, ok) { clearTimeout(lvT); lvT = setTimeout(() => { const L = level(); if (L) { S.lv[dkey(new Date())] = L.s; save(); } }, 300); const t = dkey(new Date()); S.days[t] = (S.days[t] || 0) + 1; if (e.g || e.c || e.f) return; const r = S.q[e.id] || [0, 0, 0]; r[ok ? 0 : 1]++; r[2] = Date.now(); r[3] = ok ? 1 : 0;
  /* spaced review: a miss comes back after 1 day, then 3, then 7, then leaves the list. r[4] step, r[5] due time (0 = finished) */
  const day = n => { const d = today(); d.setDate(d.getDate() + n); return d.getTime(); };
  if (!ok) { r[4] = 0; r[5] = day(1); } else if (r[5] && r[5] <= Date.now()) { r[4]++; r[5] = r[4] === 1 ? day(3) : r[4] === 2 ? day(7) : 0; }
  S.q[e.id] = r; }
/* mistake log, newest last: [question id, option picked (1-3), seconds, time]. Final exam questions are F<exam>.<n> */
function slip(s, i, t) { const e = s.qs[i], k = s.ans[i] == null ? 0 : e.o[s.ans[i]]; if (!k || e.g || e.c) return; S.ml = [...(S.ml || []), [e.id || `F${e.f[0]}.${e.f[1]}`, k, Math.round(t || 0), Date.now()]].slice(-300); }
const slipE = id => id[0] === 'F' ? { f: id.slice(1).split('.').map(Number) } : { id };
/* c: numbers to work out, d: naming a term, i: an idea or a situation */
const kindOf = e => { if (DRILL[e.id]) return 'd'; const q = getQ(e); return (q.stem.match(/\d[\d,.]*/g) || []).length >= 2 && /\d/.test(q.opts[0]) ? 'c' : 'i'; };
const causeOf = m => { const k = kindOf(slipE(m[0])); return m[2] && m[2] < (k === 'c' ? 20 : 7) ? 'r' : k; };
const CAU = { r: ['Rushing', 'You answered faster than the question needs. Read its last line twice before you choose.'], c: ['A formula or a calculation step', 'Write the formula on paper first, then put in the numbers. Review the formula sheet.'], d: ['Mixing up two terms', 'Compare the two terms side by side. What fact makes you choose one and not the other?'], i: ['The idea is not clear yet', 'Go back to the lesson video first, then answer the questions on that outcome.'] };
/* the lesson that teaches an outcome is the one that holds most of its questions */
const loQ = LOS.map(() => []); ALL.forEach(q => { const i = LM[q.l][+q.id.split('.')[1]]; if (loQ[i]) loQ[i].push(q); });
const loL = loQ.map(Q => { const c = {}; Q.forEach(q => c[q.l] = (c[q.l] || 0) + 1); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; });
const loSt = i => { const Q = loQ[i], k = okn(Q), t = Math.min(3, Q.length); return { x: LOS[i], i, Q, k, t, a: Q.filter(q => S.q[q.id]).length, d: k >= t, off: LOS[i][0].split('.').length === 3 }; };
const loGo = (i, from) => start(shuf(pick(shuf(loQ[i]).sort((a, b) => (S.q[a.id]?.[3] ?? -1) - (S.q[b.id]?.[3] ?? -1) || (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0)), 5)).map(ent), 'practice', 0, { from });
const loRow = (r, les) => `<li class="${r.d ? 'y' : ''}"><span><bdi>${r.x[0]}</bdi> ${esc(r.x[LN])}</span><small>${r.d ? 'Done' : `<bdi>${r.k} / ${r.t}</bdi>`}</small>${les ? `<a class="btn" href="#l-${loL[r.i]}">Lesson</a>` : ''}<button data-lo="${r.i}" aria-label="Practice ${r.x[0]}">Practice</button></li>`;
const loWire = from => app.querySelectorAll('[data-lo]').forEach(b => b.onclick = () => loGo(+b.dataset.lo, from));
const due = () => ALL.filter(q => { const r = S.q[q.id]; return r && (r[5] == null ? r[3] === 0 : r[5] > 0 && r[5] <= Date.now()); });
const waiting = () => ALL.filter(q => S.q[q.id]?.[5] > Date.now()).length;
const correct = (s, i) => s.ans[i] != null && s.qs[i].o[s.ans[i]] === 0;
/* one exam and one practice can be open together: the one not on screen waits in S.park */
const isOpen = (s, k) => s && !s.done && (s.kind === 'practice') === (k === 'p') && (k !== 'p' || Object.keys(s.ans).length), opened = k => isOpen(S.ses, k) ? S.ses : isOpen(S.park, k) ? S.park : null, liveEx = () => opened('e');
function resume(k) { if (!isOpen(S.ses, k) && isOpen(S.park, k)) { const o = S.ses; S.ses = S.park; S.park = o && !o.done ? o : null; S.ses.at = Date.now(); save(); } location.hash === '#session' ? route() : location.hash = 'session'; }
function start(qs, kind, min, more) { S.park = opened(kind === 'practice' ? 'e' : 'p'); S.ses = { ...more, kind, qs, ans: {}, flag: {}, i: 0, end: min ? Date.now() + min * 6e4 : 0, min, done: false }; save(); location.hash === '#session' ? route() : location.hash = 'session'; }
const wk = () => ALL.filter(q => S.q[q.id] && S.q[q.id][3] === 0);
/* units: every lesson has a number (unit.lesson) and up to three question stages */
const uno = id => DOM.findIndex(d => d.id === id[0]) + 1, lno = id => `${uno(id)}.${LES.filter(l => l.id[0] === id[0]).findIndex(l => l.id === id) + 1}`;
const STG = [['b', 'Basics', 'Definitions and quick sorting, to fix the terms in your mind.'], ['p', 'Practice', 'Direct questions and short problems on the lesson.'], ['x', 'Exam style', 'Scenarios and company data, written the way the exam asks.']];
const stage = id => DRILL[id] ? 'b' : XS[id] ? 'x' : 'p', stq = (l, s) => ALL.filter(q => q.l === l && stage(q.id) === s), okn = Q => Q.filter(q => S.q[q.id]?.[3] === 1).length;
const table = (rows, A) => `<table class="tb ex-t ${A ? 'ar' : 'en'}">${rows.map(r => r.length < 3 ? `<tr><th colspan="2">${esc(r[A ? 1 : 0])}</th></tr>` : `<tr><td>${A ? bd(r[1]) : esc(r[0])}</td><td style="text-align:end;white-space:nowrap"><bdi dir="${A ? 'auto' : 'ltr'}">${CF[r[3] || 'm'](r[2], A)}</bdi></td></tr>`).join('')}</table>`;
/* questions with a data table, made from the case studies */
function exhibits(p, n) {
  const L = shuf(CASES.map((c, i) => i).filter(i => CASES[i].l.startsWith(p)).flatMap(i => [0, 1, 2, 3, 4].map(k => [i, k]))).slice(0, n);
  return L.map(([i, k]) => { const c = makeCase(i), q = c.q[k]; return ent({ c: { l: CASES[i].l, en: c.en + ' ' + q.en, ar: c.ar + ' ' + q.ar, rows: c.rows, v: q.v, f: q.f, why: q.why } }); });
}
function train(l, s) {
  const Q = shuf(stq(l, s)).sort((a, b) => (S.q[a.id]?.[3] ?? -1) - (S.q[b.id]?.[3] ?? -1) || (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0));
  const g = s === 'x' ? [...exhibits(l, 2), ...shuf(gens(l)).slice(0, 3).map(x => makeG(x[0])).filter(Boolean)] : []; start([...pick(Q, 12 - g.length).map(ent), ...g], 'practice', 0, { from: 'l-' + l });
}
function exam(n, d) {
  const out = []; for (const D of DOM.filter(x => !d || x.id === d)) {
    const k = d ? n : Math.round(n * D.w / 100), xh = exhibits(D.id, Math.round(k / 10)), g = [...xh, ...shuf(gens(D.id)).slice(0, Math.round(k / 5) - xh.length + (xh.length ? 1 : 0)).map(x => makeG(x[0])).filter(Boolean)];
    const old = (a, b) => (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0), pool = shuf(ALL.filter(q => q.l[0] === D.id && !BEY.has(q.id))).sort((a, b) => old(a, b) || (XS[b.id] || 0) - (XS[a.id] || 0)), dr = pool.filter(q => DRILL[q.id]).slice(0, Math.round(k / 10)), st = [...dr, ...pick(pool.filter(q => !DRILL[q.id]), k - g.length - dr.length, 2)]; out.push(...st.map(ent), ...g);
  } return shuf(out);
}
/* today's session: due reviews, then weak lessons, then unseen questions, with a few number problems */
const weak = () => LES.map(l => { const c = acc(l.id + '.'), d = S.diag?.r?.[l.id]; return [l.id, c && c.n >= 4 ? c.p : d != null ? d * 50 : null]; }).filter(x => x[1] != null && x[1] < 75).sort((a, b) => a[1] - b[1]).map(x => x[0]);
function daily() {
  const old = (a, b) => (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0), out = shuf(due()).slice(0, 5), has = q => out.some(o => o.id === q.id), W = weak().slice(0, 3), add = (p, n) => out.push(...pick(shuf(p.filter(q => !has(q) && !DRILL[q.id] && !out.some(o => FAM[o.id] && FAM[o.id] === FAM[q.id]))).sort(old), n));
  if (W.length) add(ALL.filter(q => W.includes(q.l)), 5); add(ALL.filter(q => !S.q[q.id]), 13 - out.length); add(ALL, 13 - out.length);
  const g = shuf(GEN.map(f => [f, f()[0]])).sort((a, b) => W.includes(b[1]) - W.includes(a[1])).slice(0, 15 - out.length).map(x => makeG(x[0])).filter(Boolean); return [...out.map(ent), ...g];
}
const diagnose = () => start(shuf(LES.flatMap(l => pick(shuf(ALL.filter(q => q.l === l.id && XS[q.id] && !BEY.has(q.id))), 2))).map(ent), 'diag', 50);
/* calculator */
const rep = (id, t) => SITE ? ` <a class="rp" target="_blank" rel="noopener" href="${esc(WA + encodeURIComponent(`Error report from FMAA Academy\nWhere: ${id}\n${t.slice(0, 500)}\nProblem: `))}">Report an error</a>` : '';
/* sprint: a day-by-day plan up to the exam day. Lessons first, then cases, entries and drills, mock exams near the end */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dayAt = (s, n) => { const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return d; }, gap = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const mkSp = e => { S.sp = { s: iso(new Date()), e, o: LES.filter(l => !S.done[l.id]).sort((a, b) => S.diag ? S.diag.r[a.id] - S.diag.r[b.id] : 0).map(l => l.id), d: {} }; save(); };
function sprint(sp) {
  const n = gap(sp.s, sp.e), O = sp.o.map(id => byId[id]), work = n - 1, ld = O.length ? Math.min(O.length, Math.max(1, Math.round(work * .6))) : 0, rd = work - ld, mk = Math.min(4, Math.max(1, Math.floor(rd / 2))), D = [];
  for (let i = 0; i < ld; i++) D.push(O.slice(Math.round(i * O.length / ld), Math.round((i + 1) * O.length / ld)).map(l => ({ t: `Lesson ${lno(l.id)}: ${l.t} and its question stages`, h: '#l-' + l.id, l: l.id })).concat((i + 1) % 3 === 0 ? [{ t: 'Review your due questions and 20 cards', h: '#cards' }] : []));
  let c = 0, d = 0, j = 0; for (let i = 0; i < rd; i++) {
    const left = rd - 1 - i;
    if (left % 2 === 0 && left / 2 < mk) D.push([{ t: 'Full exam: 80 questions in two hours', h: '#exam' }, { t: 'Read the explanation for every wrong answer', h: '#practice' }]);
    else { const L = [0, 1].map(() => c++ % CASES.length), dm = DOM[d++ % DOM.length]; D.push([...L.map(k => ({ t: 'Case: ' + CASES[k].t, h: '#c-' + k })), { t: `20 questions on ${dm.ar}`, h: '#practice' }, ...(j < JE.length ? [{ t: `10 entries from the journal trainer`, h: '#journal' }] : [])]); j += 10; }
  }
  D.push([{ t: 'Read only the formula sheet and your hard cards', h: '#sheet' }, { t: 'Get your valid original ID ready, know the way to the center, and sleep early', h: '' }]);
  return D;
}
const JAN = ['2027-01-18', '2027-01-27'];
let cse = null, calcOn = false, calcV = '';
function calc() {
  const b = $('#ca'); if (!b) return; b.hidden = !calcOn; if (!calcOn) return;
  b.innerHTML = `<output>${esc(calcV || '0')}</output><div>${['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+', '(', ')', '√', 'C'].map(k => `<button data-c="${k}">${k}</button>`).join('')}</div>`;
  b.querySelectorAll('button').forEach(x => x.onclick = () => {
    const k = x.dataset.c; if (k === 'C') calcV = ''; else if (k === '=' || k === '√') { const v = arith(calcV); calcV = v == null || (k === '√' && v < 0) ? 'Error' : String(+(k === '√' ? Math.sqrt(v) : v).toFixed(6)); } else calcV = (calcV === 'Error' ? '' : calcV) + k; calc();
  });
}
function arith(t) { /* small parser: + − × ÷ and brackets */
  const T = t.match(/\d+\.?\d*|\.\d+|[-+−×÷()]/g) || []; let i = 0;
  const f = () => { const x = T[i++]; if (x === '-' || x === '−') return -f(); if (x === '(') { const v = e(); if (T[i++] !== ')') throw 0; return v; } if (x == null || isNaN(x)) throw 0; return +x; }, m = () => { let v = f(); while (T[i] === '×' || T[i] === '÷') { const o = T[i++], w = f(); v = o === '×' ? v * w : v / w; } return v; }, e = () => { let v = m(); while ('+−-'.includes(T[i] || '?')) { const o = T[i++], w = m(); v = o === '+' ? v + w : v - w; } return v; };
  try { const v = e(); return i === T.length && Number.isFinite(v) ? v : null; } catch { return null; }
}
function ask(t, body, yes, fn) { const d = $('#dlg'); d.innerHTML = `<h2>${t}</h2><p>${body}</p><div class="row"><button class="pri" id="dy">${yes}</button><button id="dx">Back</button></div>`; d.showModal(); $('#dx').onclick = () => d.close(); $('#dy').onclick = () => { d.close(); fn(); }; }

/* ---------- parts ---------- */
const yl = v => v.map(([t, id]) => `<li><a href="https://www.youtube.com/${id.length > 11 ? 'playlist?list=' : 'watch?v='}${id}" target="_blank" rel="noopener" data-yt="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20v14H2zm8 3v8l6-4z" fill-rule="evenodd"/></svg><span><bdi>${t}</bdi></span></a></li>`).join('');
const lrow = l => `<a href="#l-${l.id}"><i class="pg ${S.done[l.id] ? 'y' : ''}">${S.done[l.id] ? '<svg viewBox="0 0 24 24"><path d="M9 20L2 13l3-3 4 4L19 4l3 3z"/></svg>' : PLAY}</i><span><b><bdi>${lno(l.id)}</bdi> ${l.t}</b><small><bdi>${l.e}</bdi></small></span></a>`;
const vgrid = v => SITE ? `<ul class="vg">${v.map(([t, id]) => `<li><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" data-yt="${id}"><span class="th"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy"><i>${PLAY}</i></span><bdi>${t}</bdi></a></li>`).join('')}</ul>` : `<ul class="yt">${yl(v)}</ul>`;
const nextL = () => LES.find(l => !S.done[l.id]) || LES[0];
const tutor = (id, ph) => SITE ? `<div class="ask"><h3>Ask on WhatsApp</h3><label class="mut" for="${id}">${ph}</label><textarea id="${id}" rows="2"></textarea><div class="row" style="margin-top:8px"><a class="btn" id="${id}b" target="_blank" rel="noopener">Send the question to LedgerFlow</a></div></div>` : `<div class="ask" ${sample ? '' : 'hidden'}><h3>Ask the tutor</h3><label class="mut" for="${id}">${ph}</label><textarea id="${id}" rows="2"></textarea><div class="row" style="margin-top:8px"><button id="${id}b">Ask</button><small class="mut">Claude answers, and it uses your own account’s allowance.</small></div><div class="ans" id="${id}a" hidden></div></div>`;
function wireTutor(id, ctx) {
  if (SITE) { const t = $('#' + id), b = $('#' + id + 'b'); if (!t) return; const f = () => b.href = WA + encodeURIComponent(`FMAA question: ${ctx().split('\n')[0]}\n\n${t.value.trim()}`); t.oninput = f; return f(); }
  const b = $('#' + id + 'b'); if (!b) return;
  b.onclick = async () => {
    const q = $('#' + id).value.trim(), a = $('#' + id + 'a'); if (!q || !sample) return; b.disabled = true; a.hidden = false; a.textContent = 'One moment...';
    try { const r = await sample(`You tutor a candidate for the IMA FMAA exam. Answer in simple English, plain text without markdown, under 150 words, with a small numeric example when useful. Context:\n${ctx()}\n\nQuestion: ${q}`, { onText: ({ text }) => a.textContent = text }); a.textContent = r.text; }
    catch (e) { a.textContent = e?.code === 'rate_limited' ? 'You have reached the limit for now. Try again later.' : 'The answer did not arrive. Try again.'; } b.disabled = false;
  };
}

const vrow = v => `<a href="#v-${v.id}"><i class="pg ${S.done[v.id] ? 'y' : ''}">${PLAY}</i><span><b>${v.t}</b><small>${byId[v.l].t}, about ${mins(v)} min</small></span></a>`;
/* ---------- student reports: made on the student's side, sent by them, pasted by the teacher ---------- */
async function copy(t, b) { const o = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'Copied'; } catch { b.textContent = 'Copying is not available here'; } setTimeout(() => b.textContent = o, 1800); }
function report(name) {
  const a = {}; DOM.forEach(d => { let r = 0, n = 0; for (const k in S.q) if (k[0] === d.id) { r += S.q[k][0]; n += S.q[k][0] + S.q[k][1]; } a[d.id] = [r, n]; });
  const wl = LES.map(l => [l.id, acc(l.id + '.')]).filter(x => x[1] && x[1].n > 2 && x[1].p < 75).sort((x, y) => x[1].p - y[1].p).slice(0, 3).map(x => x[0]);
  const R = { n: name.slice(0, 60), t: Date.now(), d: LES.filter(l => S.done[l.id]).length, a, x: S.ex.slice(-5).map(e => [e.t, e.r, e.n]), w: wl, e: S.date }, all = acc(''), x = S.ex[S.ex.length - 1];
  const code = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(R)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `FMAA report: ${R.n}\nLessons: ${R.d} of ${LES.length}\nAccuracy: ${all ? all.p + '%' : 'Not yet'}\nLast exam: ${x ? Math.round(x.r / x.n * 100) + '% of ' + x.n + ' questions' : 'Not yet'}\n\nFollow-up code (leave it as it is):\nFMAA1:${code}`;
}
const num = (x, m) => Number.isFinite(x) && x >= 0 ? Math.min(Math.round(x), m) : 0;
function readReports(text) {
  return [...text.matchAll(/FMAA1:\s*([\w-]+)/g)].map(m => { try {
    const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt()))), n = String(o.n || '').trim().slice(0, 60); if (!n || !o.t) return null;
    const a = {}; DOM.forEach(d => { const k = num(o.a?.[d.id]?.[1], 1e5); a[d.id] = [Math.min(num(o.a?.[d.id]?.[0], 1e5), k), k]; });
    return { n, t: num(o.t, Date.now()), d: num(o.d, LES.length), a, x: (Array.isArray(o.x) ? o.x : []).slice(-5).map(e => [num(e[0], Date.now()), num(e[1], 80), num(e[2], 80)]).filter(e => e[2]), w: (Array.isArray(o.w) ? o.w : []).filter(i => byId[i]).slice(0, 3), e: /^\d{4}-\d\d-\d\d$/.test(o.e) ? o.e : '' };
  } catch { return null; } });
}
const tot = r => { const n = sum(DOM.map(d => r.a[d.id][1])); return n ? Math.round(sum(DOM.map(d => r.a[d.id][0])) / n * 100) : null; };
const heat = v => v == null ? '<span class="ht z">Not yet</span>' : `<span class="ht ${v >= 75 ? 'g' : v >= 60 ? 'm' : 'l'}">${v}%</span>`;
const DEMO = () => { const t = Date.now(), k = 864e5; return { 'Sara (example)': [{ n: 'Sara (example)', t: t - k, d: 16, a: { a: [52, 60], b: [44, 55], c: [36, 44], d: [30, 41], e: [20, 22] }, x: [[t - 9 * k, 54, 80], [t - k, 65, 80]], w: ['d3'], e: '' }], 'Karim (example)': [{ n: 'Karim (example)', t: t - 11 * k, d: 5, a: { a: [22, 34], b: [9, 20], c: [0, 0], d: [0, 0], e: [6, 8] }, x: [[t - 11 * k, 10, 20]], w: ['b4', 'a5'], e: '' }] }; };
/* ---------- pages ---------- */
const P = {
  home() {
    const n = nextL(), dn = LES.filter(l => S.done[l.id]).length;
    const du = due().length;
    app.innerHTML = `${du ? `<div class="due"><div class="w"><b>Today’s review: ${du === 1 ? '1 question' : du + ' questions'}</b><button id="dr">Review them now</button></div></div>` : ''}<div class="hero"><div class="w"><div><h1>Study FMAA by video and walk in ready</h1><p>${LES.length} lesson videos and ${SOLVE.length} worked problem videos, ${ALL.length} questions with every choice explained, and a mock exam with the real timing.</p><div class="row">${dn || Object.keys(S.q).length || S.bg ? `<a class="btn pri" href="#l-${n.id}">${dn ? 'Continue: ' + n.t : 'Start the first lesson'}</a>` : '<a class="btn pri" href="#begin">Start here</a>'}<a class="btn" href="#exam">Try the exam</a></div></div><div><div id="pv"></div></div></div></div>
    <div class="w" style="padding-top:26px"><div class="start" style="margin-bottom:0"><button id="dy1"><b>Today’s session</b><small>15 questions chosen for you: reviews, your weakest lessons, and new ones.</small></button><button id="dg"><b>${S.diag ? 'Measure your level again' : 'Measure your level'}</b><small>38 questions, two from each lesson. Your plan is then ordered by weakness.</small></button><a href="#journal"><b>Journal trainer</b><small>${JE.length} transactions to record yourself. Done: ${Object.keys(S.je).length}.</small></a><a href="#cases"><b>Case studies</b><small>${CASES.length} cases with statements and tables, with new numbers every time.</small></a></div></div>
    ${true ? `<div class="w" style="padding-top:14px"><a class="jan" href="#sprint"><b>${S.sp ? 'Your daily exam plan' : 'Exam coming up?'}</b><span>${S.sp ? `Days left: ${Math.max(0, gap(iso(new Date()), S.sp.e))}. See today’s tasks.` : `Pick your exam date and get a day-by-day plan in a second.`}</span></a></div>` : ''}
    <div class="w" style="padding-top:14px"><a class="lvb" href="#level">${(L => L ? `<span><small>Your level</small><b>${lvn(L.s)}, <bdi>${L.s}%</bdi></b></span>` : '<span><small>Your level</small><b>Not measured yet</b></span>')(level())}<span><small>Progress</small><b><bdi>${achieve().p}%</bdi></b><span class="trk"><i style="width:${achieve().p}%"></i></span></span></a></div>
    <div class="w st4">${[['Days in a row', streak()], ['Answered today', S.days[dkey(new Date())] || 0], ['Seen from the bank', `${ALL.filter(q => S.q[q.id]).length} / ${ALL.length}`], ['Your accuracy', acc('') ? acc('').p + '%' : 'Not yet']].map(x => `<div><b><bdi>${x[1]}</bdi></b><small>${x[0]}</small></div>`).join('')}</div>
    <div class="w pad" style="padding-top:0"><h2>Exam weight of each unit, and where you stand</h2>${DOM.map(d => { const L = LES.filter(l => l.id[0] === d.id), a = acc(d.id); return `<a class="dm" href="#s-${d.id}"><span><b>${d.ar}</b><small class="en" style="text-align:left">${d.en}</small></span><span class="trk"><i style="width:${d.w * 4}%"></i></span><em><b>${d.w}%</b>${L.filter(l => S.done[l.id]).length} of ${L.length} lessons${a ? `<br>Accuracy ${a.p}%` : ''}</em></a>`; }).join('')}</div>
    <div class="facts"><div class="w pad"><h2>The exam in short</h2><dl><div><dt>Questions</dt><dd>80 MCQ</dd></div><div><dt>Time</dt><dd>2 hours</dd></div><div><dt>Pass mark</dt><dd>200 of 300</dd></div><div><dt>Exam fee</dt><dd>$299</dd></div><div><dt>Suggested study</dt><dd>50 hours</dd></div></dl><p>The English exam is open all year. The Arabic exam has set windows: 18 to 27 January 2027 and 10 to 19 May 2027. There is no degree or experience requirement. Figures from <a href="https://www.gleim.com/fmaa-review/about-fmaa-exam/">Gleim</a> and <a href="https://www.imaglobal.org/certifications/fmaa/how-to">IMA</a>, checked 24 December 2026. Check the IMA site before you pay.</p></div></div>
    <div class="w pad"><h2>Before you start: videos about the certificate</h2>${vgrid(GENV)}${SITE ? '<h3 class="sec">Or read</h3><ul class="gl"><li><a href="guide/what-is-fmaa.html">What is the FMAA? Requirements, fees, and dates</a></li><li><a href="guide/fmaa-vs-cma.html">FMAA or CMA: which to start with</a></li></ul>' : ''}</div>
    ${SITE ? '<div class="facts"><div class="w pad"><h2>Want someone to follow up with you?</h2><p>Tell us your exam date and what you need, and we will answer on WhatsApp with what is available.</p><a class="btn pri" href="#join">Register your interest</a></div></div>' : ''}`;
    player = new Player($('#pv'), byId.d5, 2);
    $('#dy1').onclick = () => start(daily(), 'practice'); $('#dg').onclick = () => liveEx() ? ask('You have an open test', 'If you start the level test, the open test will be erased.', 'Start', diagnose) : diagnose();
    if (du) $('#dr').onclick = () => start(shuf(due()).slice(0, 20).map(ent), 'practice');
  },
  lessons() {
    app.innerHTML = `<div class="w pad"><h1>Units</h1><p style="max-width:64ch">The syllabus has 5 units, split like the exam. Each unit has numbered lessons, each lesson has an explanation and staged questions, and the unit ends with its own exam.</p><div class="un">${DOM.map(d => {
      const L = LES.filter(l => l.id[0] === d.id), Q = ALL.filter(q => q.l[0] === d.id), k = okn(Q), b = S.ex.filter(e => e.u === d.id).map(e => Math.round(e.r / e.n * 100));
      return `<a href="#s-${d.id}"><span class="no">${uno(d.id)}</span><span><b>${d.ar}</b><small><bdi>${d.en}</bdi></small><small>${d.w}% of the exam, ${L.length === 2 ? '2 lessons' : L.length + ' lessons'}, ${Q.length} questions</small></span><span><span class="trk"><i style="width:${k / Q.length * 100}%"></i></span><small style="margin-top:6px">Lessons done: ${L.filter(l => S.done[l.id]).length} of ${L.length}${b.length ? `, best exam ${Math.max(...b)}%` : ''}</small></span></a>`; }).join('')}</div></div>`;
  },
  unit(id) {
    const d = dom(id), n = uno(id), L = LES.filter(l => l.id[0] === id), Q = ALL.filter(q => q.l[0] === id), ex = S.ex.filter(e => e.u === id), best = ex.length ? Math.max(...ex.map(e => Math.round(e.r / e.n * 100))) : null, C = CASES.map((c, i) => [c, i]).filter(x => x[0].l[0] === id), V = SOLVE.filter(v => v.l[0] === id);
    app.innerHTML = `<div class="w pad"><a href="#lessons">All units</a><h1>Unit ${n}: ${d.ar}</h1><p class="mut"><bdi>${d.en}</bdi></p><p>${d.w}% of the exam, or about ${Math.round(80 * d.w / 100)} questions out of 80. You have answered ${okn(Q)} of ${Q.length} questions in this unit correctly.</p><span class="trk" style="height:10px;max-width:420px"><i style="width:${okn(Q) / Q.length * 100}%"></i></span>
    <h2 class="sec">1. Lessons</h2><ol class="lsn">${L.map(l => `<li><a href="#l-${l.id}"><span class="no"><bdi>${lno(l.id)}</bdi></span><span><b>${l.t}</b><small><bdi>${l.e}</bdi></small></span><span class="stp"><i class="${S.done[l.id] ? 'y' : ''}">Explanation${S.done[l.id] ? ' done' : ''}</i>${STG.map(s => { const q = stq(l.id, s[0]), k = okn(q); return q.length ? `<i class="${k === q.length ? 'y' : ''}">${s[1]} <bdi>${k}/${q.length}</bdi></i>` : ''; }).join('')}</span></a></li>`).join('')}</ol>
    ${C.length || V.length || id === 'a' ? `<h2 class="sec">2. Apply the whole unit</h2><div class="ls">${C.map(([c, i]) => `<a href="#c-${i}"><span><b>Case: ${c.t}</b><small>5 questions${S.cs[i] != null ? `, best score ${S.cs[i]} of 5` : ''}</small></span></a>`).join('')}${id === 'a' ? `<a href="#journal"><span><b>Journal trainer</b><small>Done: ${Object.keys(S.je).length} of ${JE.length}</small></span></a>` : ''}${V.map(vrow).join('')}</div>` : ''}
    <h2 class="sec">${C.length || V.length || id === 'a' ? 3 : 2}. Unit exam</h2><p>20 exam-style questions in 30 minutes, with explanations after you submit. ${best != null ? `Your best score is <b>${best}%</b> of ${ex.length === 1 ? '1 attempt' : ex.length + ' attempts'}.` : ''} At 75% or more, move on to the next unit.</p><button class="pri" id="ue">Start the exam for unit ${n}</button>
    <div class="row" style="justify-content:space-between;margin-top:36px">${DOM[n - 2] ? `<a class="btn" href="#s-${DOM[n - 2].id}">Unit ${n - 1}</a>` : '<span></span>'}${DOM[n] ? `<a class="btn" href="#s-${DOM[n].id}">Unit ${n + 1}: ${DOM[n].ar}</a>` : '<a class="btn" href="#exam">Full exam</a>'}</div></div>`;
    $('#ue').onclick = () => { const f = () => start(exam(20, id), 'exam', 30, { u: id, from: 's-' + id }); liveEx() ? ask('You have an open test', 'If you start the unit exam, the open test will be erased.', 'Start', f) : f(); };
  },
  lesson(id) {
    const l = byId[id], i = LES.indexOf(l), d = dom(id), sv = SOLVE.filter(v => v.l === id), cs = CASES.map((c, k) => [c, k]).filter(x => x[0].l === id), ST = STG.filter(s => stq(id, s[0]).length), a = acc(id + '.'), nx = ST.findIndex(s => okn(stq(id, s[0])) < stq(id, s[0]).length);
    app.innerHTML = `<div class="w pad"><a href="#s-${d.id}">Unit ${uno(id)}: ${d.ar}</a><h1><bdi>${lno(id)}</bdi> ${l.t}</h1><p class="mut"><bdi>${l.e}</bdi></p>
    <ul class="sn"><li><a href="#" data-to="s1">1. Watch</a></li><li><a href="#" data-to="s2">2. Understand</a></li><li><a href="#" data-to="s3">3. Solve in ${ST.length === 3 ? '3 stages' : '2 stages'}</a></li></ul>
    <div class="les"><div><h2 class="h2n" id="s1">1. Watch the lesson</h2><div id="pv"></div><h2 class="sec h2n" id="s2">2. Understand and review</h2><h3>Key points</h3><ul>${l.k.map(x => `<li>${mth(x)}</li>`).join('')}</ul><h3>Worked example</h3><p>${mth(l.x)}</p><div class="trap"><h3>Exam trap</h3><p>${mth(l.p)}</p></div></div>
    <aside><h3 style="margin-top:0">Formulas</h3><div class="fx">${l.f.map(f => `<div><small>${f[0]}</small>${f[1]}</div>`).join('')}</div>${sv.length ? `<h3>Worked problem on video</h3><div class="ls" style="grid-template-columns:minmax(0,1fr)">${sv.map(vrow).join('')}</div>` : ''}<h3>${SITE ? 'YouTube lectures (in Arabic), playing here' : 'More on YouTube (in Arabic)'}</h3><ul class="yt">${yl(l.y)}</ul>${tutor('tl', 'Something unclear in this lesson? Write it.')}</aside></div>
    <h2 class="sec h2n" id="s3">3. Solve the questions in order</h2><p class="mut">Each stage starts with what you have not solved and what you got wrong.${a ? ` Your accuracy in this lesson is ${a.p}%.` : ''}</p><div class="qs">${ST.map((s, k) => { const Q = stq(id, s[0]), n = okn(Q); return `<div><h3>Stage ${k + 1}: ${s[1]}</h3><p>${s[2]}</p><span class="trk"><i style="width:${n / Q.length * 100}%"></i></span><small class="mut">${n} correct of ${Q.length}${s[0] === 'x' && (gens(id).length || cs.length) ? ', plus problems with changing numbers' : ''}</small><button data-st="${s[0]}" class="${k === nx ? 'pri' : ''}">${n === Q.length ? 'Review it again' : n ? 'Continue the stage' : 'Start the stage'}</button></div>`; }).join('')}</div>
    ${(L => L.length ? `<details class="lod"><summary><b>IMA outcomes in this lesson</b> <small><bdi>${L.filter(r => r.d).length} / ${L.length}</bdi></small></summary><ul>${L.map(r => loRow(r)).join('')}</ul></details>` : '')(LOS.map((x, i) => i).filter(i => loL[i] === id).map(loSt).filter(r => r.off))}
    ${cs.length ? `<p style="margin-top:18px">Cases on this lesson: ${cs.map(([c, k]) => `<a href="#c-${k}">${c.t}</a>`).join(', ')}</p>` : ''}
    <div class="row" style="justify-content:space-between;margin-top:30px">${i ? `<a class="btn" href="#l-${LES[i - 1].id}">Previous: <bdi>${lno(LES[i - 1].id)}</bdi></a>` : '<span></span>'}<button id="dn">${S.done[id] ? 'Lesson finished' : 'Mark as finished'}</button>${LES[i + 1] && LES[i + 1].id[0] === id[0] ? `<a class="btn" href="#l-${LES[i + 1].id}">Next: <bdi>${lno(LES[i + 1].id)}</bdi> ${LES[i + 1].t}</a>` : `<a class="btn" href="#s-${d.id}">Exam for unit ${uno(id)}</a>`}</div></div>`;
    player = new Player($('#pv'), l);
    app.querySelectorAll('[data-to]').forEach(b => b.onclick = e => { e.preventDefault(); $('#' + b.dataset.to).scrollIntoView({ block: 'start' }); });
    app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => train(id, b.dataset.st)); loWire('l-' + id);
    $('#dn').onclick = e => { if (S.done[id]) delete S.done[id]; else S.done[id] = Date.now(); save(); e.target.textContent = S.done[id] ? 'Lesson finished' : 'Mark as finished'; };
    wireTutor('tl', () => l.e + '\n' + l.v.map(s => s[0]).join('\n') + '\n' + l.f.map(f => f.join(': ')).join('\n'));
  },
  solve(id) {
    const v = SOLVE.find(x => x.id === id), i = SOLVE.indexOf(v), n = SOLVE[i + 1];
    app.innerHTML = `<div class="w pad"><a href="#videos">Video library</a><h1>${v.t}</h1><div class="les"><div id="pv"></div><div><h3 style="margin-top:0">The problem</h3><p>${mth(v.q)}</p><div class="fld" style="grid-template-columns:minmax(0,1fr) auto;align-items:end"><label for="sv">Your answer (number only)<input id="sv" inputmode="decimal" dir="ltr" autocomplete="off"></label><button id="sb">Check</button></div><p id="sr" role="status" style="margin-top:12px"></p><h3>After the video</h3><div class="ls" style="grid-template-columns:minmax(0,1fr)">${lrow(byId[v.l])}${n ? vrow(n) : ''}</div></div></div></div>`;
    player = new Player($('#pv'), v);
    const ck = () => { const x = parseFloat($('#sv').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')); $('#sr').textContent = isNaN(x) ? 'Write a number first.' : Math.abs(x - v.a) < Math.max(.5, v.a * .001) ? 'Correct. Play the video and compare your method.' : 'Not quite. Play the video and find the step that differs.'; };
    $('#sb').onclick = ck; $('#sv').onkeydown = e => { if (e.key === 'Enter') ck(); };
  },
  videos() {
    app.innerHTML = `<div class="w pad"><h1>Video library</h1><p class="mut">${SITE ? 'All videos play inside the site. The YouTube lectures are in Arabic.' : 'The site’s own videos play on the page. YouTube videos open in a new tab.'}</p><section class="sec"><h2>Problems solved step by step<small>Try it first, then play the video.</small></h2><div class="ls">${SOLVE.map(vrow).join('')}</div></section>${DOM.map(d => `<section class="sec"><h2>${d.ar}</h2><div class="ls">${LES.filter(l => l.id[0] === d.id).map(l => lrow(l).replace('</small>', `</small><small>${l.v.length} scenes, about ${mins(l)} min</small>`)).join('')}</div><h3 style="margin-top:22px">Lectures from YouTube (in Arabic)</h3>${vgrid([...new Map(LES.filter(l => l.id[0] === d.id).flatMap(l => l.y).map(v => [v[1], v])).values()])}</section>`).join('')}</div>`;
  },
  students(demo, open) {
    const D = demo ? DEMO() : S.stu, last = n => D[n][D[n].length - 1], names = Object.keys(D).sort((x, y) => (tot(last(x)) ?? 101) - (tot(last(y)) ?? 101)), day = t => new Date(t).toLocaleDateString(DL, { day: 'numeric', month: 'long' });
    const ac = names.map(n => tot(last(n))).filter(x => x != null), late = names.filter(n => Date.now() - last(n).t > 7 * 864e5), full = r => { const x = r.x[r.x.length - 1]; return x ? Math.round(x[1] / x[2] * 100) : null; }, o = open && D[open] && last(open);
    const gap = o && DOM.map(d => [d, o.a[d.id][1] ? o.a[d.id][0] / o.a[d.id][1] : null]).filter(x => x[1] != null).sort((x, y) => x[1] - y[1])[0], xs = o ? [...new Map(D[open].flatMap(r => r.x).map(x => [x[0], x])).values()].sort((x, y) => x[0] - y[0]) : [];
    const note = o ? `Hello ${o.n}, I reviewed your FMAA report.\nFinished: ${o.d} of ${LES.length} lessons${tot(o) != null ? `, with accuracy of ${tot(o)}%` : ''}.\n${gap && gap[1] < .75 ? `This week, focus on: ${gap[0].ar}.` : 'You are doing well. Keep the same routine.'}${o.w.length ? `\nReview these lessons: ${o.w.map(i => byId[i].t).join(', ')}.` : ''}\nThen take a ${o.d < 12 ? 'short' : 'full'} exam and send me a new report.` : '';
    app.innerHTML = `<div class="w pad"><h1>Student follow-up</h1><p class="mut">The student opens the My plan page and sends the report on WhatsApp. Paste the message here. You can paste several at once.</p>
    <div class="ask" style="max-width:760px"><label for="ps">Student messages</label><textarea id="ps" rows="3"></textarea><div class="row" style="margin-top:8px"><button class="pri" id="ad">Add the reports</button>${names.length ? '<button id="xl">Copy the table for Excel</button>' : ''}${demo ? '<button id="dm0">Close the example</button>' : names.length ? '' : '<button id="dm">See an example</button>'}</div><p id="pr" role="status" style="margin-top:10px"></p></div>
    ${names.length ? `${demo ? '<p><b>Example data, not real students.</b></p>' : ''}<div class="res">${[['Students', names.length], ['Average accuracy', ac.length ? Math.round(sum(ac) / ac.length) + '%' : 'Not yet'], ['Last exam at 75% or more', names.filter(n => full(last(n)) >= 75).length], ['No update for a week', late.length]].map(x => `<div><small>${x[0]}</small><b><bdi>${x[1]}</bdi></b></div>`).join('')}</div>
    <div class="scroll sec"><table class="tb stt"><tr><th class="name">Student</th><th>Lessons</th><th>Accuracy</th>${DOM.map(d => `<th title="${d.ar}">${d.id.toUpperCase()}</th>`).join('')}<th>Last exam</th><th>Last report</th></tr>${names.map((n, i) => { const r = last(n); return `<tr><td class="name"><button data-n="${i}" aria-pressed="${n === open}">${esc(n)}</button></td><td><bdi>${r.d} / ${LES.length}</bdi></td><td>${heat(tot(r))}</td>${DOM.map(d => `<td>${heat(r.a[d.id][1] ? Math.round(r.a[d.id][0] / r.a[d.id][1] * 100) : null)}</td>`).join('')}<td>${heat(full(r))}</td><td>${day(r.t)}${Date.now() - r.t > 7 * 864e5 ? ' <b style="color:var(--no)">Late</b>' : ''}</td></tr>`; }).join('')}</table></div><p class="mut" style="margin-top:10px">${DOM.map(d => `<bdi>${d.id.toUpperCase()}</bdi>: ${d.ar}`).join(', ')}. The weakest are on top. Press a name for details.</p>` : '<p>No reports yet.</p>'}
    ${o ? `<section class="sec" id="det"><h2>${esc(open)}</h2><div class="les" style="margin-top:12px"><div>${DOM.map(d => { const [r, n] = o.a[d.id]; return `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span>${d.ar}</span><b>${n ? `${r} of ${n}` : 'Not yet'}</b></div><span class="trk"><i style="width:${n ? r / n * 100 : 0}%"></i></span></div>`; }).join('')}${xs.length ? `<h3>Exams</h3><table class="tb">${xs.map(x => `<tr><td>${day(x[0])}</td><td>${x[2]} questions</td><td>${heat(Math.round(x[1] / x[2] * 100))}</td></tr>`).join('')}</table>` : ''}</div><div><h3 style="margin-top:0">Message ready for the student</h3><p class="msg">${esc(note)}</p><div class="row"><button id="cn">Copy the message</button>${demo ? '' : '<button id="rm">Remove the student</button>'}</div>${o.e ? `<p style="margin-top:14px">Exam date: ${day(o.e + 'T00:00')}</p>` : ''}</div></div></section>` : ''}</div>`;
    $('#ad').onclick = () => { const L = readReports($('#ps').value), ok = L.filter(Boolean); if (!ok.length) return $('#pr').textContent = 'No valid follow-up code found. The message must be complete, with the line that starts with FMAA1.'; ok.forEach(r => { const A = S.stu[r.n] || []; if (!A.some(x => x.t === r.t)) A.push(r); S.stu[r.n] = A.sort((x, y) => x.t - y.t).slice(-20); if (S.sd[r.n] >= r.t) delete S.sd[r.n]; }); save(); P.students(); $('#pr').textContent = `Added ${ok.length}${L.length > ok.length ? `, and ${L.length - ok.length} had an incomplete code` : ''}.`; };
    if ($('#dm')) $('#dm').onclick = () => P.students(true); if ($('#dm0')) $('#dm0').onclick = () => P.students();
    if ($('#xl')) $('#xl').onclick = e => copy([['Student', 'Lessons', 'Accuracy %', ...DOM.map(d => d.ar + ' %'), 'Last exam %', 'Last report'], ...names.map(n => { const r = last(n), t = new Date(r.t); return [/^[=+\-@]/.test(n) ? "'" + n : n, r.d, tot(r) ?? '', ...DOM.map(d => r.a[d.id][1] ? Math.round(r.a[d.id][0] / r.a[d.id][1] * 100) : ''), full(r) ?? '', `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, 0)}-${String(t.getDate()).padStart(2, 0)}`]; })].map(r => r.map(c => String(c).replace(/[\t\n]/g, ' ')).join('\t')).join('\n'), e.target);
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { P.students(demo, names[+b.dataset.n]); $('#det').scrollIntoView(); });
    if ($('#cn')) $('#cn').onclick = e => copy(note, e.target);
    if ($('#rm')) $('#rm').onclick = () => ask('Remove this student?', 'All their reports will be erased from the board and cannot be restored.', 'Erase', () => { delete S.stu[open]; S.sd[open] = Date.now(); save(); P.students(); });
  },
  journal(i = Math.max(0, JE.findIndex((_, k) => !S.je[k]))) {
    const j = JE[i], isAr = false, nm = k => ACC[k].split('|')[isAr ? 1 : 0], need = Object.keys(j[2]).length + Object.keys(j[3]).length, opts = [...new Set([...Object.keys(j[2]), ...Object.keys(j[3]), ...j[4]])].sort((a, b) => nm(a).localeCompare(nm(b)));
    app.innerHTML = `<div class="w pad"><div class="je"><h1>Journal trainer</h1><p class="mut">Choose the account and write the amount under debit or credit. Done: ${Object.keys(S.je).length} of ${JE.length}.</p><div class="bar"><b>Transaction ${i + 1} of ${JE.length}</b>${S.je[i] ? '<span class="mut">Solved</span>' : ''}<span style="flex:1"></span>${langBtn()}</div><p class="stem ${isAr ? 'ar' : 'en'}">${isAr ? bd(j[1]) : esc(j[0])}</p>
    <div class="jr jh"><span>Account</span><span>Debit</span><span>Credit</span></div>${Array.from({ length: need }, (_, k) => `<div class="jr" data-r="${k}"><select aria-label="Account, line ${k + 1}" id="ja${k}"><option value="">Choose an account</option>${opts.map(o => `<option value="${o}">${nm(o)}</option>`).join('')}</select><input placeholder="Debit" id="jd${k}" inputmode="decimal" dir="ltr" autocomplete="off" aria-label="Debit, line ${k + 1}"><input placeholder="Credit" id="jc${k}" inputmode="decimal" dir="ltr" autocomplete="off" aria-label="Credit, line ${k + 1}"></div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="pri" id="jk">Check the entry</button><button id="js">Show the solution</button><span style="flex:1"></span><button id="jp" ${i ? '' : 'disabled'}>Previous</button><button id="jn">${i < JE.length - 1 ? 'Next' : 'Start over'}</button></div><div id="jm" role="status"></div></div></div>`;
    const val = x => { const t = x.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, ''); return t ? +t : 0; }, rows = [...app.querySelectorAll('[data-r]')], sol = `<table class="tb" style="margin-top:8px">${Object.entries(j[2]).map(([k, v]) => `<tr><td>${nm(k)}</td><td><bdi>${fmt(v)}</bdi></td><td></td></tr>`).join('')}${Object.entries(j[3]).map(([k, v]) => `<tr><td style="padding-inline-start:32px">${nm(k)}</td><td></td><td><bdi>${fmt(v)}</bdi></td></tr>`).join('')}</table>`;
    const show = (ok, m) => $('#jm').innerHTML = `<div class="why"><b class="${ok ? 'o' : 'n'}">${m}</b>${ok || ok === null ? ` ${mth(j[5])}${rep('Entry ' + (i + 1), j[0])}${sol}` : ''}</div>`;
    $('#jk').onclick = () => {
      let dr = 0, cr = 0, good = 0; const used = new Set(); rows.forEach((r, k) => { const a = $('#ja' + k).value, d = val($('#jd' + k)), c = val($('#jc' + k)); dr += d; cr += c; const ok = a && !used.has(a) && (j[2][a] ? d === j[2][a] && !c : j[3][a] ? c === j[3][a] && !d : false); if (a) used.add(a); r.className = 'jr ' + (ok ? 'g' : 'b'); good += ok; });
      if (good === need) { S.je[i] = 1; const t = dkey(new Date()); S.days[t] = (S.days[t] || 0) + 1; save(); show(true, 'Correct.'); } else show(false, dr !== cr ? `The entry does not balance: debit ${fmt(dr)} and credit ${fmt(cr)}. Fix the red lines.` : `${good} of ${need} lines are correct. Check the account and side on the red lines.`);
    };
    $('#js').onclick = () => show(null, 'Solution.'); $('#jp').onclick = () => { P.journal(i - 1); scrollTo(0, 0); }; $('#jn').onclick = () => { P.journal((i + 1) % JE.length); scrollTo(0, 0); }; app.querySelector('.lg').onclick = () => { S.lang = isAr ? 'en' : 'ar'; save(); P.journal(i); };
  },
  sprint(edit) {
    const now = iso(new Date()), sp = S.sp, make = e => { mkSp(e); P.sprint(); };
    if (!sp || edit) {
      const def = sp && sp.e > now ? sp.e : iso(dayAt(now, 60));
      app.innerHTML = `<div class="w pad"><h1>Day-by-day plan</h1><p style="max-width:62ch">Pick your exam day. Lessons come first, then cases and entries, with full exams at the end. Finished lessons are left out.</p><p style="max-width:62ch">The English exam is open all year, subject to seats. The next Arabic windows are 18 to 27 January 2027 and 10 to 19 May 2027. You must book a seat at a Prometric center first, so check that a seat is free and registration is open.</p>
      <div class="fld" style="max-width:320px"><label for="se">Exam day<input type="date" id="se" value="${def}" min="${iso(dayAt(now, 7))}" max="${iso(dayAt(now, 120))}"></label></div><p id="sm" role="status"></p><div class="row"><button class="pri" id="sg">Make the plan</button>${sp ? '<button id="sc">Back to my plan</button>' : '<button id="s0">Measure your level first</button>'}</div></div>`;
      $('#sg').onclick = () => { const v = $('#se').value, g = v ? gap(now, v) : 0; if (g < 7) $('#sm').textContent = 'You need at least 7 days. If your exam is sooner, take a full exam every day and review your mistakes.'; else if (g > 120) $('#sm').textContent = 'That date is far away. The weekly plan on the My plan page suits you better.'; else make(v); };
      if ($('#sc')) $('#sc').onclick = () => P.sprint(); if ($('#s0')) $('#s0').onclick = () => liveEx() ? resume('e') : diagnose(); return;
    }
    const D = sprint(sp), n = D.length, t = gap(sp.s, now), ok = (i, k, x) => sp.d[i + '.' + k] || (x.l && S.done[x.l]), all = D.flatMap((d, i) => d.map((x, k) => [i, ok(i, k, x)])), late = all.filter(x => x[0] < t && !x[1]).length, dn = all.filter(x => x[1]).length, left = gap(now, sp.e), hr = Math.round(50 / gap(sp.s, sp.e) * 10) / 10;
    app.innerHTML = `<div class="w pad"><h1>Day-by-day plan</h1><p><b>${left > 0 ? `${left} days to the exam.` : left === 0 ? 'The exam is today. Good luck.' : 'The exam day has passed.'}</b> Tasks done: ${dn} of ${all.length}.${left > 0 ? ` The suggested 50 hours means about ${hr} hours a day.` : ''}</p><span class="trk" style="max-width:420px"><i style="width:${dn / all.length * 100}%"></i></span>
    <div class="row" style="margin:18px 0 26px">${late && left > 7 ? `<button class="pri" id="rd">You have ${late} late tasks. Spread them again</button>` : ''}<button id="sx">Change the day</button></div>
    <ol class="dl">${D.map((d, i) => { const dt = dayAt(sp.s, i), done = d.every((x, k) => ok(i, k, x)); return `<li class="${i === t ? 'now' : done ? 'dn' : i < t ? 'lt' : ''}" ${i === t ? 'id="td"' : ''}><div><b>${dt.toLocaleDateString(DL, { weekday: 'long' })}</b><small>${dt.toLocaleDateString(DL, { day: 'numeric', month: 'long' })}${i === t ? ', today' : ''}</small></div><div>${d.map((x, k) => `<label class="ck"><input type="checkbox" data-c="${i}.${k}" ${ok(i, k, x) ? 'checked' : ''} ${x.l && S.done[x.l] ? 'disabled' : ''}><span>${x.h ? `<a href="${x.h}">${x.t}</a>` : x.t}</span></label>`).join('')}</div></li>`; }).join('')}<li class="ex"><div><b>${dayAt(sp.e, 0).toLocaleDateString(DL, { weekday: 'long' })}</b><small>${dayAt(sp.e, 0).toLocaleDateString(DL, { day: 'numeric', month: 'long' })}</small></div><div><b>Exam day.</b> Arrive at least half an hour early.</div></li></ol></div>`;
    app.querySelectorAll('[data-c]').forEach(b => b.onchange = () => { b.checked ? sp.d[b.dataset.c] = 1 : delete sp.d[b.dataset.c]; save(); const y = scrollY; P.sprint(); scrollTo(0, y); $(`[data-c="${b.dataset.c}"]`)?.focus({ preventScroll: true }); });
    $('#sx').onclick = () => { P.sprint(1); scrollTo(0, 0); }; if ($('#rd')) $('#rd').onclick = () => make(sp.e);
  },
  /* one page for a new learner: three answers in, the next step out */
  begin(edit) {
    const b = S.bg, now = iso(new Date()), opt = (id, l, o, v) => `<label for="${id}">${l}<select id="${id}">${o.map(x => `<option value="${x[0]}" ${String(v) === String(x[0]) ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>`;
    if (!b || edit) {
      app.innerHTML = `<div class="w pad"><h1>Start here</h1><p style="max-width:60ch">Three questions, and you will know where to begin and whether you have enough time.</p><form id="bf" class="jf"><label for="bd">Exam date (leave it empty if you have not decided)<input type="date" id="bd" min="${now}" value="${esc(b?.e || S.sp?.e || S.date || '')}"></label>${opt('bh', 'How long can you study each day?', [[.5, 'Half an hour'], [1, '1 hour'], [1.5, 'An hour and a half'], [2, '2 hours'], [3, '3 hours or more']], b?.h ?? 1)}${opt('bk', 'Your accounting background', [[0, 'Beginner, still learning debits and credits'], [1, 'I have studied accounting before'], [2, 'I work in accounting']], b?.k ?? 0)}<button class="pri">Show me where to begin</button></form></div>`;
      $('#bf').onsubmit = e => { e.preventDefault(); S.bg = { e: $('#bd').value, h: +$('#bh').value, k: +$('#bk').value }; save(); P.begin(); scrollTo(0, 0); }; return;
    }
    const dn = LES.filter(l => S.done[l.id]).length, need = Math.max(8, Math.round(50 * (1 - dn / LES.length * .8))), g = b.e ? gap(now, b.e) : null, has = g != null ? Math.round(g * b.h) : null, past = g != null && g <= 0, ok = has >= need, n = nextL(), nq = Object.keys(S.q).length, planned = S.sp && S.sp.e === b.e, fin = S.ex.some(x => x.f != null);
    const wk8 = iso(dayAt(now, Math.ceil(need / b.h) + 3)), dl = d => dayAt(d, 0).toLocaleDateString(DL, { day: 'numeric', month: 'long', year: 'numeric' });
    const ar = LANG !== 'en', nm = (n, o, t, f) => n === 1 ? o : n === 2 ? t : `${n} ${n >= 3 && n <= 10 ? f : o}`, D = n => ar ? nm(n, 'day', 'days', 'days') : `${n} day${n === 1 ? '' : 's'}`, H = n => ar ? nm(n, '1 hour', '2 hours', 'hours') : `${n} hour${n === 1 ? '' : 's'}`, more = Math.ceil(need / g * 2) / 2;
    const T = past ? 'That date has passed. Change your answers and pick a future date.' : g == null ? `At your pace you need about ${D(Math.ceil(need / b.h))}. If you start today, the earliest comfortable exam date is around ${dl(wk8)}.` : `Time until the exam: ${D(g)}, which is about ${H(has)} of study at your pace. You need about ${H(need)}. ${ok ? 'You have enough time.' : need / g <= 4 ? `To make it, study about ${H(more)} a day, or move the exam.` : 'It is better to move the exam if you can.'}`;
    const st = [
      b.k === 0 ? ['Watch your first lesson', 'The first lesson explains the terms from zero. The placement test is more useful once you finish unit 1.', dn > 0, '#l-' + (dn ? n.id : 'a1'), 'Open the lesson'] : ['Measure your level', '38 questions in 50 minutes at most. Your lessons are then ordered from weakest to strongest, so you do not spend time on what you know.', !!S.diag, 'dg', 'Start the test'],
      g != null && !past && g >= 7 && g <= 120 ? ['Make your day-by-day plan', 'Lessons and exams are spread over the days until your exam.', !!planned, planned ? '#sprint' : 'sp', planned ? 'Open the plan' : 'Make the plan'] : g != null && !past && g < 7 ? ['Take a full exam every day', 'Time is short for new lessons. Take an exam, then review what you missed on the My mistakes page.', S.ex.some(x => !x.u), '#exam', 'Open the exams'] : ['Make a weekly plan', 'Lessons are spread over the weeks to fit your hours.', !!S.date, S.date ? '#plan' : 'wk', S.date ? 'Open the plan' : 'Make the plan'],
      ['Study in this order every day', 'The lesson video, then its questions, then the daily session: 15 review questions.', dn > 2, '#l-' + n.id, `Next lesson: ${n.t}`],
      ['Review your mistakes every week', 'My mistakes tells you why you miss questions, and Road to 100 shows how much of the syllabus you have covered.', nq >= 100, '#errors', 'Open My mistakes'],
      ['A final exam before you pay', '80 questions in two hours. Scoring 75% or more on the first try is a good sign that you can book. It is not a guarantee.', fin, '#exam', 'Open the exams']];
    const cu = st.findIndex(x => !x[2]);
    app.innerHTML = `<div class="w pad"><h1>Start here</h1><p style="max-width:62ch">${T}</p><p class="mut" style="max-width:62ch">This is based on the 50 hours IMA suggests, and it drops as you finish lessons. <button id="be" class="lnk">Change my answers</button></p><ol class="bgn">${st.map((x, i) => `<li class="${x[2] ? 'y' : i === cu ? 'now' : ''}"><div><b>${x[0]}${x[2] ? ' <small>Done</small>' : ''}</b><p>${x[1]}</p></div>${x[3][0] === '#' ? `<a class="btn ${i === cu ? 'pri' : ''}" href="${x[3]}">${x[4]}</a>` : `<button class="${i === cu ? 'pri' : ''}" data-b="${x[3]}">${x[4]}</button>`}</li>`).join('')}</ol><p class="sec">Used the site for a while? <a href="#feedback">Give feedback in a minute</a>.</p></div>`;
    $('#be').onclick = () => { P.begin(1); scrollTo(0, 0); };
    app.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { const a = x.dataset.b; if (a === 'dg') return liveEx() ? resume('e') : diagnose(); if (a === 'sp') { mkSp(b.e); location.hash = 'sprint'; } else { S.date = b.e && !past ? b.e : wk8; S.hrs = Math.round(b.h * 7); save(); location.hash = 'plan'; } });
  },
  /* opinion of a trial student: opens WhatsApp with a ready message, nothing is sent from here */
  feedback() {
    const a = acc(''), fx = S.ex.filter(x => !x.u && x.n >= 20).map(x => Math.round(x.r / x.n * 100)), R = ['Poor', 'Fair', 'Good', 'Very good', 'Excellent'];
    const cks = (n, o) => o.map(x => `<label class="ck"><input type="checkbox" name="${n}" value="${x}"><span>${x}</span></label>`).join('');
    app.innerHTML = `<div class="w pad"><h1>Give feedback</h1><p style="max-width:60ch">Your opinion decides what gets fixed first. Fill in what you like, and WhatsApp opens with a ready message. Nothing is sent until you press send in WhatsApp.</p><form id="ff" class="jf">
    <fieldset><legend>How is the site working for you?</legend><div class="pick">${R.map((x, i) => `<label><input type="radio" name="fr" value="${i + 1}" required>${x}</label>`).join('')}</div></fieldset>
    <fieldset><legend>What bothered you?</legend>${cks('fb', ['I did not know where to begin', 'The video explanation is fast or unclear', 'The narration voice', 'The questions are too hard', 'The questions are too easy', 'I found a mistake in a question', 'A problem on my phone'])}</fieldset>
    <label for="f1">What helped you most?<textarea id="f1" rows="2" maxlength="300"></textarea></label><label for="f2">If you could change one thing, what would it be?<textarea id="f2" rows="2" maxlength="300"></textarea></label><label for="fn">Your name (optional)<input id="fn" maxlength="60" autocomplete="name" value="${esc(S.name)}"></label>
    ${a ? `<label class="ck"><input type="checkbox" id="fa"><span>Include in the message: ${a.n} answers, accuracy ${a.p}%${fx.length ? `, best exam ${Math.max(...fx)}%` : ''}</span></label>` : ''}<label class="ck"><input type="checkbox" id="fp"><span>You may publish my opinion on the site with my first name</span></label><button class="pri">Continue on WhatsApp</button><p id="fm" role="status" style="margin:0"></p></form></div>`;
    $('#ff').onsubmit = e => {
      e.preventDefault(); const B = [...app.querySelectorAll('[name=fb]:checked')].map(x => x.value), v = +app.querySelector('[name=fr]:checked').value;
      const t = ['My feedback on FMAA Academy', `Rating: ${R[v - 1]} (${v} of 5)`, B.length ? `Bothered me: ${B.join(', ')}` : '', $('#f1').value.trim() ? `Helped me: ${$('#f1').value.trim()}` : '', $('#f2').value.trim() ? `I would change: ${$('#f2').value.trim()}` : '', $('#fa')?.checked ? `Answers: ${a.n}, accuracy: ${a.p}%${fx.length ? `, best exam: ${Math.max(...fx)}%` : ''}` : '', $('#fn').value.trim() ? `Name: ${$('#fn').value.trim()}` : '', `Publishing: ${$('#fp').checked ? 'Yes, with my first name' : 'No'}`].filter(Boolean).join('\n');
      window.open(WA + encodeURIComponent(t), '_blank', 'noopener'); $('#fm').textContent = 'If WhatsApp opened, press send there so your feedback arrives. Thank you.';
    };
  },
  join() {
    const sel = (id, l, o) => `<label for="${id}">${l}<select id="${id}">${o.map(x => `<option>${x}</option>`).join('')}</select></label>`, a = acc('');
    app.innerHTML = `<div class="w pad"><h1>Register your interest</h1><p style="max-width:60ch">Fill in the details and WhatsApp opens with a ready message. Nothing is sent until you press send in WhatsApp itself.</p><form id="jf" class="jf"><label for="jn">Your name<input id="jn" required maxlength="60" autocomplete="name" value="${esc(S.name)}"></label>${sel('je', 'When will you take the exam?', ['January 2027, in Arabic', 'May 2027, in Arabic', 'In English, any time', 'Not decided yet'])}${sel('jl', 'Your accounting background', ['Beginner', 'Accounting student', 'I work in accounting', 'I work and hold another certificate'])}<fieldset><legend>What do you need?</legend>${['Weekly follow-up on my plan', 'Review sessions', 'Extra mock exams', 'Questions about the certificate and registration'].map((x, i) => `<label class="ck"><input type="checkbox" name="jw" value="${x}"><span>${x}</span></label>`).join('')}</fieldset><label for="jt">Anything else to tell us? (optional)<textarea id="jt" rows="3" maxlength="400"></textarea></label>${a ? `<label class="ck"><input type="checkbox" id="ja"><span>Send my current accuracy (${a.p}%)</span></label>` : ''}<button class="pri">Continue on WhatsApp</button>${SITE ? '<p class="mut" style="margin:0"><a href="guide/privacy.html">Privacy and terms of use</a></p>' : ''}</form></div>`;
    $('#jf').onsubmit = e => {
      e.preventDefault(); const w = [...app.querySelectorAll('[name=jw]:checked')].map(x => x.value); S.name = $('#jn').value.trim(); save();
      const t = [`Interest in the FMAA Academy`, `Name: ${S.name}`, `Exam: ${$('#je').value}`, `Background: ${$('#jl').value}`, `Needs: ${w.join(', ') || 'Not decided yet'}`, $('#ja')?.checked ? `My accuracy: ${a.p}%` : '', $('#jt').value.trim()].filter(Boolean).join('\n');
      const u = WA + encodeURIComponent(t); if (!window.open(u, '_blank', 'noopener')) { /* noopener always returns null */ }
    };
  },
  cases(i = null, keep) {
    if (i == null) {
      app.innerHTML = `<div class="w pad"><h1>Case studies</h1><p class="mut">Each case has one company’s data and 5 questions. The numbers change every time, so you can repeat it until it sticks.</p><div class="ls">${CASES.map((c, k) => `<a href="#c-${k}"><span>${c.t}<small>${c.s}${S.cs[k] != null ? `, best score ${S.cs[k]} of 5` : ''}</small></span></a>`).join('')}</div></div>`; return;
    }
    if (keep === 0 || !cse || cse.i !== i || (!keep && Object.keys(cse.a).length === 5)) cse = { ...makeCase(i), a: {} };
    const c = cse, A = false, cls = A ? 'ar' : 'en', tx = s => A ? bd(s) : esc(s), n = Object.keys(c.a).length, sc = c.q.filter((q, k) => q.o[c.a[k]] === 0).length;
    app.innerHTML = `<div class="w pad"><p style="margin:0"><a href="#cases">All cases</a></p><h1>${CASES[i].t}</h1><div class="bar"><b>${n} of 5 answered</b><span style="flex:1"></span><button id="cb" aria-expanded="${calcOn}">Calculator</button>${langBtn()}<button id="cn">New numbers</button></div><div class="cs"><div class="csd"><p class="${cls}">${tx(c[A ? 'ar' : 'en'])}</p><table class="tb ${cls}">${c.rows.map(r => r.length < 3 ? `<tr><th colspan="2">${tx(r[A ? 1 : 0])}</th></tr>` : `<tr><td>${tx(r[A ? 1 : 0])}</td><td><bdi dir="${A ? 'auto' : 'ltr'}">${CF[r[3] || 'm'](r[2], A)}</bdi></td></tr>`).join('')}</table></div>
    <div><div class="ca" id="ca" hidden></div>${c.q.map((q, k) => { const a = c.a[k], d = a != null; return `<div class="cq" id="cq${k}"><p class="stem ${cls}">${k + 1}. ${tx(q[A ? 'ar' : 'en'])}</p><div class="op ${A ? 'ar' : ''}">${q.o.map((o, j) => `<button data-q="${k}" data-j="${j}" ${d ? 'disabled' : ''} class="${d ? (o === 0 ? 'r' : j === a ? 'x' : '') : ''}"><i>${(A ? 'أبجد' : 'ABCD')[j]}</i><span>${tx(CF[q.f](q.v[o], A))}</span></button>`).join('')}</div>${d ? `<div class="why"><b class="${q.o[a] === 0 ? 'o' : 'n'}">${q.o[a] === 0 ? 'Correct.' : 'Wrong.'}</b> ${mth(q.why)}${rep('Case ' + CASES[i].t + ', question ' + (k + 1), q.en + '\nData: ' + c.rows.filter(r => r.length > 2).map(r => r[0] + ' ' + r[2]).join(', ') + '\nAnswer: ' + CF[q.f](q.v[0]))}</div>` : ''}</div>`; }).join('')}
    ${n === 5 ? `<div id="cr" role="status"><h2 style="margin-top:0">${sc} of 5</h2><p>${sc === 5 ? 'Excellent. Try another case.' : 'Read the explanations for your wrong answers, then repeat the case with new numbers.'}</p><div class="row"><button class="pri" id="cn2">Repeat with new numbers</button><a class="btn" href="#l-${CASES[i].l}">Review the lesson</a><a class="btn" href="#c-${(i + 1) % CASES.length}">Next case</a></div></div>` : ''}</div></div></div>`;
    const re = () => { const y = scrollY; P.cases(i, 1); scrollTo(0, y); };
    app.querySelector('.lg').onclick = () => { S.lang = A ? 'en' : 'ar'; save(); re(); };
    app.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
      const k = +b.dataset.q; c.a[k] = +b.dataset.j; const t = dkey(new Date()); S.days[t] = (S.days[t] || 0) + 1;
      if (Object.keys(c.a).length === 5) S.cs[i] = Math.max(S.cs[i] || 0, c.q.filter((q, x) => q.o[c.a[x]] === 0).length); save(); re();
    });
    $('#cn').onclick = () => { P.cases(i, 0); scrollTo(0, 0); }; if ($('#cn2')) $('#cn2').onclick = $('#cn').onclick;
    $('#cb').onclick = () => { calcOn = !calcOn; $('#cb').setAttribute('aria-expanded', calcOn); calc(); }; calc();
  },
  search() {
    app.innerHTML = `<div class="w pad"><h1>Search</h1><p class="mut">Lessons, terms, and ${ALL.length} questions.</p><label class="sr" for="sq">Search word</label><div class="fld" style="max-width:640px"><input id="sq" type="search" placeholder="Example: break-even or depreciation" autocomplete="off"></div><div id="sr" role="status"></div></div>`;
    const norm = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const go = () => {
      const t = norm($('#sq').value).trim(), o = $('#sr'); if (t.length < 2) return o.innerHTML = '';
      const has = (...a) => a.some(x => norm(x).includes(t)), L = LES.filter(l => has(l.t, l.e, ...l.k, l.x, l.p, ...l.f.flat())), C = CARDS.filter(c => has(...c)), V = SOLVE.filter(v => has(v.t, v.q)), Q = ALL.filter(q => { const [l, i] = q.id.split('.'), b = BANK[l][+i], a = AR[l][+i]; return has(b[0], b[1], a.s, ...(a.o || [])); });
      o.innerHTML = `<p style="margin-top:16px">${L.length + C.length + V.length + Q.length ? `Lessons: ${L.length}, terms: ${C.length}, worked videos: ${V.length}, questions: ${Q.length}.` : 'No results. Try a shorter word.'}</p>${Q.length ? '<button class="pri" id="sg">Solve the questions found</button>' : ''}${L.length + V.length ? `<div class="ls" style="margin-top:14px">${L.map(lrow).join('')}${V.map(vrow).join('')}</div>` : ''}${C.slice(0, 12).map(c => `<div class="hit"><b class="en">${c[0]}</b><p>${c[1]}</p></div>`).join('')}${Q.slice(0, 30).map(q => { const v = view(q); return `<div class="hit"><p class="${v.ar ? '' : 'en'}">${txt(v, v.stem)}</p><small class="mut">${byId[q.l].t}</small></div>`; }).join('')}${Q.length > 30 ? `<p class="mut" style="margin-top:12px">Showing the first 30 questions of ${Q.length}.</p>` : ''}`;
      const b = $('#sg'); if (b) b.onclick = () => start(shuf(Q).slice(0, 20).map(ent), 'practice');
    }; let tm; $('#sq').oninput = () => { clearTimeout(tm); tm = setTimeout(go, 200); }; $('#sq').focus({ preventScroll: true });
  },
  /* one unit on paper: points, formulas, an example and the trap of every lesson */
  sum() {
    const d = DOM.find(x => x.id === S.su) || DOM[0], L = LES.filter(l => l.id[0] === d.id);
    app.innerHTML = `<div class="w pad"><h1>${d.ar}</h1><p class="mut">${d.en}, ${d.w}% of the exam</p><div class="pick np" style="margin:14px 0">${DOM.map((x, i) => `<label><input type="radio" name="su" value="${x.id}" ${x === d ? 'checked' : ''}><span>Unit ${i + 1}</span></label>`).join('')}</div>${SITE ? '<button class="pri np" id="pt">Print or save as PDF</button>' : ''}${L.map(l => `<section class="sec sm"><h2><a href="#l-${l.id}">${lno(l.id)} ${l.t}</a></h2><ul>${l.k.map(x => `<li>${mth(x)}</li>`).join('')}</ul><div class="fx">${l.f.map(f => `<div><small>${f[0]}</small>${f[1]}</div>`).join('')}</div><p><b>Worked example:</b> ${mth(l.x)}</p><p class="nt pk"><b>Exam trap:</b> ${mth(l.p)}</p></section>`).join('')}</div>`;
    app.querySelectorAll('[name=su]').forEach(b => b.onchange = () => { S.su = b.value; save(); P.sum(); $(`[name=su][value=${b.value}]`).focus(); }); if (SITE) $('#pt').onclick = () => print();
  },
  /* completion certificate of this site. It says plainly that it is not the FMAA certificate */
  cert() {
    const dn = LES.filter(l => S.done[l.id]).length, F = S.ex.filter(e => !e.u && e.n >= 80), best = F.slice().sort((a, b) => b.r / b.n - a.r / a.n)[0], pc = best ? Math.round(best.r / best.n * 100) : 0, T = [['All lessons', `${dn} / ${LES.length}`, dn === LES.length, 'lessons'], ['Full exam at 75% or more', best ? pc + '%' : 'Not yet', best && best.r / best.n >= .75, 'exam']], ok = T.every(t => t[2]);
    const day = new Date(best ? Math.max(best.t, ...Object.values(S.done).filter(x => x > 1)) : Date.now()).toLocaleDateString(DL, { year: 'numeric', month: 'long', day: 'numeric' });
    app.innerHTML = `<div class="w pad"><h1 class="np">Completion certificate</h1>${ok ? `<p class="mut np">You finished the program. Type your name the way you want it to appear.</p><div class="row np"><label for="cn">Your name</label><input id="cn" maxlength="60" autocomplete="name" value="${esc(S.name)}">${SITE ? '<button class="pri" id="pt">Print or save as PDF</button>' : ''}</div><div class="crt"><div class="cl"><b>LedgerFlow</b><small>FMAA Academy</small></div><h2>Certificate of study completion</h2><p>Awarded to</p><p class="cnm" id="cw"></p><p>for completing ${LES.length} lessons and passing a full mock exam with a score of <bdi>${pc}%</bdi></p><p class="cd">${day}</p><p class="cno">This certificate marks study completed on the LedgerFlow site, and the holder typed the name. It is not the FMAA certification, and it is not issued or endorsed by IMA or ICMA.</p></div>` : `<p style="max-width:60ch">The certificate unlocks when you finish the program: every lesson, and a full mock exam at 75% or more. It is a LedgerFlow completion certificate, not the official FMAA certification.</p>${T.map(t => `<a class="ach" href="#${t[3]}"><span>${t[0]}</span><b><bdi>${t[1]}</bdi></b><span class="trk"><i style="width:${t[2] ? 100 : t[3] === 'lessons' ? dn / LES.length * 100 : Math.min(99, pc / .75)}%"></i></span></a>`).join('')}<div class="row" style="margin-top:18px"><a class="btn pri" href="#${T.find(t => !t[2])[3]}">Continue</a></div>`}</div>`;
    if (!ok) return; const w = () => $('#cw').textContent = S.name || 'Your name here'; w(); $('#cn').oninput = e => { S.name = e.target.value.trim(); save(); w(); }; if (SITE) $('#pt').onclick = () => S.name ? print() : $('#cn').focus();
  },
  sheet() {
    app.innerHTML = `<div class="w pad"><h1>Formula sheet</h1><p class="mut">Every formula and exam trap in one place, for the last week of review.</p>${SITE ? '<button class="pri np" id="pt">Print or save as PDF</button>' : ''}${DOM.map(d => `<section class="sec"><h2>${d.ar} <bdi>(${d.w}%)</bdi></h2><div class="fxs">${LES.filter(l => l.id[0] === d.id).map(l => `<div><h3><a href="#l-${l.id}">${l.t}</a></h3><div class="fx">${l.f.map(f => `<div><small>${f[0]}</small>${f[1]}</div>`).join('')}</div><p class="nt">${mth(l.p)}</p></div>`).join('')}</div></section>`).join('')}</div>`;
    if (SITE) $('#pt').onclick = () => print();
  },
  practice() {
    const sr = EVERY.filter(q => S.star[q.id]).length, w = wk().length, u = due().length, wt = waiting();
    app.innerHTML = `<div class="w pad"><h1>Practice</h1>${opened('p') ? `<p><button data-rs="p">Continue your open practice: question ${opened('p').i + 1} of ${opened('p').qs.length}</button></p>` : ''}<p class="mut">Choose, and you will see the explanation after each answer. On a keyboard: 1 to 4 to choose and Enter for next.</p><div style="max-width:760px">
    <fieldset><legend>Question type</legend><div class="pick">${[['new', 'Unsolved first'], ['due', `Due for review (${u})`], ['wrong', `All my mistakes (${w})`], ['star', `Saved (${sr})`], ['xs', 'Exam style only'], ['num', 'Problems with new numbers each time']].map((x, i) => `<label><input type="radio" name="m" value="${x[0]}" ${i ? '' : 'checked'} ${x[0] === 'wrong' && !w || x[0] === 'due' && !u || x[0] === 'star' && !sr ? 'disabled' : ''}>${x[1]}</label>`).join('')}</div><p class="mut" style="margin-top:10px">A question you miss comes back after 1 day, then 3 days, then a week.${wt ? ` Waiting for their day: ${wt}.` : ''}</p></fieldset>
    <fieldset><legend>Units</legend><div class="pick">${DOM.map(d => `<label><input type="checkbox" name="d" value="${d.id}" checked>${uno(d.id)}. ${d.ar}</label>`).join('')}</div></fieldset>
    <fieldset><legend><label for="ls">One lesson (optional)</label></legend><div class="fld"><select id="ls"><option value="">All lessons in the chosen units</option>${DOM.map(d => `<optgroup label="Unit ${uno(d.id)}: ${d.ar}">${LES.filter(l => l.id[0] === d.id).map(l => `<option value="${l.id}">${lno(l.id)} ${l.t} (${nOf(l.id)})</option>`).join('')}</optgroup>`).join('')}</select></div></fieldset>
    <fieldset><legend>How many</legend><div class="pick">${[5, 10, 20, 40].map(n => `<label><input type="radio" name="n" value="${n}" ${n === 10 ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>
    <div class="row"><button class="pri" id="go">Start practice</button>${langBtn()}</div><p id="er" role="alert" style="margin-top:12px"></p></div></div>`;
    wireLang(); $('#go').onclick = () => {
      const v = n => [...document.querySelectorAll(`[name=${n}]:checked`)].map(x => x.value), m = v('m')[0], ls = $('#ls').value, d = ls ? [ls[0]] : v('d'), n = +v('n')[0]; let q;
      if (m === 'num') { const g = GEN.map(f => [f, f()[0]]).filter(x => ls ? x[1] === ls : d.includes(x[1][0])); q = g.length ? Array.from({ length: n }, (_, i) => makeG(g[i % g.length][0])) : []; q = shuf(q); }
      else { q = shuf((m === 'wrong' ? wk() : m === 'due' ? due() : m === 'star' ? EVERY.filter(q => S.star[q.id]) : m === 'xs' ? ALL.filter(q => XS[q.id]) : ALL).filter(x => ls ? x.l === ls : d.includes(x.l[0]))).sort((a, b) => m === 'new' || m === 'xs' ? (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0) : 0); q = (m === 'new' || m === 'xs' ? pick(q, n) : q.slice(0, n)).map(ent); }
      if (!q.length) return $('#er').textContent = d.length ? (m === 'num' ? 'This choice has no number problems. Pick another unit or lesson.' : 'No questions match this choice.') : 'Choose at least one unit.';
      start(q, 'practice');
    };
  },
  exam() {
    const live = liveEx(), fresh = f => live ? ask('You have an open exam', 'If you start a new one, the old one will be erased.', 'Start the new one', f) : f();
    app.innerHTML = `<div class="w pad"><h1>Mock exam</h1><p>Same unit weights as the real exam, with no explanations until you submit. The bank has ${ALL.length} questions, plus ${GEN.length} problem templates with changing numbers. The exam picks questions you have not seen first, starts with exam-style ones, and includes questions on data tables.</p>
    <div class="exs"><div><h2>Full exam</h2><p>80 questions in 120 minutes, like the real one.</p><button class="pri" data-x="80,120">Start the full exam</button></div><div><h2>Short exam</h2><p>20 questions in 30 minutes, all units.</p><button data-x="20,30">Start the short exam</button></div><div><h2>One unit</h2><p>20 questions in 30 minutes.</p><div class="fld"><select id="xd" aria-label="Unit">${DOM.map(d => `<option value="${d.id}">${uno(d.id)}. ${d.ar}</option>`).join('')}</select><button data-x="20,30,1">Start the unit exam</button></div></div></div>
    <h2 class="sec">Final exams</h2><p>Three exams with fixed questions that never appear in practice or in the mock exam. Save them for the end of your study, before you pay the exam fee. Your first score is the one that measures your level, because after that you have seen the questions.</p>
    <div class="exs">${FIN.map((F, k) => { const T = S.ex.filter(x => x.f === k).map(x => Math.round(x.r / x.n * 100)); return `<div><h3>${fname(k)}</h3><p>${F.length} questions in 120 minutes.</p>${T.length ? `<p>First attempt: <b>${T[0]}%</b>${T.length > 1 ? `, best score: <b>${Math.max(...T)}%</b>` : ''}</p>` : ''}<button data-fin="${k}">${T.length ? 'Take it again' : 'Start the exam'}</button></div>`; }).join('')}</div>
    ${S.ex.length ? `<h2 class="sec">Your attempts</h2><table class="tb"><tr><th>Date</th><th>Type</th><th>Score</th></tr>${S.ex.slice().reverse().map(e => `<tr><td>${new Date(e.t).toLocaleDateString(DL, { day: 'numeric', month: 'long' })}</td><td>${e.f != null ? fname(e.f) : e.n + ' questions'}${e.u ? `, unit ${uno(e.u)}` : ''}</td><td><b>${Math.round(e.r / e.n * 100)}%</b> (${e.r})</td></tr>`).join('')}</table>` : ''}</div>`;
    wireLang(); app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const [n, m, d] = b.dataset.x.split(','), u = d && $('#xd').value; fresh(() => start(exam(+n, u), 'exam', +m, u ? { u, from: 's-' + u } : {})); });
    app.querySelectorAll('[data-fin]').forEach(b => b.onclick = () => { const k = +b.dataset.fin; fresh(() => start(shuf(FIN[k].map((_, i) => ent({ f: [k, i] }))), 'exam', 120, { f: k })); });
  },
  session() {
    const s = S.ses; if (!s) { location.hash = 'practice'; return; } if (s.done) return P.result();
    const e = s.qs[s.i], q = view(e), a = s.ans[s.i], ex = s.kind !== 'practice', shown = !ex && a != null, left = s.qs.length - Object.keys(s.ans).length;
    app.innerHTML = `<div class="w pad"><div class="q"><div class="bar"><b>Question ${s.i + 1} of ${s.qs.length}</b>${ex ? '<span class="clk" id="clk" role="timer"></span>' : `<span class="mut">${byId[q.l].t}</span>`}<span style="flex:1"></span><button id="cb" aria-expanded="${calcOn}">Calculator</button>${langBtn()}${ex ? `<button id="fl" aria-pressed="${!!s.flag[s.i]}">${s.flag[s.i] ? 'Remove the flag' : 'Flag for review'}</button>` : ''}${e.id ? `<button id="sv" aria-pressed="${!!S.star[e.id]}">${S.star[e.id] ? 'Saved' : 'Save'}</button>` : ''}<button id="fin">${ex ? 'Submit' : 'Finish'}</button></div>
    <div class="ca" id="ca" hidden></div><p class="stem ${q.ar ? 'ar' : 'en'}">${txt(q, q.stem)}</p>${q.tb ? table(q.tb, q.ar) : ''}<div class="op ${q.ar ? 'ar' : ''}">${e.o.map((o, k) => `<button data-k="${k}" ${shown ? 'disabled' : ''} class="${shown ? (o === 0 ? 'r' : k === a ? 'x' : '') : k === a ? 's' : ''}"><i>${(q.ar ? 'أبجد' : 'ABCD')[k]}</i><span>${txt(q, q.opts[o])}</span></button>${shown && o && q.no[o - 1] ? `<p class="nt ${k === a ? 'pk' : ''}">${mth(q.no[o - 1])}</p>` : ''}`).join('')}</div>
    ${shown ? `<div class="why"><b class="${correct(s, s.i) ? 'o' : 'n'}">${correct(s, s.i) ? 'Correct.' : 'Wrong.'}</b> ${mth(q.why)} <a href="#l-${q.l}">Review the lesson</a>${rep('Question ' + qid(e), q.stem + '\nAnswer: ' + q.opts[0])}</div>${loOf(e) ? `<p class="lo"><a href="#los">Official outcome <bdi>${loOf(e)[0]}</bdi></a>: ${esc(loOf(e)[LN])}</p>` : ''}${tutor('tq', 'Still not clear? Ask.')}` : ''}
    <div class="row" style="justify-content:space-between;margin-top:20px"><button id="pv" ${s.i ? '' : 'disabled'}>Previous</button><button id="nx" class="${ex ? '' : 'pri'}" ${s.i === s.qs.length - 1 && ex ? 'disabled' : ''}>${s.i === s.qs.length - 1 && !ex ? 'Score' : 'Next'}</button></div>
    ${ex ? `<div class="mp">${s.qs.map((_, i) => `<button data-j="${i}" aria-label="Question ${i + 1}" class="${s.ans[i] != null ? 'a' : ''} ${s.flag[i] ? 'f' : ''} ${i === s.i ? 'now' : ''}">${i + 1}</button>`).join('')}</div>` : ''}</div></div>`;
    wireLang(); s.at = s.at || Date.now(); const spent = () => { s.tm = s.tm || {}; s.tm[s.i] = (s.tm[s.i] || 0) + Math.min(600, (Date.now() - s.at) / 1000); s.at = Date.now(); }; $('#cb').onclick = () => { calcOn = !calcOn; $('#cb').setAttribute('aria-expanded', calcOn); calc(); }; calc();
    const go = i => { spent(); s.i = i; save(); P.session(); scrollTo(0, 0); };
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s.ans[s.i] = +b.dataset.k; if (!ex) { slip(s, s.i, ((s.tm || {})[s.i] || 0) + (Date.now() - s.at) / 1000); mark(e, correct(s, s.i)); } save(); P.session(); $(ex ? `[data-k="${b.dataset.k}"]` : '#nx')?.focus({ preventScroll: true }); });
    app.querySelectorAll('[data-j]').forEach(b => b.onclick = () => go(+b.dataset.j));
    if ($('#sv')) $('#sv').onclick = b => { S.star[e.id] ? S.star[e.id] = 0 : S.star[e.id] = 1; save(); b.target.textContent = S.star[e.id] ? 'Saved' : 'Save'; b.target.setAttribute('aria-pressed', !!S.star[e.id]); };
    $('#pv').onclick = () => go(s.i - 1); $('#nx').onclick = () => s.i === s.qs.length - 1 ? (spent(), finish()) : go(s.i + 1);
    $('#fin').onclick = () => ex ? ask('Submit the exam?', left ? `Unanswered questions: ${left}. They will count as wrong.` : 'You answered every question.', 'Submit', () => { spent(); finish(); }) : Object.keys(s.ans).length ? finish() : (S.ses = null, save(), location.hash = s.from || 'practice');
    if (ex) { $('#fl').onclick = () => { s.flag[s.i] ? delete s.flag[s.i] : s.flag[s.i] = 1; save(); P.session(); }; tick(); }
    else if (shown) wireTutor('tq', () => q.stem + '\nOptions: ' + q.opts.join(' | ') + '\nCorrect: ' + q.opts[0] + '\nReason: ' + q.why);
  },
  result() {
    const s = S.ses, ex = s.kind !== 'practice', dgx = s.kind === 'diag', idx = s.qs.map((_, i) => i).filter(i => ex || s.ans[i] != null), r = idx.filter(i => correct(s, i)).length, p = Math.round(r / idx.length * 100);
    const by = DOM.map(d => { const k = idx.filter(i => getQ(s.qs[i]).l[0] === d.id); return [d, k.length, k.filter(i => correct(s, i)).length]; }).filter(x => x[1]);
    const lo = by.slice().sort((a, b) => a[2] / a[1] - b[2] / b[1])[0];
    app.innerHTML = `<div class="w pad"><div class="les" style="margin:0"><div><h1>${dgx ? 'Your current level' : s.f != null ? 'Score: ' + fname(s.f) : ex ? 'Exam result' : 'Practice result'}</h1><div class="score"><bdi>${p}%</bdi></div><p>${r} correct of ${idx.length}. ${dgx ? 'Two questions per lesson give a quick idea, not a final verdict. Your level updates with every practice.' : ex ? 'The real pass mark is a scaled 200 of 300, and IMA does not publish the conversion. Aim for 75% or more here.' : ''}</p><div class="row">${idx.some(i => !correct(s, i)) ? '<button class="pri" id="ag">Redo the wrong questions</button>' : ''}${s.from ? `<a class="btn" href="#${s.from}">${s.u ? 'Back to the unit' : 'Back to the lesson'}</a>` : `<a class="btn" href="#${ex ? 'exam' : 'practice'}">${ex ? 'New exam' : 'New practice'}</a>`}</div></div>
    <div><h3 style="margin-top:0">By unit</h3>${by.map(([d, n, k]) => `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span>${d.ar}</span><b>${k} of ${n}</b></div><span class="trk"><i style="width:${k / n * 100}%"></i></span></div>`).join('')}${lo && lo[2] < lo[1] ? `<p><a href="#s-${lo[0].id}">Review these lessons: ${lo[0].ar}</a></p>` : ''}</div></div>
    ${dgx ? `<h2 class="sec">Start with these lessons</h2><div class="ls">${LES.filter(l => S.diag.r[l.id] < 2).sort((a, b) => S.diag.r[a.id] - S.diag.r[b.id]).slice(0, 8).map(l => lrow(l).replace('</small>', `, ${S.diag.r[l.id]} of 2</small>`)).join('') || '<p>You were right in every lesson. Go for a full exam.</p>'}</div>` : ''}${ex && s.tm ? (() => { const T = Object.entries(s.tm).filter(x => s.ans[x[0]] != null), av = T.length ? sum(T.map(x => x[1])) / T.length : 0; return T.length > 4 ? `<h2 class="sec">Your time</h2><p>Average per question: ${Math.round(av)} seconds. ${dgx ? '' : `The exam allows 90 seconds. ${av > 90 ? 'You need to speed up: flag the hard question and come back to it.' : 'Your pace is fine.'} `}Slowest questions: ${T.sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => `no. ${+x[0] + 1} (${Math.round(x[1])} seconds)`).join(', ')}.</p>` : ''; })() : ''}
    <div class="row sec" style="justify-content:space-between"><h2>Question review</h2>${langBtn()}</div>${idx.map(i => { const e = s.qs[i], q = view(e), ok = correct(s, i), en = q.ar ? '' : 'en'; return `<div style="padding:16px 0;border-bottom:1px solid var(--line)"><p class="${en}" style="margin-bottom:6px">${i + 1}. ${txt(q, q.stem)}</p>${q.tb ? `<details><summary>See the data</summary>${table(q.tb, q.ar)}</details>` : ''}${ok ? '' : `<p class="${en}" style="margin:0;color:var(--no)">${s.ans[i] == null ? (q.ar ? 'No answer' : 'No answer') : (q.ar ? 'Your answer: ' : 'Your answer: ') + txt(q, q.opts[e.o[s.ans[i]]])}</p>${s.ans[i] != null && q.no[e.o[s.ans[i]] - 1] ? `<p class="nt pk" style="margin:2px 0 6px">${mth(q.no[e.o[s.ans[i]] - 1])}</p>` : ''}`}<p class="${en}" style="margin:0 0 4px;color:var(--ok)">${q.ar ? 'Correct: ' : 'Correct: '}${txt(q, q.opts[0])}</p><p style="margin:0">${mth(q.why)} <a href="#l-${q.l}">Lesson</a>${rep('Question ' + qid(e), q.stem + '\nAnswer: ' + q.opts[0])}</p></div>`; }).join('')}</div>`;
    wireLang(); const b = $('#ag'); if (b) b.onclick = () => start(shuf(idx.filter(i => !correct(s, i)).map(i => s.qs[i])).map(ent), 'practice');
  },
  cards() {
    const box = b => CARDS.filter(c => (S.cards[c[0]] || 0) >= b).length; let cur, back = false, seen = [];
    const pick = () => { const p = CARDS.filter(c => !seen.includes(c[0])), m = Math.min(...p.map(c => S.cards[c[0]] || 0)); cur = shuf(p.filter(c => (S.cards[c[0]] || 0) === m))[0]; seen.push(cur[0]); if (seen.length > 12) seen.shift(); back = false; };
    const draw = () => {
      app.innerHTML = `<div class="w pad"><div class="q"><h1>Flash cards</h1><p class="mut">${CARDS.length} terms. You have fixed ${box(2)}. A card counts once you know it twice.</p><button class="fc" id="cd"><b>${cur[0]}</b><span>${back ? cur[1] : 'Press to see the meaning'}</span></button><div class="row" style="margin-top:14px;justify-content:center">${back ? '<button id="no">Not yet</button><button id="ye" class="pri">I know it</button>' : ''}</div></div></div>`;
      $('#cd').onclick = () => { back = !back; draw(); $('#cd').focus(); };
      if (back) { $('#no').onclick = () => { S.cards[cur[0]] = 0; save(); pick(); draw(); }; $('#ye').onclick = () => { S.cards[cur[0]] = (S.cards[cur[0]] || 0) + 1; save(); pick(); draw(); }; }
    }; pick(); draw();
  },
  lab() {
    const F = (id, l, v) => `<label for="${id}">${l}<input id="${id}" type="number" inputmode="decimal" dir="ltr" value="${v}"></label>`;
    app.innerHTML = `<div class="w pad"><h1>Lab</h1><p class="mut">Change the numbers and watch the result move. The figures are examples.</p>
    <h2 class="sec">Breakeven point</h2><div class="lab"><div><label for="lp">Price per unit <output id="olp"></output><input id="lp" type="range" min="20" max="120" value="50"></label><label for="lv">Variable cost per unit <output id="olv"></output><input id="lv" type="range" min="5" max="100" value="30"></label><label for="lf">Fixed cost <output id="olf"></output><input id="lf" type="range" min="10000" max="100000" step="1000" value="40000"></label><label for="lq">Units sold <output id="olq"></output><input id="lq" type="range" min="0" max="8000" step="100" value="3000"></label></div><div><svg id="cv" height="280" direction="ltr" role="img" aria-label="Chart of revenue and cost"></svg><div class="res" id="r1"></div></div></div>
    <h2 class="sec">Financial ratios</h2><div class="fld" style="margin-top:12px">${F('n1', 'Cash and securities', 50000)}${F('n2', 'Receivables', 70000)}${F('n3', 'Inventory', 80000)}${F('n4', 'Long-term assets', 300000)}${F('n5', 'Current liabilities', 100000)}${F('n6', 'Long-term liabilities', 150000)}${F('n7', 'Sales', 600000)}${F('n8', 'Cost of goods sold', 360000)}${F('n9', 'Net income', 60000)}</div><div class="res" id="r2"></div>
    <h2 class="sec">Materials or labor variances</h2><div class="fld" style="margin-top:12px">${F('a1', 'Actual price', 10.5)}${F('a2', 'Standard price', 10)}${F('a3', 'Actual quantity', 1100)}${F('a4', 'Standard quantity allowed', 1000)}</div><div class="res" id="r3"></div></div>`;
    const g = id => +$('#' + id).value || 0, R = (l, v) => `<div><small>${l}</small><b><bdi dir="ltr">${v}</bdi></b></div>`, x = (a, b, d = 2, s = '') => b > 0 ? (a / b * (s ? 100 : 1)).toFixed(d) + s : 'n/a';
    const calc = () => {
      const p = g('lp'), v = g('lv'), f = g('lf'), q = g('lq'), cm = p - v, be = cm > 0 ? f / cm : null, pr = cm * q - f; $('#olp').textContent = '$' + p; $('#olv').textContent = '$' + v; $('#olf').textContent = '$' + fmt(f); $('#olq').textContent = fmt(q);
      const sg = n => (n < 0 ? '−$' : '$') + fmt(Math.abs(n));
      $('#r1').innerHTML = R('Contribution margin', sg(cm)) + R('Breakeven units', be ? fmt(Math.ceil(be)) : 'Impossible') + R(pr < 0 ? 'Loss' : 'Profit', sg(pr)) + R('Margin of safety', be && q > 0 ? Math.round((q - be) / q * 100) + '%' : 'n/a');
      const s = $('#cv'), W = s.clientWidth || 320, H = 280, mq = 8000, my = Math.max(p * mq, f + v * mq), X = a => 14 + a / mq * (W - 28), Y = a => H - 30 - a / my * (H - 50); s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      s.innerHTML = `<path d="M14 10V${H - 30}H${W - 14}" fill="none" stroke="var(--line)" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(mq)} ${Y(p * mq)}" stroke="var(--ink)" stroke-width="3"/><path d="M${X(0)} ${Y(f)}L${X(mq)} ${Y(f + v * mq)}" stroke="var(--hot)" stroke-width="3"/><path d="M${X(q)} 32V${H - 30}" stroke="var(--mut)" stroke-dasharray="5 5"/>${be && be <= mq ? `<circle cx="${X(be)}" cy="${Y(be * p)}" r="7" fill="var(--bg)" stroke="var(--hot)" stroke-width="3"/>` : ''}<g font-size="13" fill="var(--ink)"><text x="20" y="22">Revenue</text><text x="80" y="22" fill="var(--hott)">Total cost</text><text x="${Math.min(W - 40, Math.max(40, X(q)))}" y="${H - 8}" text-anchor="middle">${fmt(q)} units</text></g>`;
      const c = g('n1'), ar = g('n2'), iv = g('n3'), ca = c + ar + iv, ta = ca + g('n4'), cl = g('n5'), tl = cl + g('n6'), eq = ta - tl, sl = g('n7'), ni = g('n9');
      $('#r2').innerHTML = R('Current ratio', x(ca, cl)) + R('Quick ratio', x(c + ar, cl)) + R('Debt to equity', x(tl, eq)) + R('Gross margin', x(sl - g('n8'), sl, 1, '%')) + R('Net margin', x(ni, sl, 1, '%')) + R('Asset turnover', x(sl, ta)) + R('Inventory turnover', x(g('n8'), iv, 1)) + R('ROA', x(ni, ta, 1, '%')) + R('ROE', x(ni, eq, 1, '%'));
      const uf = n => sg(Math.abs(n)) + (Math.abs(n) < .5 ? '' : n > 0 ? ' U' : ' F'), pv = (g('a1') - g('a2')) * g('a3'), ev = (g('a3') - g('a4')) * g('a2'); $('#r3').innerHTML = R('Price variance', uf(pv)) + R('Efficiency variance', uf(ev)) + R('Total', uf(pv + ev));
    }; app.querySelectorAll('input').forEach(i => i.oninput = calc); calc(); lab = calc;
  },
  level() {
    const L = level(), A = achieve(), dg = () => liveEx() ? ask('You have an open test', 'If you start the level test, the open test will be erased.', 'Start', diagnose) : diagnose(), f = S.ex.filter(e => !e.u && e.n >= 20).slice(-3), av = f.length ? Math.round(sum(f.map(e => e.r)) / sum(f.map(e => e.n)) * 100) : null, H = Object.entries(S.lv).sort().slice(-30);
    const wu = L && L.U.slice().sort((a, b) => (a.p ?? -1) - (b.p ?? -1))[0], nl = LES.find(l => !S.done[l.id] && (!wu || l.id[0] === wu.d.id)) || LES.find(l => !S.done[l.id]);
    const next = !L ? null : due().length ? ['Review the questions due today', 'practice'] : wu.p == null || wu.p < 75 ? nl && nl.id[0] === wu.d.id ? [`Lesson ${lno(nl.id)}: ${nl.t}`, 'l-' + nl.id] : [`Practice on unit ${uno(wu.d.id)}: ${wu.d.ar}`, 's-' + wu.d.id] : nl ? [`Lesson ${lno(nl.id)}: ${nl.t}`, 'l-' + nl.id] : ['Full exam, 80 questions', 'exam'];
    const step = [40, 60, 75, 85].find(x => L && L.s < x), B = [['First lesson', A.R[0][1] > 0], ['100 questions answered', Object.keys(S.q).length >= 100], ['7 days in a row', streak() >= 7], ['All lessons', A.R[0][1] === LES.length], ['30 entries', A.R[4][1] === JE.length], ['All cases', A.R[3][1] === CASES.length], ['5 unit exams', A.R[2][1] === DOM.length], ['Full exam at 75%', A.R[5][1] === 1]];
    app.innerHTML = `<div class="w pad"><h1>Level and progress</h1><div class="lv2"><section><h2>Your level</h2>${L ? `<div class="score"><bdi>${L.s}%</bdi></div><p class="lvn"><b>${lvn(L.s)}</b></p><div class="sc5" aria-hidden="true">${[0, 40, 60, 75, 85].map((x, i, a) => `<i class="${L.s >= x ? 'y' : ''}" style="flex:${(a[i + 1] || 100) - x}"></i>`).join('')}</div><p class="mut">${step ? `${step - L.s} points to the next level: ${lvn(step)}.` : 'Top level. Keep it with one full exam a week.'}</p><p><b>${['Early estimate.', 'Fair estimate.', 'Strong estimate.'][L.c]}</b> Based on your latest answer to ${L.n} questions, with each unit weighted as in the exam. ${L.c < 2 ? 'The more you answer across all lessons, the better the estimate.' : ''} This is a training measure, not a prediction of your IMA score.</p><div class="row"><button id="dg">Measure again</button></div>` : '<p>There are no answers to measure yet. Solve 38 questions, two from each lesson, in 50 minutes at most, and see your level in every unit.</p><button class="pri" id="dg">Measure your level now</button>'}</section>
    <section><h2>Progress</h2><div class="score"><bdi>${A.p}%</bdi></div><p class="mut">How much of the program you have finished, whatever your scores.</p>${A.R.map(x => `<a class="ach" href="#${x[4]}"><span>${x[0]}</span><b><bdi>${x[1]} / ${x[2]}</bdi></b><span class="trk"><i style="width:${x[1] / x[2] * 100}%"></i></span></a>`).join('')}</section></div>
    ${next ? `<div class="nxt"><div><small>Next step</small><b>${next[0]}</b></div><a class="btn pri" href="#${next[1]}">Start</a></div>` : ''}
    ${L ? `<section class="sec"><h2>Your level in each unit</h2>${L.U.map(u => `<a class="dm" href="#s-${u.d.id}"><span><b>${uno(u.d.id)}. ${u.d.ar}</b><small>${u.d.w}% of the exam</small></span><span class="trk mk"><i style="width:${u.p || 0}%"></i></span><em><b>${u.p == null ? 'Not yet' : u.p + '%'}</b>${u.n ? `${u.r} correct of ${u.n}` : 'Start its questions'}</em></a>`).join('')}<p class="mut">The vertical line marks 75%, the target before you book.</p></section>` : ''}
    ${H.length > 1 ? `<section class="sec"><h2>How your level has moved</h2><svg class="hs" viewBox="0 0 600 170" role="img" aria-label="Your level from ${H[0][1]}% to ${H[H.length - 1][1]}%" direction="ltr"><path d="M52 ${150 - 75 * 1.35}H590" stroke="var(--mut)" stroke-dasharray="5 5"/><text x="0" y="${154 - 75 * 1.35}">75%</text><path d="M52 150H590" stroke="var(--line)"/><text x="0" y="154">0%</text><path d="${H.map((h, i) => `${i ? 'L' : 'M'}${52 + i * 532 / (H.length - 1)} ${150 - h[1] * 1.35}`).join('')}" fill="none" stroke="var(--hot)" stroke-width="3"/>${H.map((h, i) => `<circle cx="${52 + i * 532 / (H.length - 1)}" cy="${150 - h[1] * 1.35}" r="4" fill="var(--hot)"><title>${h[0]}: ${h[1]}%</title></circle>`).join('')}</svg></section>` : ''}
    <p class="sec"><a href="#los">Road to 100: see how many IMA learning outcomes you have covered</a></p>
    ${av != null ? `<p class="sec">Average of the last ${f.length === 1 ? 'exam' : f.length + ' exams'} (mock): <b>${av}%</b>.</p>` : ''}
    <section class="sec"><h2>Milestones</h2><ul class="bdg">${B.map(b => `<li class="${b[1] ? 'y' : ''}">${b[0]}<small>${b[1] ? 'Done' : 'Not yet'}</small></li>`).join('')}</ul></section></div>`;
    $('#dg').onclick = dg;
  },
  /* Road to 100: every official learning outcome, and how far the learner has proved it */
  los() {
    const R = LOS.map((x, i) => loSt(i)), O = R.filter(r => r.off), dn = O.filter(r => r.d).length, st = O.filter(r => !r.d && r.a).length, nx = O.filter(r => !r.d).sort((a, b) => (b.a > 0) - (a.a > 0) || b.k - a.k)[0];
    app.innerHTML = `<div class="w pad"><h1>Road to 100</h1><p>IMA sets ${O.length} learning outcomes for the exam. An outcome counts once you answer 3 different questions on it correctly. Your goal is to bring them all to 100%.</p><div class="score"><bdi>${Math.round(dn / O.length * 100)}%</bdi></div><p><b>Done: ${dn} of ${O.length} outcomes covered.</b> ${st ? `You have started ${st} more.` : ''}</p><span class="trk" style="height:10px;max-width:520px"><i style="width:${dn / O.length * 100}%"></i></span>
    ${nx ? `<div class="nxt"><div><small>Next step</small><b><bdi>${nx.x[0]}</bdi> ${esc(nx.x[LN])}</b></div><span class="row" style="margin:0"><a class="btn" href="#l-${loL[nx.i]}">Study the lesson first</a><button class="pri" data-lo="${nx.i}">Start the questions</button></span></div>` : '<p class="sec"><b>You have covered every outcome.</b> Keep them fresh with a full exam every week.</p>'}
    ${DOM.map(d => { const L = R.filter(r => r.x[0][0].toLowerCase() === d.id), D = L.filter(r => r.off), k = D.filter(r => r.d).length; return `<details class="lod" ${nx && nx.x[0][0].toLowerCase() === d.id ? 'open' : ''}><summary><b>${uno(d.id)}. ${d.ar}</b> <small><bdi>${k} / ${D.length}</bdi></small></summary><ul>${L.map(r => loRow(r, 1)).join('')}</ul></details>`; }).join('')}
    <p class="mut sec">The codes are IMA’s official codes; the wording is our own short version. This measures syllabus coverage and does not predict an exam score.</p></div>`;
    loWire('los');
  },
  /* why the learner misses questions, from the option picked, the time taken, and the kind of question */
  errors() {
    const M = (S.ml || []).filter(m => m[0][0] === 'F' ? FIN[m[0][1]] : EVERY.some(q => q.id === m[0])).slice(-100), n = M.length, C = { r: 0, c: 0, d: 0, i: 0 }; M.forEach(m => C[causeOf(m)]++);
    const top = Object.keys(C).sort((a, b) => C[b] - C[a])[0], K = ['c', 'd', 'i'].map(k => { const Q = ALL.filter(q => S.q[q.id] && kindOf(q) === k); return [k, Q.length, okn(Q)]; });
    const X = {}; M.forEach(m => { if (!DRILL[m[0]]) return; const q = getQ(slipE(m[0])), v = view(slipE(m[0])), y = [q.opts[0], q.opts[m[1]]].sort().join('|'); X[y] = X[y] || { n: 0, a: v.opts[0], b: v.opts[m[1]], w: [q.why, q.no[m[1] - 1]] }; X[y].n++; });
    const cf = Object.values(X).sort((a, b) => b.n - a.n).slice(0, 5), wq = wk(), W = {}; wq.forEach(q => { const i = LM[q.l][+q.id.split('.')[1]]; if (LOS[i]) W[i] = (W[i] || 0) + 1; });
    const wl = Object.keys(W).sort((a, b) => W[b] - W[a]).slice(0, 5), fx = new Set(M.filter(m => S.q[m[0]]?.[3] === 1).map(m => m[0])).size, KN = { c: 'Calculation problems', d: 'Naming terms', i: 'Ideas and situations' };
    const fix = () => { const T = wl.flatMap(i => loQ[i]), seen = new Set(wq.map(q => q.id)), Q = [...shuf(wq.filter(q => T.includes(q))).slice(0, 5), ...shuf(T.filter(q => !seen.has(q.id))).sort((a, b) => (kindOf(b) === top) - (kindOf(a) === top) || (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0))]; start(shuf(pick(Q, 10)).map(ent), 'practice', 0, { from: 'errors' }); };
    app.innerHTML = `<div class="w pad"><h1>My mistakes</h1>${!n && !wq.length ? '<p>No mistakes recorded yet. Answer some questions, then come back to see why you miss them.</p><a class="btn pri" href="#practice">Start practice</a>' : `
    ${n ? `<p>Your last ${n} mistakes. ${fx ? `You later got ${fx} of them right.` : ''}</p><div class="nxt"><div><small>Most common cause</small><b>${CAU[top][0]}</b><p style="margin:6px 0 0">${CAU[top][1]}</p></div>${wl.length ? '<button class="pri" id="fx">10 questions on your weak points</button>' : ''}</div>
    <section class="sec"><h2>Why you miss questions</h2>${Object.keys(C).sort((a, b) => C[b] - C[a]).map(k => `<div class="ach"><span>${CAU[k][0]}</span><b><bdi>${C[k]}</bdi></b><span class="trk"><i style="width:${C[k] / n * 100}%"></i></span></div>`).join('')}<p class="mut">The cause is estimated from your answer time and the kind of question, so treat it as a guide.</p></section>` : `<p>The analysis of causes starts with your next answers. Until then, these are your weakest points from earlier answers.</p>${wl.length ? '<p><button class="pri" id="fx">10 questions on your weak points</button></p>' : ''}`}
    ${wl.length ? `<section class="sec"><h2>Your weakest outcomes</h2><ul class="lol">${wl.map(i => loRow(loSt(+i), 1)).join('')}</ul></section>` : ''}
    ${cf.length ? `<section class="sec"><h2>Terms you mix up</h2>${cf.map(x => `<div class="cfx"><b>${esc(x.a)}</b> and <b>${esc(x.b)}</b> <small class="mut">${x.n === 1 ? 'once' : x.n === 2 ? 'twice' : x.n + ' times'}</small><p>${mth(x.w[0])}</p><p>${mth(x.w[1])}</p></div>`).join('')}</section>` : ''}
    <section class="sec"><h2>Accuracy by kind of question</h2>${K.filter(k => k[1]).map(k => `<div class="ach"><span>${KN[k[0]]}</span><b><bdi>${Math.round(k[2] / k[1] * 100)}%</bdi> <small class="mut"><bdi>${k[2]} / ${k[1]}</bdi></small></b><span class="trk"><i style="width:${k[2] / k[1] * 100}%"></i></span></div>`).join('')}</section>
    ${n ? `<section class="sec"><h2>Your latest mistakes</h2>${M.slice(-8).reverse().map(m => { const q = view(slipE(m[0])), o = getQ(slipE(m[0])); return `<details class="lod"><summary class="${q.ar ? '' : 'en'}">${txt(q, q.stem)}</summary><p style="color:var(--no)">Your answer: ${txt(q, q.opts[m[1]])}</p>${o.no[m[1] - 1] ? `<p class="nt pk">${mth(o.no[m[1] - 1])}</p>` : ''}<p style="color:var(--ok)">Correct: ${txt(q, q.opts[0])}</p><p>${mth(o.why)} <a href="#l-${q.l}">Review the lesson</a></p></details>`; }).join('')}</section>` : ''}`}</div>`;
    loWire('errors'); if ($('#fx')) $('#fx').onclick = fix;
  },
  plan() {
    const dn = LES.filter(l => S.done[l.id]).length, tq = sum(Object.values(S.q).map(r => r[0] + r[1])), d = S.date ? new Date(S.date + 'T00:00') : null, days = d ? Math.round((d - today()) / 864e5) : 0, rest = LES.filter(l => !S.done[l.id]).sort((a, b) => S.diag ? S.diag.r[a.id] - S.diag.r[b.id] : 0);
    let out = ''; if (d && days > 0) {
      const wks = Math.max(1, Math.ceil(days / 7)), sw = Math.max(1, wks - Math.max(1, Math.round(wks * .25))), per = Math.ceil(rest.length / sw), hrs = Math.round(days / 7 * S.hrs), rows = []; let k = 0;
      for (let w = 0; w < wks; w++) { const a = new Date(today().getTime()); a.setDate(a.getDate() + w * 7); const L = rest.slice(k, k + per); k += per; rows.push([a, L.length ? L.map(l => `<a href="#l-${l.id}">${l.t}</a>`).join(', ') + ', with the questions of each lesson' : w === wks - 1 ? '<a href="#exam">Full exam</a>, plus a review of mistakes and cards' : '<a href="#practice">Practice on your weakest unit</a> and <a href="#exam">short exam</a>']); }
      out = `<p style="margin-top:18px"><b>${days} days left.</b> At ${S.hrs} hours a week you will study about ${hrs} hours. ${hrs < 50 ? `IMA suggests about 50, so you need ${Math.ceil(50 / (days / 7))} hours a week if you are starting from zero.` : 'That covers the 50 hours IMA suggests.'}</p><table class="tb"><tr><th>Week of</th><th>To do</th></tr>${rows.slice(0, 30).map(r => `<tr><td style="white-space:nowrap">${r[0].toLocaleDateString(DL, { day: 'numeric', month: 'long' })}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
    } else out = `<p style="margin-top:18px">${d ? 'That date has passed. Pick a later one.' : 'Pick your exam date and the lessons will be spread over the weeks.'}</p>`;
    app.innerHTML = `<div class="w pad"><h1>My plan</h1><p><a href="#sprint">Want a day-by-day plan instead of a weekly one?</a></p>${S.diag ? '<p class="mut">Lessons are ordered by your level test, weakest first.</p>' : ''}<div class="res">${[['Lessons finished', `${dn} / ${LES.length}`], ['Questions answered', tq], ['Accuracy', acc('') ? acc('').p + '%' : 'Not yet'], ['Exam attempts', S.ex.length]].map(x => `<div><small>${x[0]}</small><b><bdi>${x[1]}</bdi></b></div>`).join('')}</div>
    <div class="fld sec" style="max-width:520px"><label for="dt">Exam date<input type="date" id="dt" value="${esc(S.date)}"></label><label for="hr">Hours a week<input type="number" id="hr" min="1" max="60" value="${+S.hrs}"></label></div>${out}
    <section class="sec"><h2>Your level in each lesson</h2><div class="scroll"><table class="tb"><tr><th>Lesson</th><th>Solved</th><th>Accuracy</th><th></th></tr>${LES.map(l => { const c = acc(l.id + '.'), k = ALL.filter(q => q.l === l.id && S.q[q.id]).length; return `<tr><td><a href="#l-${l.id}">${l.t}</a></td><td><bdi>${k} / ${nOf(l.id)}</bdi></td><td>${heat(c ? c.p : null)}</td><td><button data-tr="${l.id}" style="padding:4px 12px">10 questions</button></td></tr>`; }).join('')}</table></div></section>
    <section class="sec" style="max-width:720px"><h2>Send your report to your supervisor</h2><p class="mut">The report has your name, finished lessons, accuracy in each unit, and latest exams. Nothing is sent by itself.</p><label for="nm">Your name</label><div class="fld"><input id="nm" maxlength="60" autocomplete="name" value="${esc(S.name)}"></div><div class="row" style="margin-top:12px"><a class="btn pri" id="wa" target="_blank" rel="noopener">Send it on WhatsApp</a><button id="cp">Copy the report</button></div><details style="margin-top:12px"><summary>See what will be sent</summary><p class="msg" id="ms"></p></details></section>
    ${SITE ? '<section class="sec"><h2>Move your progress to another device</h2><p class="mut">Download a copy here and open it on the other device. There is no account, and nothing is sent to a server.</p><div class="row"><button id="bk">Download a copy</button><label class="btn" for="bi">Open a saved copy</label><input type="file" id="bi" class="sr" accept=".json,application/json"></div><p id="bm" role="status"></p></section>' : ''}
    <div class="row sec"><button id="rs">Erase all my progress</button><small class="mut">${remote ? 'Your progress is saved to your account and appears on all your devices.' : 'Your progress is saved in this browser.'}</small></div></div>`;
    const upd = () => { const t = report(S.name || 'Student'); $('#ms').textContent = t; $('#wa').href = WA + encodeURIComponent(t); }; upd();
    $('#nm').oninput = e => { S.name = e.target.value.trim(); save(); upd(); }; $('#cp').onclick = e => copy(report(S.name || 'Student'), e.target);
    app.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => start(pick(shuf(ALL.filter(q => q.l === b.dataset.tr)).sort((x, y) => (S.q[x.id]?.[2] || 0) - (S.q[y.id]?.[2] || 0)), 10).map(ent), 'practice'));
    $('#dt').onchange = e => { S.date = e.target.value; save(); P.plan(); }; $('#hr').onchange = e => { S.hrs = Math.min(60, Math.max(1, +e.target.value || 6)); save(); P.plan(); };
    if (SITE) {
      $('#bk').onclick = () => { const u = URL.createObjectURL(new Blob([packed()], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = 'fmaa-progress.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
      $('#bi').onchange = async ev => { try { const o = JSON.parse(await ev.target.files[0].text()); if (!o || typeof o.done !== 'object' || typeof o.q !== 'object') throw 0; merge(o); save(); P.plan(); $('#bm').textContent = 'Progress was added to this device.'; } catch { $('#bm').textContent = 'This file is not a valid progress copy.'; } };
    }
    $('#rs').onclick = () => ask('Erase your progress?', 'Lessons, results, and cards will be erased and cannot be restored.', 'Erase', () => { const { stu, sd, lang, name } = S; S = { ...JSON.parse(JSON.stringify(blank)), stu, sd, lang, name }; save(); P.plan(); });
  }
};
let lab = null, cur = '';
function finish() { const s = S.ses; if (!s || s.done) return; s.done = true; const n = s.qs.length; if (s.kind === 'diag') { const r = {}; LES.forEach(l => r[l.id] = 0); s.qs.forEach((e, i) => { const k = correct(s, i); if (s.ans[i] != null) { slip(s, i, (s.tm || {})[i]); mark(e, k); } if (k) r[e.id.split('.')[0]]++; }); S.diag = { t: Date.now(), r }; }
  if (s.kind === 'exam') { s.qs.forEach((e, i) => { slip(s, i, (s.tm || {})[i]); mark(e, correct(s, i)); }); S.ex.push({ t: Date.now(), ...(s.u ? { u: s.u } : {}), ...(s.f != null ? { f: s.f } : {}), n, r: s.qs.filter((_, i) => correct(s, i)).length }); } save(); $('#dlg').open && $('#dlg').close(); location.hash === '#session' ? route() : location.hash = 'session'; }
function tick() { const s = S.ses, c = $('#clk'); if (!s || s.done || s.kind === 'practice') return; const L = Math.max(0, Math.round((s.end - Date.now()) / 1000)); if (!L && cur === 'session') return finish(); if (c) { c.textContent = `${Math.floor(L / 3600)}:${String(Math.floor(L / 60) % 60).padStart(2, '0')}:${String(L % 60).padStart(2, '0')}`; c.classList.toggle('low', L < 300); } }
setInterval(() => { tick(); if (cur !== 'session' && !$('#live').hidden) liveBar(); }, 1000);
let navOn = 'home';
function nav() {
  const g = NAV.find(n => n[0] === navOn || n[2].some(x => x[0] === navOn)), sb = cur === 'session' || !g ? [] : g[2].filter(x => x[0] !== 'students' || owner || navOn === 'students' || Object.keys(S.stu).length);
  $('#nav').innerHTML = NAV.map(n => `<a href="#${n[0]}" ${n === g ? 'aria-current="page"' : ''}>${n[1]}</a>`).join('');
  $('#sub').hidden = sb.length < 2; $('#sub').innerHTML = `<div class="w">${sb.map(x => `<a href="#${x[0]}" ${x[0] === navOn ? 'aria-current="page"' : ''}>${x[1]}</a>`).join('')}</div>`; liveBar();
}
/* an open exam stays reachable from every page */
const clock = t => { const L = Math.max(0, Math.round((t - Date.now()) / 1000)); return `${Math.floor(L / 3600)}:${String(Math.floor(L / 60) % 60).padStart(2, '0')}:${String(L % 60).padStart(2, '0')}`; };
function liveBar() { const L = liveEx(), b = $('#live'); b.hidden = !L || cur === 'session'; if (!b.hidden) b.innerHTML = `<div class="w"><span>${L.end > Date.now() ? `You have an open test, time left <bdi>${clock(L.end)}</bdi>` : 'The test time is over'}</span><button data-rs="e">${L.end > Date.now() ? 'Go back to it' : 'See the result'}</button></div>`; }
const pos = {}; let last = null, tapped = 0;
try { history.scrollRestoration = 'manual'; } catch {}
document.addEventListener('click', e => {
  tapped = Date.now(); const r = e.target.closest('[data-rs]'); if (r) return resume(r.dataset.rs);
  const l = e.target.closest('a[href^="#"]'); if (l && l.getAttribute('href').length > 1 && l.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
}, true);
/* the same site open in two browser tabs: take the other tab's progress instead of overwriting it */
addEventListener('storage', e => { if (e.key !== KEY || !e.newValue) return; try { const o = JSON.parse(e.newValue); merge(o); if (o.sp) S.sp = o.sp; if (cur !== 'session') { S.ses = o.ses; S.park = o.park; } liveBar(); } catch {} });
function route() {
  player?.hush(); if (player) player.on = false; player = null; lab = null;
  const h = location.hash.slice(1), m = h.match(/^(l|s|v|c)-(\w+)$/);
  cur = m ? (m[1] === 'v' ? 'videos' : m[1] === 'c' ? 'cases' : 'lessons') : P[h] && !['lesson', 'result', 'solve', 'unit'].includes(h) ? h : 'home'; navOn = cur === 'session' ? (S.ses && S.ses.kind !== 'practice' ? 'exam' : 'practice') : cur;
  if (last != null) pos[last] = scrollY; const back = last != null && Date.now() - tapped > 700 ? pos[h] : 0; last = h;
  nav();
  scrollTo(0, 0);
  if (m && m[1] === 'l' && byId[m[2]]) P.lesson(m[2]); else if (m && m[1] === 'v' && SOLVE.some(v => v.id === m[2])) P.solve(m[2]); else if (m && m[1] === 'v') P.videos(); else if (m && m[1] === 'c') P.cases(CASES[m[2]] ? +m[2] : null); else if (m && dom(m[2])) P.unit(dom(m[2]).id); else if (m) P.lessons(); else P[cur]();
  if (back) scrollTo(0, back);
}
if (SITE) document.addEventListener('click', e => {
  const l = e.target.closest('[data-yt]'); if (!l || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); if (player?.on) player.pause();
  const id = l.dataset.yt, d = $('#dlg'), src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
  if (/^#l-/.test(location.hash) && $('#pv')) {
    const pv = $('#pv'), les = byId[location.hash.slice(3)]; pv.parentNode.querySelector('.vo')?.remove(); player = null; pv.className = 'ytf'; pv.onclick = null; document.querySelectorAll('.yt .now').forEach(x => x.className = ''); l.closest('li').className = 'now';
    pv.innerHTML = `<iframe src="${src}" title="${esc(l.textContent)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p><b>${esc(l.textContent)}</b></p><div class="row"><button id="bkv">Back to the site video</button><a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">Open it on YouTube</a></div>`;
    $('#bkv').onclick = () => { document.querySelectorAll('.yt .now').forEach(x => x.className = ''); pv.innerHTML = ''; player = new Player(pv, les); };
    pv.scrollIntoView({ block: 'center' }); return;
  }
  d.className = 'yd';
  d.innerHTML = `<iframe src="${src}" title="${esc(l.textContent)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p>${esc(l.textContent)}</p><div class="row"><button class="pri" id="dx">Close</button><a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">Open it on YouTube</a></div>`;
  d.showModal(); $('#dx').onclick = () => { d.innerHTML = ''; d.close(); }; d.onclose = () => { d.innerHTML = ''; d.className = ''; d.onclose = null; };
});
addEventListener('hashchange', route); addEventListener('resize', () => lab?.());
addEventListener('keydown', e => {
  if (cur !== 'session' || $('#dlg').open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if ('1234'.includes(e.key)) $(`[data-k="${e.key - 1}"]:not(:disabled)`)?.click(); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') $('#nx')?.click();
});
if (SITE) {
  const th = $('#th'), dark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches, lab = () => th.textContent = dark() ? 'Light' : 'Dark';
  lab(); th.onclick = () => { const t = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('fmaa-theme', t); } catch {} lab(); };
  const lx = $('#lgx'), lh = lx.getAttribute('href'); lx.onclick = () => { if (player?.on) player.pause(); lx.href = lh + location.hash; try { localStorage.setItem('fmaa-ui', LANG === 'en' ? 'ar' : 'en'); } catch {} };
  const ib = $('#ins'); let ev = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; ib.hidden = false; }); ib.onclick = () => { ev?.prompt(); ib.hidden = true; }; addEventListener('appinstalled', () => ib.hidden = true);
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register(BASE + 'sw.js').catch(() => {});
}
route();
}
