{
const $ = s => document.querySelector(s), app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt() + ';');
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3l15 9-15 9z"/></svg>';
const byId = Object.fromEntries(LES.map(l => [l.id, l])), dom = id => DOM.find(d => d.id === id[0]);
/* SITE: the copy that runs on ledgerflow-uae.github.io, where embeds, printing, downloads and installing are allowed */
const SITE = !!window.LF_SITE, BASE = window.LF_BASE || '', WA = 'https://wa.me/971565625029?text=';
const NAV = [['home', 'الرئيسية', [['home', 'الرئيسية'], ['begin', 'ابدأ من هنا'], ['feedback', 'قول رأيك']]], ['lessons', 'الوحدات', [['lessons', 'الوحدات والدروس'], ['videos', 'مكتبة الفيديو']]], ['practice', 'التدريب', [['practice', 'تدريب حر'], ['errors', 'أخطائي'], ['cases', 'الحالات'], ['journal', 'القيود'], ['cards', 'البطاقات']]], ['exam', 'الامتحان', []], ['sheet', 'المراجع', [['sum', 'ملخص الوحدة'], ['sheet', 'المعادلات'], ['lab', 'المعمل'], ['search', 'بحث']]], ['level', 'مستواي', [['level', 'المستوى والإنجاز'], ['los', 'الطريق لـ100'], ['cert', 'شهادة الإتمام'], ['plan', 'الأسبوعية'], ['sprint', 'يوم بيوم'], ['students', 'الطلبة']]]];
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
  J: d => `<div class="ta"><h4>${d[0]}</h4><div><div><em>Debit مدين</em>${d[1].map((x, i) => `<p class="a" style="--i:${i + 1}"><span>${x[0]}</span><b>${x[1]}</b></p>`).join('')}</div><div><em>Credit دائن</em>${d[2].map((x, i) => `<p class="a" style="--i:${i + 3}"><span>${x[0]}</span><b>${x[1]}</b></p>`).join('')}</div></div></div>`,
  G: d => `<svg viewBox="0 0 400 215" direction="ltr" font-size="13" fill="#fff" font-weight="500"><path d="M40 10V185H385" stroke="#8fc3dc" fill="none" stroke-width="2"/><path class="dr" style="--i:1" pathLength="1" d="M40 185L370 20" stroke="#fff" stroke-width="4" fill="none"/><path class="dr" style="--i:3" pathLength="1" d="M40 135L370 70" stroke="#f97355" stroke-width="4" fill="none"/><g class="a" style="--i:5"><circle cx="205" cy="102.5" r="8" fill="#ffe4dc" stroke="#f97355" stroke-width="3"/><path d="M205 112V185" stroke="#a5efe2" stroke-dasharray="4 4"/><text x="205" y="205" text-anchor="middle" font-size="15" font-weight="700">${d[1]}</text></g><text x="355" y="16" text-anchor="end" class="a" style="--i:2">Revenue</text><text x="372" y="92" text-anchor="end" class="a" fill="#ffc2b3" style="--i:4">Total cost</text><text x="46" y="106" class="a" style="--i:3.5" fill="#ffc2b3">Fixed 40,000</text></svg>`,
  X: d => `<svg viewBox="0 0 400 215" direction="ltr" fill="#fff" font-weight="700" font-size="17" text-anchor="middle"><path class="dr" style="--i:0" pathLength="1" d="M200 40L320 175H80Z" fill="none" stroke="#f97355" stroke-width="7" stroke-linejoin="round"/><text x="200" y="26" class="a" style="--i:2">${d[0]}</text><text x="85" y="202" class="a" style="--i:3">${d[1]}</text><text x="315" y="202" class="a" style="--i:4">${d[2]}</text><text x="200" y="135" class="a" style="--i:5" fill="#a5efe2" font-size="22">Fraud</text></svg>`
};
let player = null, sound = !S.mute, rate = S.rate || 1;
class Player {
  constructor(el, l, start = 0) {
    this.el = el; this.l = l; this.i = start; this.on = false; this.tok = 0; this.fresh = true; this.T = typeof AUD !== 'undefined' && AUD[l.id]?.t;
    el.className = 'pl';
    el.innerHTML = `<div class="stage"><div class="sc"></div><div class="endc" hidden><b>الفيديو خلص</b><div>${this.after()}</div></div><button class="big" aria-label="شغل الفيديو"><span>${PLAY}</span></button></div><p class="cap" aria-live="off"></p><div class="seg">${l.v.map((_, i) => `<button data-i="${i}" aria-label="المشهد ${i + 1}"><i></i></button>`).join('')}</div><div class="ctl"><button class="go">شغل</button><button data-c="prev">السابق</button><button data-c="next">التالي</button>${this.T ? '<bdi class="tm" dir="ltr"></bdi>' : ''}<button data-c="snd" class="sp"></button><button data-c="rate"></button><button data-c="full">ملء الشاشة</button></div>${this.T ? `<p class="vo">الصوت مولّد بالكمبيوتر.</p>` : SITE ? '<div class="vo"></div>' : ''}<details class="tx"><summary>اقرأ كلام الفيديو</summary><ol>${l.v.map((s, i) => `<li><button data-i="${i}">${esc(s[0])}</button></li>`).join('')}</ol></details>`;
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
    q('.big').hidden = !this.fresh; q('.go').textContent = this.on ? 'وقف' : this.end ? 'من الأول' : 'شغل';
    q('[data-c=snd]').textContent = sound ? 'الصوت شغال' : 'الصوت مقفول'; q('[data-c=rate]').innerHTML = `<bdi dir="ltr">${rate}x</bdi>`; q('[data-c=rate]').setAttribute('aria-label', 'السرعة ' + rate);
    this.el.querySelectorAll('.seg button').forEach((b, i) => b.className = i < this.i || this.end ? 'd' : i === this.i ? 'n' : '');
  }
  /* what to do once the video is over */
  after() {
    const l = this.l, L = l.q ? SOLVE : LES, n = L[L.indexOf(l) + 1];
    return (l.q ? `<a class="btn pri" href="#l-${l.l}">أسئلة الدرس</a>` : '<button class="pri" data-c="qs">حل أسئلة الدرس</button>') + (n ? `<a class="btn" href="#${l.q ? 'v' : 'l'}-${n.id}">${l.q ? 'المسألة الجاية' : 'الدرس الجاي'}</a>` : '');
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
      a.onended = () => { if (this.on) this.fin(); }; a.onerror = () => { if (this.a !== a) return; this.a = null; this.bad = (this.bad || 0) + 1; if (this.bad > 2) { this.T = null; const b = this.el.querySelector('.vo'); if (b) b.textContent = 'ملف الصوت ماتحملش، فالفيديو شغال بالكلام المكتوب.'; } if (this.on) this.tm = setTimeout(() => this.run(), 800); };
    }
    this.draw(); this.ui(); this.a.muted = !sound; this.a.playbackRate = rate; this.a.play().catch(e => { if (e.name === 'NotAllowedError') this.pause(); });
  }
  fin() { this.on = false; this.end = true; this.ui(); if (!S.done[this.l.id]) { S.done[this.l.id] = Date.now(); save(); const b = $('#dn'); if (b) b.textContent = 'الدرس خلص'; } }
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
const view = e => { const q = getQ(e), a = S.lang === 'ar' && ar(e, q); return a ? { ...q, ...a, ar: true } : q; };
const bd = s => esc(s).replace(/\$?\(?\d[\d,.]*\d\)?%?|\$?\d%?|\$\(\d[\d,]*\)/g, x => `<bdi dir="ltr">${x}</bdi>`);
const txt = (q, s) => q.ar ? bd(s) : esc(s);
const langBtn = () => `<button class="lg" ${S.lang === 'ar' ? 'lang="en" dir="ltr"' : ''}>${S.lang === 'ar' ? 'Questions in English' : 'الأسئلة بالعربي'}</button>`;
const wireLang = () => app.querySelectorAll('.lg').forEach(b => b.onclick = () => { S.lang = S.lang === 'ar' ? 'en' : 'ar'; save(); const y = scrollY; P[cur === 'session' && S.ses?.done ? 'result' : cur](); scrollTo(0, y); });
/* EVERY keeps retired questions readable (bookmarks, old attempts); ALL is what new sessions draw from */
const EVERY = LES.flatMap(l => BANK[l.id].map((q, i) => ({ id: l.id + '.' + i, l: l.id }))), ALL = EVERY.filter(q => !RET.has(q.id)), nOf = l => ALL.filter(q => q.l === l).length;
/* official learning outcome of a question */
const loI = Object.fromEntries(LOS.map((x, i) => [x[0], i])), LN = LANG === 'en' ? 1 : 2, loOf = e => e.f ? LOS[loI[FIN[e.f[0]][e.f[1]].lo]] : e.id ? LOS[LM[e.id.split('.')[0]][+e.id.split('.')[1]]] : null;
/* first n of a list, never two versions of one problem, and at most `cap` per outcome while others are left */
const pick = (Q, n, cap = 9) => { if (n < 1) return []; const F = new Set(), C = {}, out = [], rest = []; for (const q of Q) { const f = FAM[q.id], o = loOf(q)?.[0]; if (f && F.has(f)) continue; if (C[o] >= cap) { rest.push(q); continue; } if (f) F.add(f); C[o] = (C[o] || 0) + 1; out.push(q); if (out.length === n) return out; } for (const q of rest) { const f = FAM[q.id]; if (out.length === n) break; if (f && F.has(f)) continue; if (f) F.add(f); out.push(q); } return out; };
const finQ = ([k, i]) => { const f = FIN[k][i], n = LANG === 'en' ? 1 : 0; return { l: f.l, stem: f.en[0], opts: f.en.slice(1), why: f.why[n], no: f.no ? f.no[n] : [] }; };
const fname = k => `الامتحان النهائي ${k + 1}`, qid = e => e.id || (e.f ? `${fname(e.f[0])}، رقم ${e.f[1] + 1}` : 'أرقام متغيرة');
const getQ = e => e.f ? finQ(e.f) : e.c ? { l: e.c.l, stem: e.c.en, opts: e.c.v.map(v => CF[e.c.f](v)), why: e.c.why, no: [], tb: e.c.rows } : e.g ? { l: e.g[0], stem: e.g[1], opts: e.g.slice(2, 6), why: e.g[6], no: e.g[7] || [] } : (q => ({ l: e.id.split('.')[0], stem: q[0], opts: q.slice(1, 5), why: q[5], no: q[6] || [] }))(BANK[e.id.split('.')[0]][+e.id.split('.')[1]]);
const ent = x => ({ ...x, o: shuf([0, 1, 2, 3]) });
const makeG = f => { for (let k = 0; k < 60; k++) { const g = f(); if (new Set(g.slice(2, 6)).size === 4) return ent({ g: [...g, GWHY[GEN.indexOf(f)]] }); } };
const gens = p => GEN.map(f => [f, f()[0]]).filter(x => x[1].startsWith(p));
const acc = p => { let r = 0, n = 0; for (const k in S.q) if (k.startsWith(p)) { r += S.q[k][0]; n += S.q[k][0] + S.q[k][1]; } return n ? { p: Math.round(r / n * 100), n } : null; };
const dkey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`;
let lvT = 0;
/* level: the share of questions whose latest answer is right, weighted like the exam. How sure it is depends on how much was answered */
const LVN = [[85, 'جاهز للامتحان'], [75, 'متقدم'], [60, 'متوسط'], [40, 'بيتأسس'], [0, 'مبتدئ']], lvn = s => LVN.find(x => s >= x[0])[1];
function level() {
  const U = DOM.map(d => { let r = 0, n = 0; for (const k in S.q) if (k[0] === d.id && S.q[k][3] != null) { n++; r += S.q[k][3]; } return { d, r, n, p: n ? Math.round(r / n * 100) : null }; }), A = U.filter(u => u.n), n = sum(U.map(u => u.n)); if (!n) return null;
  const L = LES.map(l => Object.keys(S.q).filter(k => k.startsWith(l.id + '.')).length), c = n >= 200 && Math.min(...L) >= 6 ? 2 : n >= 60 && L.filter(x => x > 1).length >= 15 ? 1 : 0;
  return { s: Math.round(100 * sum(A.map(u => u.r / u.n * u.d.w)) / sum(A.map(u => u.d.w))), U, n, c };
}
/* achievement: how much of the course is finished, whatever the score */
function achieve() {
  const best = f => Math.max(0, ...S.ex.filter(f).map(e => e.r / e.n * 100)), ue = DOM.filter(d => best(e => e.u === d.id) >= 75).length, full = best(e => !e.u && e.n >= 80), cs = Object.values(S.cs).filter(x => x >= 4).length, dn = LES.filter(l => S.done[l.id]).length, ok = okn(ALL), je = Object.keys(S.je).length;
  const R = [['الدروس', dn, LES.length, 30, 'lessons'], ['أسئلة جاوبتها صح', ok, ALL.length, 30, 'practice'], ['امتحانات الوحدات بـ75% أو أكتر', ue, DOM.length, 15, 'exam'], ['حالات بنتيجة 4 من 5 أو أكتر', cs, CASES.length, 10, 'cases'], ['قيود اتحلت', je, JE.length, 10, 'journal'], ['امتحان كامل بـ75% أو أكتر', full >= 75 ? 1 : 0, 1, 5, 'exam']];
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
const CAU = { r: ['استعجال', 'جاوبت أسرع من الوقت اللي السؤال محتاجه. اقرأ آخر سطر في السؤال مرتين قبل ما تختار.'], c: ['قانون أو خطوة حساب', 'اكتب القانون الأول على ورقة، وبعدين عوض بالأرقام. راجع صفحة المعادلات.'], d: ['خلط بين مصطلحين', 'قارن المصطلحين جنب بعض: إيه الفرق اللي بيخليك تختار ده مش ده؟'], i: ['الفكرة مش واضحة', 'ارجع لفيديو الدرس الأول، وبعدين حل أسئلة المخرج.'] };
/* the lesson that teaches an outcome is the one that holds most of its questions */
const loQ = LOS.map(() => []); ALL.forEach(q => { const i = LM[q.l][+q.id.split('.')[1]]; if (loQ[i]) loQ[i].push(q); });
const loL = loQ.map(Q => { const c = {}; Q.forEach(q => c[q.l] = (c[q.l] || 0) + 1); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; });
const loSt = i => { const Q = loQ[i], k = okn(Q), t = Math.min(3, Q.length); return { x: LOS[i], i, Q, k, t, a: Q.filter(q => S.q[q.id]).length, d: k >= t, off: LOS[i][0].split('.').length === 3 }; };
const loGo = (i, from) => start(shuf(pick(shuf(loQ[i]).sort((a, b) => (S.q[a.id]?.[3] ?? -1) - (S.q[b.id]?.[3] ?? -1) || (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0)), 5)).map(ent), 'practice', 0, { from });
const loRow = (r, les) => `<li class="${r.d ? 'y' : ''}"><span><bdi>${r.x[0]}</bdi> ${esc(r.x[LN])}</span><small>${r.d ? 'تم' : `<bdi>${r.k} / ${r.t}</bdi>`}</small>${les ? `<a class="btn" href="#l-${loL[r.i]}">الدرس</a>` : ''}<button data-lo="${r.i}" aria-label="تدريب ${r.x[0]}">تدريب</button></li>`;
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
const STG = [['b', 'أساسيات', 'تعريفات وتصنيف سريع، علشان تثبت المصطلحات.'], ['p', 'تطبيق', 'أسئلة مباشرة ومسائل قصيرة على الدرس.'], ['x', 'نمط الامتحان', 'سيناريوهات وبيانات شركات بأسلوب أسئلة الامتحان.']];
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
const rep = (id, t) => SITE ? ` <a class="rp" target="_blank" rel="noopener" href="${esc(WA + encodeURIComponent(`بلاغ عن غلطة في أكاديمية FMAA\nالمكان: ${id}\n${t.slice(0, 500)}\nالمشكلة: `))}">بلّغ عن غلطة</a>` : '';
/* sprint: a day-by-day plan up to the exam day. Lessons first, then cases, entries and drills, mock exams near the end */
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, dayAt = (s, n) => { const d = new Date(s + 'T00:00'); d.setDate(d.getDate() + n); return d; }, gap = (a, b) => Math.round((new Date(b + 'T00:00') - new Date(a + 'T00:00')) / 864e5);
const mkSp = e => { S.sp = { s: iso(new Date()), e, o: LES.filter(l => !S.done[l.id]).sort((a, b) => S.diag ? S.diag.r[a.id] - S.diag.r[b.id] : 0).map(l => l.id), d: {} }; save(); };
function sprint(sp) {
  const n = gap(sp.s, sp.e), O = sp.o.map(id => byId[id]), work = n - 1, ld = O.length ? Math.min(O.length, Math.max(1, Math.round(work * .6))) : 0, rd = work - ld, mk = Math.min(4, Math.max(1, Math.floor(rd / 2))), D = [];
  for (let i = 0; i < ld; i++) D.push(O.slice(Math.round(i * O.length / ld), Math.round((i + 1) * O.length / ld)).map(l => ({ t: `الدرس ${lno(l.id)}: ${l.t}، ومراحل أسئلته`, h: '#l-' + l.id, l: l.id })).concat((i + 1) % 3 === 0 ? [{ t: 'راجع الأسئلة المستحقة و20 بطاقة', h: '#cards' }] : []));
  let c = 0, d = 0, j = 0; for (let i = 0; i < rd; i++) {
    const left = rd - 1 - i;
    if (left % 2 === 0 && left / 2 < mk) D.push([{ t: 'امتحان كامل 80 سؤال في ساعتين', h: '#exam' }, { t: 'اقرأ شرح كل سؤال غلط', h: '#practice' }]);
    else { const L = [0, 1].map(() => c++ % CASES.length), dm = DOM[d++ % DOM.length]; D.push([...L.map(k => ({ t: 'حالة: ' + CASES[k].t, h: '#c-' + k })), { t: `20 سؤال على قسم ${dm.ar}`, h: '#practice' }, ...(j < JE.length ? [{ t: `10 قيود من مدرب القيود`, h: '#journal' }] : [])]); j += 10; }
  }
  D.push([{ t: 'اقرأ ورقة المعادلات والبطاقات الصعبة بس', h: '#sheet' }, { t: 'جهز الهوية الأصلية السارية، واعرف طريق المركز، ونام بدري', h: '' }]);
  return D;
}
const JAN = ['2027-01-18', '2027-01-27'];
let cse = null, calcOn = false, calcV = '';
function calc() {
  const b = $('#ca'); if (!b) return; b.hidden = !calcOn; if (!calcOn) return;
  b.innerHTML = `<output>${esc(calcV || '0')}</output><div>${['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', '.', '=', '+', '(', ')', '√', 'C'].map(k => `<button data-c="${k}">${k}</button>`).join('')}</div>`;
  b.querySelectorAll('button').forEach(x => x.onclick = () => {
    const k = x.dataset.c; if (k === 'C') calcV = ''; else if (k === '=' || k === '√') { const v = arith(calcV); calcV = v == null || (k === '√' && v < 0) ? 'خطأ' : String(+(k === '√' ? Math.sqrt(v) : v).toFixed(6)); } else calcV = (calcV === 'خطأ' ? '' : calcV) + k; calc();
  });
}
function arith(t) { /* small parser: + − × ÷ and brackets */
  const T = t.match(/\d+\.?\d*|\.\d+|[-+−×÷()]/g) || []; let i = 0;
  const f = () => { const x = T[i++]; if (x === '-' || x === '−') return -f(); if (x === '(') { const v = e(); if (T[i++] !== ')') throw 0; return v; } if (x == null || isNaN(x)) throw 0; return +x; }, m = () => { let v = f(); while (T[i] === '×' || T[i] === '÷') { const o = T[i++], w = f(); v = o === '×' ? v * w : v / w; } return v; }, e = () => { let v = m(); while ('+−-'.includes(T[i] || '?')) { const o = T[i++], w = m(); v = o === '+' ? v + w : v - w; } return v; };
  try { const v = e(); return i === T.length && Number.isFinite(v) ? v : null; } catch { return null; }
}
function ask(t, body, yes, fn) { const d = $('#dlg'); d.innerHTML = `<h2>${t}</h2><p>${body}</p><div class="row"><button class="pri" id="dy">${yes}</button><button id="dx">رجوع</button></div>`; d.showModal(); $('#dx').onclick = () => d.close(); $('#dy').onclick = () => { d.close(); fn(); }; }

/* ---------- parts ---------- */
const yl = v => v.map(([t, id]) => `<li><a href="https://www.youtube.com/${id.length > 11 ? 'playlist?list=' : 'watch?v='}${id}" target="_blank" rel="noopener" data-yt="${id}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 5h20v14H2zm8 3v8l6-4z" fill-rule="evenodd"/></svg><span><bdi>${t}</bdi></span></a></li>`).join('');
const lrow = l => `<a href="#l-${l.id}"><i class="pg ${S.done[l.id] ? 'y' : ''}">${S.done[l.id] ? '<svg viewBox="0 0 24 24"><path d="M9 20L2 13l3-3 4 4L19 4l3 3z"/></svg>' : PLAY}</i><span><b><bdi>${lno(l.id)}</bdi> ${l.t}</b><small><bdi>${l.e}</bdi></small></span></a>`;
const vgrid = v => SITE ? `<ul class="vg">${v.map(([t, id]) => `<li><a href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener" data-yt="${id}"><span class="th"><img src="https://i.ytimg.com/vi/${id}/mqdefault.jpg" alt="" loading="lazy"><i>${PLAY}</i></span><bdi>${t}</bdi></a></li>`).join('')}</ul>` : `<ul class="yt">${yl(v)}</ul>`;
const nextL = () => LES.find(l => !S.done[l.id]) || LES[0];
const tutor = (id, ph) => SITE ? `<div class="ask"><h3>اسأل على واتساب</h3><label class="mut" for="${id}">${ph}</label><textarea id="${id}" rows="2"></textarea><div class="row" style="margin-top:8px"><a class="btn" id="${id}b" target="_blank" rel="noopener">ابعت السؤال لـ LedgerFlow</a></div></div>` : `<div class="ask" ${sample ? '' : 'hidden'}><h3>اسأل المدرس</h3><label class="mut" for="${id}">${ph}</label><textarea id="${id}" rows="2"></textarea><div class="row" style="margin-top:8px"><button id="${id}b">اسأل</button><small class="mut">الإجابة من Claude، وبتستهلك من رصيد حسابك.</small></div><div class="ans" id="${id}a" hidden></div></div>`;
function wireTutor(id, ctx) {
  if (SITE) { const t = $('#' + id), b = $('#' + id + 'b'); if (!t) return; const f = () => b.href = WA + encodeURIComponent(`سؤال في FMAA: ${ctx().split('\n')[0]}\n\n${t.value.trim()}`); t.oninput = f; return f(); }
  const b = $('#' + id + 'b'); if (!b) return;
  b.onclick = async () => {
    const q = $('#' + id).value.trim(), a = $('#' + id + 'a'); if (!q || !sample) return; b.disabled = true; a.hidden = false; a.textContent = 'ثواني...';
    try { const r = await sample(`You tutor a candidate for the IMA FMAA exam. Answer in simple Egyptian Arabic, keep accounting terms in English, plain text without markdown, under 150 words, with a small numeric example when useful. Context:\n${ctx()}\n\nQuestion: ${q}`, { onText: ({ text }) => a.textContent = text }); a.textContent = r.text; }
    catch (e) { a.textContent = e?.code === 'rate_limited' ? 'وصلت للحد المؤقت. جرب بعد شوية.' : 'الإجابة ماوصلتش. جرب تاني.'; } b.disabled = false;
  };
}

const vrow = v => `<a href="#v-${v.id}"><i class="pg ${S.done[v.id] ? 'y' : ''}">${PLAY}</i><span><b>${v.t}</b><small>${byId[v.l].t}، حوالي ${mins(v)} دقيقة</small></span></a>`;
/* ---------- student reports: made on the student's side, sent by them, pasted by the teacher ---------- */
async function copy(t, b) { const o = b.textContent; try { await navigator.clipboard.writeText(t); b.textContent = 'اتنسخ'; } catch { b.textContent = 'النسخ مش متاح هنا'; } setTimeout(() => b.textContent = o, 1800); }
function report(name) {
  const a = {}; DOM.forEach(d => { let r = 0, n = 0; for (const k in S.q) if (k[0] === d.id) { r += S.q[k][0]; n += S.q[k][0] + S.q[k][1]; } a[d.id] = [r, n]; });
  const wl = LES.map(l => [l.id, acc(l.id + '.')]).filter(x => x[1] && x[1].n > 2 && x[1].p < 75).sort((x, y) => x[1].p - y[1].p).slice(0, 3).map(x => x[0]);
  const R = { n: name.slice(0, 60), t: Date.now(), d: LES.filter(l => S.done[l.id]).length, a, x: S.ex.slice(-5).map(e => [e.t, e.r, e.n]), w: wl, e: S.date }, all = acc(''), x = S.ex[S.ex.length - 1];
  const code = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(R)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  return `تقرير FMAA: ${R.n}\nالدروس: ${R.d} من ${LES.length}\nالدقة: ${all ? all.p + '%' : 'لسه'}\nآخر امتحان: ${x ? Math.round(x.r / x.n * 100) + '% من ' + x.n + ' سؤال' : 'لسه'}\n\nكود المتابعة (سيبه زي ما هو):\nFMAA1:${code}`;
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
const heat = v => v == null ? '<span class="ht z">لسه</span>' : `<span class="ht ${v >= 75 ? 'g' : v >= 60 ? 'm' : 'l'}">${v}%</span>`;
const DEMO = () => { const t = Date.now(), k = 864e5; return { 'سارة (مثال)': [{ n: 'سارة (مثال)', t: t - k, d: 16, a: { a: [52, 60], b: [44, 55], c: [36, 44], d: [30, 41], e: [20, 22] }, x: [[t - 9 * k, 54, 80], [t - k, 65, 80]], w: ['d3'], e: '' }], 'كريم (مثال)': [{ n: 'كريم (مثال)', t: t - 11 * k, d: 5, a: { a: [22, 34], b: [9, 20], c: [0, 0], d: [0, 0], e: [6, 8] }, x: [[t - 11 * k, 10, 20]], w: ['b4', 'a5'], e: '' }] }; };
/* ---------- pages ---------- */
const P = {
  home() {
    const n = nextL(), dn = LES.filter(l => S.done[l.id]).length;
    const du = due().length;
    app.innerHTML = `${du ? `<div class="due"><div class="w"><b>مراجعة النهاردة: ${du === 1 ? 'سؤال واحد' : du === 2 ? 'سؤالين' : du + (du < 11 ? ' أسئلة' : ' سؤال')}</b><button id="dr">راجعهم دلوقتي</button></div></div>` : ''}<div class="hero"><div class="w"><div><h1>ذاكر FMAA بالفيديو، وادخل الامتحان جاهز</h1><p>${LES.length} فيديو شرح و${SOLVE.length} فيديو حل مسائل بالعربي، و${ALL.length} سؤال بالإنجليزي أو العربي وشرح كل اختيار، وامتحان محاكاة بنفس التوقيت.</p><div class="row">${dn || Object.keys(S.q).length || S.bg ? `<a class="btn pri" href="#l-${n.id}">${dn ? 'كمل: ' + n.t : 'ابدأ أول درس'}</a>` : '<a class="btn pri" href="#begin">ابدأ من هنا</a>'}<a class="btn" href="#exam">جرب الامتحان</a></div></div><div><div id="pv"></div></div></div></div>
    <div class="w" style="padding-top:26px"><div class="start" style="margin-bottom:0"><button id="dy1"><b>جلسة النهاردة</b><small>15 سؤال متفصلين عليك: مراجعة، وأضعف دروسك، وجديد.</small></button><button id="dg"><b>${S.diag ? 'أعد تحديد المستوى' : 'حدد مستواك'}</b><small>38 سؤال، اتنين من كل درس، وبعدها الخطة تترتب حسب ضعفك.</small></button><a href="#journal"><b>مدرب القيود</b><small>${JE.length} عملية تسجلها بنفسك. خلصت ${Object.keys(S.je).length}.</small></a><a href="#cases"><b>حالات عملية</b><small>${CASES.length} حالات بقوائم وجداول، وأرقام جديدة كل مرة.</small></a></div></div>
    ${dkey(new Date()) <= JAN[1] || S.sp ? `<div class="w" style="padding-top:14px"><a class="jan" href="#sprint"><b>${S.sp ? 'خطتك اليومية للامتحان' : 'داخل امتحان يناير بالعربي؟'}</b><span>${S.sp ? `فاضل ${Math.max(0, gap(iso(new Date()), S.sp.e))} يوم. شوف مهام النهاردة.` : `من 18 إلى 27 يناير 2027. اعمل خطة يوم بيوم في ثانية.`}</span></a></div>` : ''}
    <div class="w" style="padding-top:14px"><a class="lvb" href="#level">${(L => L ? `<span><small>مستواك</small><b>${lvn(L.s)}، <bdi>${L.s}%</bdi></b></span>` : '<span><small>مستواك</small><b>لسه متقاسش</b></span>')(level())}<span><small>الإنجاز</small><b><bdi>${achieve().p}%</bdi></b><span class="trk"><i style="width:${achieve().p}%"></i></span></span></a></div>
    <div class="w st4">${[['أيام مذاكرة ورا بعض', streak()], ['أسئلة اتحلت النهاردة', S.days[dkey(new Date())] || 0], ['شفت من البنك', `${ALL.filter(q => S.q[q.id]).length} / ${ALL.length}`], ['دقتك', acc('') ? acc('').p + '%' : 'لسه']].map(x => `<div><b><bdi>${x[1]}</bdi></b><small>${x[0]}</small></div>`).join('')}</div>
    <div class="w pad" style="padding-top:0"><h2>وزن كل قسم في الامتحان ومستواك فيه</h2>${DOM.map(d => { const L = LES.filter(l => l.id[0] === d.id), a = acc(d.id); return `<a class="dm" href="#s-${d.id}"><span><b>${d.ar}</b><small class="en" style="text-align:right">${d.en}</small></span><span class="trk"><i style="width:${d.w * 4}%"></i></span><em><b>${d.w}%</b>${L.filter(l => S.done[l.id]).length} من ${L.length} دروس${a ? `<br>دقتك ${a.p}%` : ''}</em></a>`; }).join('')}</div>
    <div class="facts"><div class="w pad"><h2>الامتحان في سطور</h2><dl><div><dt>الأسئلة</dt><dd>80 MCQ</dd></div><div><dt>المدة</dt><dd>ساعتين</dd></div><div><dt>النجاح</dt><dd>200 من 300</dd></div><div><dt>رسوم الامتحان</dt><dd>$299</dd></div><div><dt>المذاكرة المقترحة</dt><dd>50 ساعة</dd></div></dl><p>الإنجليزي متاح طول السنة. العربي في مواعيد محددة: 18 إلى 27 يناير 2027، و10 إلى 19 مايو 2027. مفيش شروط مؤهل أو خبرة. البيانات من <a href="https://www.gleim.com/fmaa-review/about-fmaa-exam/">Gleim</a> و<a href="https://www.imaglobal.org/certifications/fmaa/how-to">IMA</a> بتاريخ 24 ديسمبر 2026. راجع موقع IMA قبل ما تدفع.</p></div></div>
    <div class="w pad"><h2>قبل ما تبدأ: فيديوهات عن الشهادة نفسها</h2>${vgrid(GENV)}${SITE ? '<h3 class="sec">أو اقرأ</h3><ul class="gl"><li><a href="guide/what-is-fmaa.html">إيه هي شهادة FMAA؟ الشروط والرسوم والمواعيد</a></li><li><a href="guide/fmaa-vs-cma.html">FMAA ولا CMA: تبدأ بإيه؟</a></li><li><a href="guide/study-30-days.html">خطة مذاكرة FMAA في 30 يوم</a></li></ul>' : ''}</div>
    ${SITE ? '<div class="facts"><div class="w pad"><h2>محتاج حد يتابع معاك؟</h2><p>قول لنا موعد امتحانك واللي محتاجه، وهنرد عليك على واتساب بالمتاح.</p><a class="btn pri" href="#join">سجل اهتمامك</a></div></div>' : ''}`;
    player = new Player($('#pv'), byId.d5, 2);
    $('#dy1').onclick = () => start(daily(), 'practice'); $('#dg').onclick = () => liveEx() ? ask('عندك اختبار مفتوح', 'لو بدأت تحديد المستوى، الاختبار المفتوح هيتمسح.', 'ابدأ', diagnose) : diagnose();
    if (du) $('#dr').onclick = () => start(shuf(due()).slice(0, 20).map(ent), 'practice');
  },
  lessons() {
    app.innerHTML = `<div class="w pad"><h1>الوحدات</h1><p style="max-width:64ch">المنهج 5 وحدات زي تقسيم الامتحان. في كل وحدة: دروس مرقمة، وكل درس شرح وبعده أسئلة على مراحل، وفي الآخر امتحان على الوحدة.</p><div class="un">${DOM.map(d => {
      const L = LES.filter(l => l.id[0] === d.id), Q = ALL.filter(q => q.l[0] === d.id), k = okn(Q), b = S.ex.filter(e => e.u === d.id).map(e => Math.round(e.r / e.n * 100));
      return `<a href="#s-${d.id}"><span class="no">${uno(d.id)}</span><span><b>${d.ar}</b><small><bdi>${d.en}</bdi></small><small>${d.w}% من الامتحان، ${L.length === 2 ? 'درسين' : L.length + ' دروس'}، ${Q.length} سؤال</small></span><span><span class="trk"><i style="width:${k / Q.length * 100}%"></i></span><small style="margin-top:6px">الدروس: خلصت ${L.filter(l => S.done[l.id]).length} من ${L.length}${b.length ? `، أحسن امتحان ${Math.max(...b)}%` : ''}</small></span></a>`; }).join('')}</div></div>`;
  },
  unit(id) {
    const d = dom(id), n = uno(id), L = LES.filter(l => l.id[0] === id), Q = ALL.filter(q => q.l[0] === id), ex = S.ex.filter(e => e.u === id), best = ex.length ? Math.max(...ex.map(e => Math.round(e.r / e.n * 100))) : null, C = CASES.map((c, i) => [c, i]).filter(x => x[0].l[0] === id), V = SOLVE.filter(v => v.l[0] === id);
    app.innerHTML = `<div class="w pad"><a href="#lessons">كل الوحدات</a><h1>الوحدة ${n}: ${d.ar}</h1><p class="mut"><bdi>${d.en}</bdi></p><p>${d.w}% من الامتحان، يعني حوالي ${Math.round(80 * d.w / 100)} سؤال من 80. جاوبت صح على ${okn(Q)} من ${Q.length} سؤال في الوحدة.</p><span class="trk" style="height:10px;max-width:420px"><i style="width:${okn(Q) / Q.length * 100}%"></i></span>
    <h2 class="sec">1. الدروس</h2><ol class="lsn">${L.map(l => `<li><a href="#l-${l.id}"><span class="no"><bdi>${lno(l.id)}</bdi></span><span><b>${l.t}</b><small><bdi>${l.e}</bdi></small></span><span class="stp"><i class="${S.done[l.id] ? 'y' : ''}">الشرح${S.done[l.id] ? ' خلص' : ''}</i>${STG.map(s => { const q = stq(l.id, s[0]), k = okn(q); return q.length ? `<i class="${k === q.length ? 'y' : ''}">${s[1]} <bdi>${k}/${q.length}</bdi></i>` : ''; }).join('')}</span></a></li>`).join('')}</ol>
    ${C.length || V.length || id === 'a' ? `<h2 class="sec">2. طبق على الوحدة كلها</h2><div class="ls">${C.map(([c, i]) => `<a href="#c-${i}"><span><b>حالة: ${c.t}</b><small>5 أسئلة${S.cs[i] != null ? `، أحسن نتيجة ${S.cs[i]} من 5` : ''}</small></span></a>`).join('')}${id === 'a' ? `<a href="#journal"><span><b>مدرب القيود</b><small>خلصت ${Object.keys(S.je).length} من ${JE.length}</small></span></a>` : ''}${V.map(vrow).join('')}</div>` : ''}
    <h2 class="sec">${C.length || V.length || id === 'a' ? 3 : 2}. امتحان الوحدة</h2><p>20 سؤال في 30 دقيقة بنمط الامتحان، والشرح بعد التسليم. ${best != null ? `أحسن نتيجة ليك <b>${best}%</b> من ${ex.length === 1 ? 'محاولة واحدة' : ex.length + ' محاولات'}.` : ''} لو جبت 75% أو أكتر، انقل على الوحدة اللي بعدها.</p><button class="pri" id="ue">ابدأ امتحان الوحدة ${n}</button>
    <div class="row" style="justify-content:space-between;margin-top:36px">${DOM[n - 2] ? `<a class="btn" href="#s-${DOM[n - 2].id}">الوحدة ${n - 1}</a>` : '<span></span>'}${DOM[n] ? `<a class="btn" href="#s-${DOM[n].id}">الوحدة ${n + 1}: ${DOM[n].ar}</a>` : '<a class="btn" href="#exam">الامتحان الكامل</a>'}</div></div>`;
    $('#ue').onclick = () => { const f = () => start(exam(20, id), 'exam', 30, { u: id, from: 's-' + id }); liveEx() ? ask('عندك اختبار مفتوح', 'لو بدأت امتحان الوحدة، الاختبار المفتوح هيتمسح.', 'ابدأ', f) : f(); };
  },
  lesson(id) {
    const l = byId[id], i = LES.indexOf(l), d = dom(id), sv = SOLVE.filter(v => v.l === id), cs = CASES.map((c, k) => [c, k]).filter(x => x[0].l === id), ST = STG.filter(s => stq(id, s[0]).length), a = acc(id + '.'), nx = ST.findIndex(s => okn(stq(id, s[0])) < stq(id, s[0]).length);
    app.innerHTML = `<div class="w pad"><a href="#s-${d.id}">الوحدة ${uno(id)}: ${d.ar}</a><h1><bdi>${lno(id)}</bdi> ${l.t}</h1><p class="mut"><bdi>${l.e}</bdi></p>
    <ul class="sn"><li><a href="#" data-to="s1">1. اتفرج</a></li><li><a href="#" data-to="s2">2. افهم</a></li><li><a href="#" data-to="s3">3. حل على ${ST.length === 3 ? '3 مراحل' : 'مرحلتين'}</a></li></ul>
    <div class="les"><div><h2 class="h2n" id="s1">1. اتفرج على الشرح</h2><div id="pv"></div><h2 class="sec h2n" id="s2">2. افهم وراجع</h2><h3>أهم النقاط</h3><ul>${l.k.map(x => `<li>${mth(x)}</li>`).join('')}</ul><h3>مثال محلول</h3><p>${mth(l.x)}</p><div class="trap"><h3>فخ الامتحان</h3><p>${mth(l.p)}</p></div></div>
    <aside><h3 style="margin-top:0">المعادلات</h3><div class="fx">${l.f.map(f => `<div><small>${f[0]}</small>${f[1]}</div>`).join('')}</div>${sv.length ? `<h3>حل مسألة بالفيديو</h3><div class="ls" style="grid-template-columns:minmax(0,1fr)">${sv.map(vrow).join('')}</div>` : ''}<h3>${SITE ? 'محاضرات يوتيوب، بتشتغل هنا' : 'شروحات خارجية على يوتيوب'}</h3><ul class="yt">${yl(l.y)}</ul>${tutor('tl', 'مش فاهم حاجة في الدرس؟ اكتبها.')}</aside></div>
    <h2 class="sec h2n" id="s3">3. حل الأسئلة بالترتيب</h2><p class="mut">كل مرحلة بتبدأ باللي لسه ماحلتوش واللي غلطت فيه.${a ? ` دقتك في الدرس ${a.p}%.` : ''}</p><div class="qs">${ST.map((s, k) => { const Q = stq(id, s[0]), n = okn(Q); return `<div><h3>المرحلة ${k + 1}: ${s[1]}</h3><p>${s[2]}</p><span class="trk"><i style="width:${n / Q.length * 100}%"></i></span><small class="mut">${n} صح من ${Q.length}${s[0] === 'x' && (gens(id).length || cs.length) ? '، ومعاهم مسائل أرقامها بتتغير' : ''}</small><button data-st="${s[0]}" class="${k === nx ? 'pri' : ''}">${n === Q.length ? 'راجعها تاني' : n ? 'كمل المرحلة' : 'ابدأ المرحلة'}</button></div>`; }).join('')}</div>
    ${(L => L.length ? `<details class="lod"><summary><b>مخرجات IMA في الدرس</b> <small><bdi>${L.filter(r => r.d).length} / ${L.length}</bdi></small></summary><ul>${L.map(r => loRow(r)).join('')}</ul></details>` : '')(LOS.map((x, i) => i).filter(i => loL[i] === id).map(loSt).filter(r => r.off))}
    ${cs.length ? `<p style="margin-top:18px">حالات على الدرس: ${cs.map(([c, k]) => `<a href="#c-${k}">${c.t}</a>`).join('، ')}</p>` : ''}
    <div class="row" style="justify-content:space-between;margin-top:30px">${i ? `<a class="btn" href="#l-${LES[i - 1].id}">السابق: <bdi>${lno(LES[i - 1].id)}</bdi></a>` : '<span></span>'}<button id="dn">${S.done[id] ? 'الدرس خلص' : 'علّم إنه خلص'}</button>${LES[i + 1] && LES[i + 1].id[0] === id[0] ? `<a class="btn" href="#l-${LES[i + 1].id}">التالي: <bdi>${lno(LES[i + 1].id)}</bdi> ${LES[i + 1].t}</a>` : `<a class="btn" href="#s-${d.id}">امتحان الوحدة ${uno(id)}</a>`}</div></div>`;
    player = new Player($('#pv'), l);
    app.querySelectorAll('[data-to]').forEach(b => b.onclick = e => { e.preventDefault(); $('#' + b.dataset.to).scrollIntoView({ block: 'start' }); });
    app.querySelectorAll('[data-st]').forEach(b => b.onclick = () => train(id, b.dataset.st)); loWire('l-' + id);
    $('#dn').onclick = e => { if (S.done[id]) delete S.done[id]; else S.done[id] = Date.now(); save(); e.target.textContent = S.done[id] ? 'الدرس خلص' : 'علّم إنه خلص'; };
    wireTutor('tl', () => l.e + '\n' + l.v.map(s => s[0]).join('\n') + '\n' + l.f.map(f => f.join(': ')).join('\n'));
  },
  solve(id) {
    const v = SOLVE.find(x => x.id === id), i = SOLVE.indexOf(v), n = SOLVE[i + 1];
    app.innerHTML = `<div class="w pad"><a href="#videos">مكتبة الفيديوهات</a><h1>${v.t}</h1><div class="les"><div id="pv"></div><div><h3 style="margin-top:0">المسألة</h3><p>${mth(v.q)}</p><div class="fld" style="grid-template-columns:minmax(0,1fr) auto;align-items:end"><label for="sv">جوابك (رقم بس)<input id="sv" inputmode="decimal" dir="ltr" autocomplete="off"></label><button id="sb">راجع</button></div><p id="sr" role="status" style="margin-top:12px"></p><h3>بعد الفيديو</h3><div class="ls" style="grid-template-columns:minmax(0,1fr)">${lrow(byId[v.l])}${n ? vrow(n) : ''}</div></div></div></div>`;
    player = new Player($('#pv'), v);
    const ck = () => { const x = parseFloat($('#sv').value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, '')); $('#sr').textContent = isNaN(x) ? 'اكتب رقم الأول.' : Math.abs(x - v.a) < Math.max(.5, v.a * .001) ? 'صح. شغل الفيديو وقارن طريقتك.' : 'مش مظبوط. شغل الفيديو وشوف الخطوة اللي اختلفت.'; };
    $('#sb').onclick = ck; $('#sv').onkeydown = e => { if (e.key === 'Enter') ck(); };
  },
  videos() {
    app.innerHTML = `<div class="w pad"><h1>مكتبة الفيديوهات</h1><p class="mut">${SITE ? 'كل الفيديوهات بتشتغل جوة الموقع.' : 'فيديو الموقع بيشتغل جوة الصفحة. فيديوهات يوتيوب بتفتح في تبويب جديد.'}</p><section class="sec"><h2>حل مسائل خطوة بخطوة<small>جرب تحل الأول، وبعدين شغل الفيديو.</small></h2><div class="ls">${SOLVE.map(vrow).join('')}</div></section>${DOM.map(d => `<section class="sec"><h2>${d.ar}</h2><div class="ls">${LES.filter(l => l.id[0] === d.id).map(l => lrow(l).replace('</small>', `</small><small>${l.v.length} مشاهد، حوالي ${mins(l)} دقيقة</small>`)).join('')}</div><h3 style="margin-top:22px">محاضرات من يوتيوب</h3>${vgrid([...new Map(LES.filter(l => l.id[0] === d.id).flatMap(l => l.y).map(v => [v[1], v])).values()])}</section>`).join('')}</div>`;
  },
  students(demo, open) {
    const D = demo ? DEMO() : S.stu, last = n => D[n][D[n].length - 1], names = Object.keys(D).sort((x, y) => (tot(last(x)) ?? 101) - (tot(last(y)) ?? 101)), day = t => new Date(t).toLocaleDateString(DL, { day: 'numeric', month: 'long' });
    const ac = names.map(n => tot(last(n))).filter(x => x != null), late = names.filter(n => Date.now() - last(n).t > 7 * 864e5), full = r => { const x = r.x[r.x.length - 1]; return x ? Math.round(x[1] / x[2] * 100) : null; }, o = open && D[open] && last(open);
    const gap = o && DOM.map(d => [d, o.a[d.id][1] ? o.a[d.id][0] / o.a[d.id][1] : null]).filter(x => x[1] != null).sort((x, y) => x[1] - y[1])[0], xs = o ? [...new Map(D[open].flatMap(r => r.x).map(x => [x[0], x])).values()].sort((x, y) => x[0] - y[0]) : [];
    const note = o ? `أهلًا ${o.n}، راجعت تقريرك في FMAA.\nخلصت ${o.d} من ${LES.length} درس${tot(o) != null ? `، ودقتك ${tot(o)}%` : ''}.\n${gap && gap[1] < .75 ? `ركز الأسبوع ده على: ${gap[0].ar}.` : 'مستواك كويس، كمل على نفس النظام.'}${o.w.length ? `\nراجع دروس: ${o.w.map(i => byId[i].t).join('، ')}.` : ''}\nوبعدها حل امتحان ${o.d < 12 ? 'مصغر' : 'كامل'} وابعتلي تقرير جديد.` : '';
    app.innerHTML = `<div class="w pad"><h1>متابعة الطلبة</h1><p class="mut">الطالب يفتح صفحة خطتي ويبعت تقريره على واتساب. الصق الرسالة هنا، وممكن تلصق كذا رسالة مع بعض.</p>
    <div class="ask" style="max-width:760px"><label for="ps">رسائل الطلبة</label><textarea id="ps" rows="3"></textarea><div class="row" style="margin-top:8px"><button class="pri" id="ad">ضيف التقارير</button>${names.length ? '<button id="xl">انسخ الجدول لـ Excel</button>' : ''}${demo ? '<button id="dm0">اقفل المثال</button>' : names.length ? '' : '<button id="dm">شوف مثال</button>'}</div><p id="pr" role="status" style="margin-top:10px"></p></div>
    ${names.length ? `${demo ? '<p><b>بيانات مثال، مش طلبة حقيقيين.</b></p>' : ''}<div class="res">${[['الطلبة', names.length], ['متوسط الدقة', ac.length ? Math.round(sum(ac) / ac.length) + '%' : 'لسه'], ['آخر امتحان 75% أو أكتر', names.filter(n => full(last(n)) >= 75).length], ['ماحدثوش من أسبوع', late.length]].map(x => `<div><small>${x[0]}</small><b><bdi>${x[1]}</bdi></b></div>`).join('')}</div>
    <div class="scroll sec"><table class="tb stt"><tr><th class="name">الطالب</th><th>الدروس</th><th>الدقة</th>${DOM.map(d => `<th title="${d.ar}">${d.id.toUpperCase()}</th>`).join('')}<th>آخر امتحان</th><th>آخر تقرير</th></tr>${names.map((n, i) => { const r = last(n); return `<tr><td class="name"><button data-n="${i}" aria-pressed="${n === open}">${esc(n)}</button></td><td><bdi>${r.d} / ${LES.length}</bdi></td><td>${heat(tot(r))}</td>${DOM.map(d => `<td>${heat(r.a[d.id][1] ? Math.round(r.a[d.id][0] / r.a[d.id][1] * 100) : null)}</td>`).join('')}<td>${heat(full(r))}</td><td>${day(r.t)}${Date.now() - r.t > 7 * 864e5 ? ' <b style="color:var(--no)">متأخر</b>' : ''}</td></tr>`; }).join('')}</table></div><p class="mut" style="margin-top:10px">${DOM.map(d => `<bdi>${d.id.toUpperCase()}</bdi>: ${d.ar}`).join('، ')}. الأضعف فوق. اضغط على اسم الطالب للتفاصيل.</p>` : '<p>لسه مفيش تقارير.</p>'}
    ${o ? `<section class="sec" id="det"><h2>${esc(open)}</h2><div class="les" style="margin-top:12px"><div>${DOM.map(d => { const [r, n] = o.a[d.id]; return `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span>${d.ar}</span><b>${n ? `${r} من ${n}` : 'لسه'}</b></div><span class="trk"><i style="width:${n ? r / n * 100 : 0}%"></i></span></div>`; }).join('')}${xs.length ? `<h3>الامتحانات</h3><table class="tb">${xs.map(x => `<tr><td>${day(x[0])}</td><td>${x[2]} سؤال</td><td>${heat(Math.round(x[1] / x[2] * 100))}</td></tr>`).join('')}</table>` : ''}</div><div><h3 style="margin-top:0">رسالة جاهزة للطالب</h3><p class="msg">${esc(note)}</p><div class="row"><button id="cn">انسخ الرسالة</button>${demo ? '' : '<button id="rm">امسح الطالب</button>'}</div>${o.e ? `<p style="margin-top:14px">تاريخ امتحانه: ${day(o.e + 'T00:00')}</p>` : ''}</div></div></section>` : ''}</div>`;
    $('#ad').onclick = () => { const L = readReports($('#ps').value), ok = L.filter(Boolean); if (!ok.length) return $('#pr').textContent = 'مالقيتش كود متابعة سليم. لازم الرسالة تبقى كاملة بالسطر اللي بيبدأ بـ FMAA1.'; ok.forEach(r => { const A = S.stu[r.n] || []; if (!A.some(x => x.t === r.t)) A.push(r); S.stu[r.n] = A.sort((x, y) => x.t - y.t).slice(-20); if (S.sd[r.n] >= r.t) delete S.sd[r.n]; }); save(); P.students(); $('#pr').textContent = `اتضاف ${ok.length}${L.length > ok.length ? `، و${L.length - ok.length} كوده ناقص` : ''}.`; };
    if ($('#dm')) $('#dm').onclick = () => P.students(true); if ($('#dm0')) $('#dm0').onclick = () => P.students();
    if ($('#xl')) $('#xl').onclick = e => copy([['الطالب', 'الدروس', 'الدقة %', ...DOM.map(d => d.ar + ' %'), 'آخر امتحان %', 'آخر تقرير'], ...names.map(n => { const r = last(n), t = new Date(r.t); return [/^[=+\-@]/.test(n) ? "'" + n : n, r.d, tot(r) ?? '', ...DOM.map(d => r.a[d.id][1] ? Math.round(r.a[d.id][0] / r.a[d.id][1] * 100) : ''), full(r) ?? '', `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, 0)}-${String(t.getDate()).padStart(2, 0)}`]; })].map(r => r.map(c => String(c).replace(/[\t\n]/g, ' ')).join('\t')).join('\n'), e.target);
    app.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { P.students(demo, names[+b.dataset.n]); $('#det').scrollIntoView(); });
    if ($('#cn')) $('#cn').onclick = e => copy(note, e.target);
    if ($('#rm')) $('#rm').onclick = () => ask('تمسح الطالب؟', 'كل تقاريره هتتمسح من اللوحة ومش هترجع.', 'امسح', () => { delete S.stu[open]; S.sd[open] = Date.now(); save(); P.students(); });
  },
  journal(i = Math.max(0, JE.findIndex((_, k) => !S.je[k]))) {
    const j = JE[i], isAr = S.lang === 'ar', nm = k => ACC[k].split('|')[isAr ? 1 : 0], need = Object.keys(j[2]).length + Object.keys(j[3]).length, opts = [...new Set([...Object.keys(j[2]), ...Object.keys(j[3]), ...j[4]])].sort((a, b) => nm(a).localeCompare(nm(b)));
    app.innerHTML = `<div class="w pad"><div class="je"><h1>مدرب القيود</h1><p class="mut">اختار الحساب، واكتب المبلغ في المدين أو الدائن. خلصت ${Object.keys(S.je).length} من ${JE.length}.</p><div class="bar"><b>عملية ${i + 1} من ${JE.length}</b>${S.je[i] ? '<span class="mut">اتحلت</span>' : ''}<span style="flex:1"></span>${langBtn()}</div><p class="stem ${isAr ? 'ar' : 'en'}">${isAr ? bd(j[1]) : esc(j[0])}</p>
    <div class="jr jh"><span>الحساب</span><span>مدين Debit</span><span>دائن Credit</span></div>${Array.from({ length: need }, (_, k) => `<div class="jr" data-r="${k}"><select aria-label="حساب السطر ${k + 1}" id="ja${k}"><option value="">اختار الحساب</option>${opts.map(o => `<option value="${o}">${nm(o)}</option>`).join('')}</select><input placeholder="مدين" id="jd${k}" inputmode="decimal" dir="ltr" autocomplete="off" aria-label="مدين السطر ${k + 1}"><input placeholder="دائن" id="jc${k}" inputmode="decimal" dir="ltr" autocomplete="off" aria-label="دائن السطر ${k + 1}"></div>`).join('')}
    <div class="row" style="margin-top:14px"><button class="pri" id="jk">راجع القيد</button><button id="js">وريني الحل</button><span style="flex:1"></span><button id="jp" ${i ? '' : 'disabled'}>السابق</button><button id="jn">${i < JE.length - 1 ? 'التالي' : 'من الأول'}</button></div><div id="jm" role="status"></div></div></div>`;
    const val = x => { const t = x.value.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[^\d.]/g, ''); return t ? +t : 0; }, rows = [...app.querySelectorAll('[data-r]')], sol = `<table class="tb" style="margin-top:8px">${Object.entries(j[2]).map(([k, v]) => `<tr><td>${nm(k)}</td><td><bdi>${fmt(v)}</bdi></td><td></td></tr>`).join('')}${Object.entries(j[3]).map(([k, v]) => `<tr><td style="padding-inline-start:32px">${nm(k)}</td><td></td><td><bdi>${fmt(v)}</bdi></td></tr>`).join('')}</table>`;
    const show = (ok, m) => $('#jm').innerHTML = `<div class="why"><b class="${ok ? 'o' : 'n'}">${m}</b>${ok || ok === null ? ` ${mth(j[5])}${rep('قيد ' + (i + 1), j[1])}${sol}` : ''}</div>`;
    $('#jk').onclick = () => {
      let dr = 0, cr = 0, good = 0; const used = new Set(); rows.forEach((r, k) => { const a = $('#ja' + k).value, d = val($('#jd' + k)), c = val($('#jc' + k)); dr += d; cr += c; const ok = a && !used.has(a) && (j[2][a] ? d === j[2][a] && !c : j[3][a] ? c === j[3][a] && !d : false); if (a) used.add(a); r.className = 'jr ' + (ok ? 'g' : 'b'); good += ok; });
      if (good === need) { S.je[i] = 1; const t = dkey(new Date()); S.days[t] = (S.days[t] || 0) + 1; save(); show(true, 'صح.'); } else show(false, dr !== cr ? `القيد مش متوازن: مدين ${fmt(dr)} ودائن ${fmt(cr)}. السطور الحمرا محتاجة تعديل.` : `${good} من ${need} سطور صح. راجع الحساب والجانب في السطور الحمرا.`);
    };
    $('#js').onclick = () => show(null, 'الحل.'); $('#jp').onclick = () => { P.journal(i - 1); scrollTo(0, 0); }; $('#jn').onclick = () => { P.journal((i + 1) % JE.length); scrollTo(0, 0); }; app.querySelector('.lg').onclick = () => { S.lang = isAr ? 'en' : 'ar'; save(); P.journal(i); };
  },
  sprint(edit) {
    const now = iso(new Date()), sp = S.sp, make = e => { mkSp(e); P.sprint(); };
    if (!sp || edit) {
      const def = sp && sp.e > now ? sp.e : gap(now, JAN[0]) >= 7 ? JAN[0] : gap(now, JAN[1]) >= 7 ? JAN[1] : '2027-05-10';
      app.innerHTML = `<div class="w pad"><h1>خطة يوم بيوم</h1><p style="max-width:62ch">اختار يوم امتحانك. هوزع الدروس الأول، وبعدها الحالات والقيود، والامتحانات الكاملة في الآخر. الدروس اللي خلصتها مش هتدخل.</p><p style="max-width:62ch">الامتحان العربي الجاي من 18 إلى 27 يناير 2027، وبعده من 10 إلى 19 مايو 2027. الموعد لازم يتحجز في مركز Prometric الأول، فاتأكد إن فيه مكان فاضي وإن التسجيل لسه مفتوح.</p>
      <div class="fld" style="max-width:320px"><label for="se">يوم الامتحان<input type="date" id="se" value="${def}" min="${iso(dayAt(now, 7))}" max="${iso(dayAt(now, 120))}"></label></div><p id="sm" role="status"></p><div class="row"><button class="pri" id="sg">اعمل الخطة</button>${sp ? '<button id="sc">رجوع لخطتي</button>' : '<button id="s0">حدد مستواك الأول</button>'}</div></div>`;
      $('#sg').onclick = () => { const v = $('#se').value, g = v ? gap(now, v) : 0; if (g < 7) $('#sm').textContent = 'محتاج 7 أيام على الأقل. لو امتحانك أقرب، ركز على امتحان كامل كل يوم وراجع الغلط.'; else if (g > 120) $('#sm').textContent = 'التاريخ بعيد. الخطة الأسبوعية في صفحة خطتي أنسب لك.'; else make(v); };
      if ($('#sc')) $('#sc').onclick = () => P.sprint(); if ($('#s0')) $('#s0').onclick = () => liveEx() ? resume('e') : diagnose(); return;
    }
    const D = sprint(sp), n = D.length, t = gap(sp.s, now), ok = (i, k, x) => sp.d[i + '.' + k] || (x.l && S.done[x.l]), all = D.flatMap((d, i) => d.map((x, k) => [i, ok(i, k, x)])), late = all.filter(x => x[0] < t && !x[1]).length, dn = all.filter(x => x[1]).length, left = gap(now, sp.e), hr = Math.round(50 / gap(sp.s, sp.e) * 10) / 10;
    app.innerHTML = `<div class="w pad"><h1>خطة يوم بيوم</h1><p><b>${left > 0 ? `فاضل ${left} يوم على الامتحان.` : left === 0 ? 'الامتحان النهاردة. بالتوفيق.' : 'يوم الامتحان عدى.'}</b> خلصت ${dn} من ${all.length} مهمة.${left > 0 ? ` الـ50 ساعة المقترحة معناها حوالي ${hr} ساعة في اليوم.` : ''}</p><span class="trk" style="max-width:420px"><i style="width:${dn / all.length * 100}%"></i></span>
    <div class="row" style="margin:18px 0 26px">${late && left > 7 ? `<button class="pri" id="rd">عليك ${late} مهمة متأخرة، وزعهم من جديد</button>` : ''}<button id="sx">غيّر اليوم</button></div>
    <ol class="dl">${D.map((d, i) => { const dt = dayAt(sp.s, i), done = d.every((x, k) => ok(i, k, x)); return `<li class="${i === t ? 'now' : done ? 'dn' : i < t ? 'lt' : ''}" ${i === t ? 'id="td"' : ''}><div><b>${dt.toLocaleDateString(DL, { weekday: 'long' })}</b><small>${dt.toLocaleDateString(DL, { day: 'numeric', month: 'long' })}${i === t ? '، النهاردة' : ''}</small></div><div>${d.map((x, k) => `<label class="ck"><input type="checkbox" data-c="${i}.${k}" ${ok(i, k, x) ? 'checked' : ''} ${x.l && S.done[x.l] ? 'disabled' : ''}><span>${x.h ? `<a href="${x.h}">${x.t}</a>` : x.t}</span></label>`).join('')}</div></li>`; }).join('')}<li class="ex"><div><b>${dayAt(sp.e, 0).toLocaleDateString(DL, { weekday: 'long' })}</b><small>${dayAt(sp.e, 0).toLocaleDateString(DL, { day: 'numeric', month: 'long' })}</small></div><div><b>يوم الامتحان.</b> احضر قبل الموعد بنص ساعة على الأقل.</div></li></ol></div>`;
    app.querySelectorAll('[data-c]').forEach(b => b.onchange = () => { b.checked ? sp.d[b.dataset.c] = 1 : delete sp.d[b.dataset.c]; save(); const y = scrollY; P.sprint(); scrollTo(0, y); $(`[data-c="${b.dataset.c}"]`)?.focus({ preventScroll: true }); });
    $('#sx').onclick = () => { P.sprint(1); scrollTo(0, 0); }; if ($('#rd')) $('#rd').onclick = () => make(sp.e);
  },
  /* one page for a new learner: three answers in, the next step out */
  begin(edit) {
    const b = S.bg, now = iso(new Date()), opt = (id, l, o, v) => `<label for="${id}">${l}<select id="${id}">${o.map(x => `<option value="${x[0]}" ${String(v) === String(x[0]) ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>`;
    if (!b || edit) {
      app.innerHTML = `<div class="w pad"><h1>ابدأ من هنا</h1><p style="max-width:60ch">3 أسئلة، وهنقولك تبدأ بإيه وهل وقتك كفاية.</p><form id="bf" class="jf"><label for="bd">يوم الامتحان (سيبه فاضي لو لسه ماحددتش)<input type="date" id="bd" min="${now}" value="${esc(b?.e || S.sp?.e || S.date || '')}"></label>${opt('bh', 'تقدر تذاكر قد إيه في اليوم؟', [[.5, 'نص ساعة'], [1, 'ساعة'], [1.5, 'ساعة ونص'], [2, 'ساعتين'], [3, '3 ساعات أو أكتر']], b?.h ?? 1)}${opt('bk', 'خلفيتك في المحاسبة', [[0, 'مبتدئ، لسه بتعلم المدين والدائن'], [1, 'درست محاسبة قبل كده'], [2, 'بشتغل في المحاسبة']], b?.k ?? 0)}<button class="pri">وريني أبدأ منين</button></form></div>`;
      $('#bf').onsubmit = e => { e.preventDefault(); S.bg = { e: $('#bd').value, h: +$('#bh').value, k: +$('#bk').value }; save(); P.begin(); scrollTo(0, 0); }; return;
    }
    const dn = LES.filter(l => S.done[l.id]).length, need = Math.max(8, Math.round(50 * (1 - dn / LES.length * .8))), g = b.e ? gap(now, b.e) : null, has = g != null ? Math.round(g * b.h) : null, past = g != null && g <= 0, ok = has >= need, n = nextL(), nq = Object.keys(S.q).length, planned = S.sp && S.sp.e === b.e, fin = S.ex.some(x => x.f != null);
    const wk8 = iso(dayAt(now, Math.ceil(need / b.h) + 3)), dl = d => dayAt(d, 0).toLocaleDateString(DL, { day: 'numeric', month: 'long', year: 'numeric' });
    const ar = LANG !== 'en', nm = (n, o, t, f) => n === 1 ? o : n === 2 ? t : `${n} ${n >= 3 && n <= 10 ? f : o}`, D = n => ar ? nm(n, 'يوم', 'يومين', 'أيام') : `${n} day${n === 1 ? '' : 's'}`, H = n => ar ? nm(n, 'ساعة', 'ساعتين', 'ساعات') : `${n} hour${n === 1 ? '' : 's'}`, more = Math.ceil(need / g * 2) / 2;
    const T = past ? 'التاريخ ده عدى. غيّر إجاباتك واختار يوم جاي.' : g == null ? `بمعدلك هتحتاج حوالي ${D(Math.ceil(need / b.h))}. لو بدأت النهاردة، أقرب يوم مريح للامتحان حوالي ${dl(wk8)}.` : `الوقت لحد الامتحان: ${D(g)}، يعني حوالي ${H(has)} مذاكرة بمعدلك. المطلوب حوالي ${H(need)}. ${ok ? 'وقتك كفاية.' : need / g <= 4 ? `علشان تلحق محتاج حوالي ${H(more)} في اليوم، أو تأجل الامتحان.` : 'الأحسن تأجل الامتحان لو تقدر.'}`;
    const st = [
      b.k === 0 ? ['اتفرج على أول درس', 'الدرس الأول بيشرح المصطلحات من الصفر. اختبار تحديد المستوى هيبقى مفيد بعد ما تخلص الوحدة الأولى.', dn > 0, '#l-' + (dn ? n.id : 'a1'), 'افتح الدرس'] : ['قيس مستواك', '38 سؤال في 50 دقيقة بالكتير. بعدها دروسك تترتب من الأضعف للأقوى، وماتضيعش وقت في اللي عارفه.', !!S.diag, 'dg', 'ابدأ القياس'],
      g != null && !past && g >= 7 && g <= 120 ? ['اعمل خطتك يوم بيوم', 'هنوزع الدروس والامتحانات على الأيام لحد امتحانك.', !!planned, planned ? '#sprint' : 'sp', planned ? 'افتح الخطة' : 'اعمل الخطة'] : g != null && !past && g < 7 ? ['حل امتحان كامل كل يوم', 'الوقت قصير على دروس جديدة. حل امتحان، وراجع الغلط في صفحة أخطائي.', S.ex.some(x => !x.u), '#exam', 'افتح الامتحانات'] : ['اعمل خطة أسبوعية', 'هنوزع الدروس على الأسابيع حسب ساعاتك.', !!S.date, S.date ? '#plan' : 'wk', S.date ? 'افتح الخطة' : 'اعمل الخطة'],
      ['ذاكر بالترتيب ده كل يوم', 'فيديو الدرس، وبعده أسئلته، وبعدها جلسة النهاردة: 15 سؤال مراجعة.', dn > 2, '#l-' + n.id, `الدرس الجاي: ${n.t}`],
      ['راجع أخطائك كل أسبوع', 'صفحة أخطائي بتقولك بتغلط ليه، والطريق لـ100 بيوريك خلصت كام من المنهج.', nq >= 100, '#errors', 'افتح أخطائي'],
      ['امتحان نهائي قبل ما تدفع', '80 سؤال في ساعتين. لو جبت 75% أو أكتر من أول مرة، دي علامة كويسة إنك تحجز، مش ضمان.', fin, '#exam', 'افتح الامتحانات']];
    const cu = st.findIndex(x => !x[2]);
    app.innerHTML = `<div class="w pad"><h1>ابدأ من هنا</h1><p style="max-width:62ch">${T}</p><p class="mut" style="max-width:62ch">الحساب مبني على 50 ساعة بتقترحها IMA، وبيقل كل ما تخلص دروس. <button id="be" class="lnk">غيّر إجاباتي</button></p><ol class="bgn">${st.map((x, i) => `<li class="${x[2] ? 'y' : i === cu ? 'now' : ''}"><div><b>${x[0]}${x[2] ? ' <small>تم</small>' : ''}</b><p>${x[1]}</p></div>${x[3][0] === '#' ? `<a class="btn ${i === cu ? 'pri' : ''}" href="${x[3]}">${x[4]}</a>` : `<button class="${i === cu ? 'pri' : ''}" data-b="${x[3]}">${x[4]}</button>`}</li>`).join('')}</ol><p class="sec">جربت الموقع شوية؟ <a href="#feedback">قول رأيك في دقيقة</a>.</p></div>`;
    $('#be').onclick = () => { P.begin(1); scrollTo(0, 0); };
    app.querySelectorAll('[data-b]').forEach(x => x.onclick = () => { const a = x.dataset.b; if (a === 'dg') return liveEx() ? resume('e') : diagnose(); if (a === 'sp') { mkSp(b.e); location.hash = 'sprint'; } else { S.date = b.e && !past ? b.e : wk8; S.hrs = Math.round(b.h * 7); save(); location.hash = 'plan'; } });
  },
  /* opinion of a trial student: opens WhatsApp with a ready message, nothing is sent from here */
  feedback() {
    const a = acc(''), fx = S.ex.filter(x => !x.u && x.n >= 20).map(x => Math.round(x.r / x.n * 100)), R = ['وحش', 'مقبول', 'كويس', 'كويس جدًا', 'ممتاز'];
    const cks = (n, o) => o.map(x => `<label class="ck"><input type="checkbox" name="${n}" value="${x}"><span>${x}</span></label>`).join('');
    app.innerHTML = `<div class="w pad"><h1>قول رأيك</h1><p style="max-width:60ch">رأيك بيحدد اللي هيتصلح الأول. املأ اللي تحبه، وهيفتح لك واتساب برسالة جاهزة. مفيش حاجة بتتبعت غير لما تضغط إرسال من واتساب نفسه.</p><form id="ff" class="jf">
    <fieldset><legend>الموقع عامل إيه معاك؟</legend><div class="pick">${R.map((x, i) => `<label><input type="radio" name="fr" value="${i + 1}" required>${x}</label>`).join('')}</div></fieldset>
    <fieldset><legend>إيه اللي ضايقك؟</legend>${cks('fb', ['مش عارف أبدأ منين', 'شرح الفيديو سريع أو مش واضح', 'صوت الشرح', 'الأسئلة صعبة زيادة', 'الأسئلة سهلة زيادة', 'لقيت غلطة في سؤال', 'مشكلة على الموبايل'])}</fieldset>
    <label for="f1">إيه أكتر حاجة فادتك؟<textarea id="f1" rows="2" maxlength="300"></textarea></label><label for="f2">لو هتغير حاجة واحدة، تبقى إيه؟<textarea id="f2" rows="2" maxlength="300"></textarea></label><label for="fn">اسمك (اختياري)<input id="fn" maxlength="60" autocomplete="name" value="${esc(S.name)}"></label>
    ${a ? `<label class="ck"><input type="checkbox" id="fa"><span>ابعت مع الرسالة: حليت ${a.n} إجابة، ودقتي ${a.p}%${fx.length ? `، وأحسن امتحان ${Math.max(...fx)}%` : ''}</span></label>` : ''}<label class="ck"><input type="checkbox" id="fp"><span>موافق تنشروا رأيي على الموقع باسمي الأول</span></label><button class="pri">كمل على واتساب</button><p id="fm" role="status" style="margin:0"></p></form></div>`;
    $('#ff').onsubmit = e => {
      e.preventDefault(); const B = [...app.querySelectorAll('[name=fb]:checked')].map(x => x.value), v = +app.querySelector('[name=fr]:checked').value;
      const t = ['رأيي في أكاديمية FMAA', `التقييم: ${R[v - 1]} (${v} من 5)`, B.length ? `ضايقني: ${B.join('، ')}` : '', $('#f1').value.trim() ? `فادني: ${$('#f1').value.trim()}` : '', $('#f2').value.trim() ? `أغير: ${$('#f2').value.trim()}` : '', $('#fa')?.checked ? `إجابات: ${a.n}، الدقة: ${a.p}%${fx.length ? `، أحسن امتحان: ${Math.max(...fx)}%` : ''}` : '', $('#fn').value.trim() ? `الاسم: ${$('#fn').value.trim()}` : '', `النشر: ${$('#fp').checked ? 'موافق بالاسم الأول' : 'لأ'}`].filter(Boolean).join('\n');
      window.open(WA + encodeURIComponent(t), '_blank', 'noopener'); $('#fm').textContent = 'لو واتساب فتح، اضغط إرسال هناك علشان رأيك يوصل. شكرًا.';
    };
  },
  join() {
    const sel = (id, l, o) => `<label for="${id}">${l}<select id="${id}">${o.map(x => `<option>${x}</option>`).join('')}</select></label>`, a = acc('');
    app.innerHTML = `<div class="w pad"><h1>سجل اهتمامك</h1><p style="max-width:60ch">املأ البيانات، وهيفتح لك واتساب برسالة جاهزة. مفيش حاجة بتتبعت غير لما تضغط إرسال من واتساب نفسه.</p><form id="jf" class="jf"><label for="jn">اسمك<input id="jn" required maxlength="60" autocomplete="name" value="${esc(S.name)}"></label>${sel('je', 'هتمتحن إمتى؟', ['يناير 2027 بالعربي', 'مايو 2027 بالعربي', 'بالإنجليزي في أي وقت', 'لسه ماحددتش'])}${sel('jl', 'خلفيتك في المحاسبة', ['لسه مبتدئ', 'طالب محاسبة', 'بشتغل في المحاسبة', 'بشتغل ومعايا شهادة تانية'])}<fieldset><legend>محتاج إيه؟</legend>${['متابعة أسبوعية لخطتي', 'جلسات مراجعة', 'امتحانات محاكاة إضافية', 'أسئلة عن الشهادة والتسجيل'].map((x, i) => `<label class="ck"><input type="checkbox" name="jw" value="${x}"><span>${x}</span></label>`).join('')}</fieldset><label for="jt">حاجة تانية تحب تقولها؟ (اختياري)<textarea id="jt" rows="3" maxlength="400"></textarea></label>${a ? `<label class="ck"><input type="checkbox" id="ja"><span>ابعت دقتي الحالية في الأسئلة (${a.p}%)</span></label>` : ''}<button class="pri">كمل على واتساب</button>${SITE ? '<p class="mut" style="margin:0"><a href="guide/privacy.html">الخصوصية وشروط الاستخدام</a></p>' : ''}</form></div>`;
    $('#jf').onsubmit = e => {
      e.preventDefault(); const w = [...app.querySelectorAll('[name=jw]:checked')].map(x => x.value); S.name = $('#jn').value.trim(); save();
      const t = [`تسجيل اهتمام بأكاديمية FMAA`, `الاسم: ${S.name}`, `الامتحان: ${$('#je').value}`, `الخلفية: ${$('#jl').value}`, `محتاج: ${w.join('، ') || 'لسه ماحددتش'}`, $('#ja')?.checked ? `دقتي في الأسئلة: ${a.p}%` : '', $('#jt').value.trim()].filter(Boolean).join('\n');
      const u = WA + encodeURIComponent(t); if (!window.open(u, '_blank', 'noopener')) { /* noopener always returns null */ }
    };
  },
  cases(i = null, keep) {
    if (i == null) {
      app.innerHTML = `<div class="w pad"><h1>حالات عملية</h1><p class="mut">كل حالة بيانات شركة وعليها 5 أسئلة. الأرقام بتتغير كل مرة، فتقدر تعيدها لحد ما تثبت.</p><div class="ls">${CASES.map((c, k) => `<a href="#c-${k}"><span>${c.t}<small>${c.s}${S.cs[k] != null ? `، أحسن نتيجة ${S.cs[k]} من 5` : ''}</small></span></a>`).join('')}</div></div>`; return;
    }
    if (keep === 0 || !cse || cse.i !== i || (!keep && Object.keys(cse.a).length === 5)) cse = { ...makeCase(i), a: {} };
    const c = cse, A = S.lang === 'ar', cls = A ? 'ar' : 'en', tx = s => A ? bd(s) : esc(s), n = Object.keys(c.a).length, sc = c.q.filter((q, k) => q.o[c.a[k]] === 0).length;
    app.innerHTML = `<div class="w pad"><p style="margin:0"><a href="#cases">كل الحالات</a></p><h1>${CASES[i].t}</h1><div class="bar"><b>${n} من 5 اتجاوبوا</b><span style="flex:1"></span><button id="cb" aria-expanded="${calcOn}">آلة حاسبة</button>${langBtn()}<button id="cn">أرقام جديدة</button></div><div class="cs"><div class="csd"><p class="${cls}">${tx(c[A ? 'ar' : 'en'])}</p><table class="tb ${cls}">${c.rows.map(r => r.length < 3 ? `<tr><th colspan="2">${tx(r[A ? 1 : 0])}</th></tr>` : `<tr><td>${tx(r[A ? 1 : 0])}</td><td><bdi dir="${A ? 'auto' : 'ltr'}">${CF[r[3] || 'm'](r[2], A)}</bdi></td></tr>`).join('')}</table></div>
    <div><div class="ca" id="ca" hidden></div>${c.q.map((q, k) => { const a = c.a[k], d = a != null; return `<div class="cq" id="cq${k}"><p class="stem ${cls}">${k + 1}. ${tx(q[A ? 'ar' : 'en'])}</p><div class="op ${A ? 'ar' : ''}">${q.o.map((o, j) => `<button data-q="${k}" data-j="${j}" ${d ? 'disabled' : ''} class="${d ? (o === 0 ? 'r' : j === a ? 'x' : '') : ''}"><i>${(A ? 'أبجد' : 'ABCD')[j]}</i><span>${tx(CF[q.f](q.v[o], A))}</span></button>`).join('')}</div>${d ? `<div class="why"><b class="${q.o[a] === 0 ? 'o' : 'n'}">${q.o[a] === 0 ? 'صح.' : 'غلط.'}</b> ${mth(q.why)}${rep('حالة ' + CASES[i].t + '، سؤال ' + (k + 1), q.ar + '\nالبيانات: ' + c.rows.filter(r => r.length > 2).map(r => r[1] + ' ' + r[2]).join('، ') + '\nالإجابة: ' + CF[q.f](q.v[0], 1))}</div>` : ''}</div>`; }).join('')}
    ${n === 5 ? `<div id="cr" role="status"><h2 style="margin-top:0">${sc} من 5</h2><p>${sc === 5 ? 'ممتاز. جرب حالة تانية.' : 'اقرأ شرح الأسئلة الغلط، وبعدها أعد الحالة بأرقام جديدة.'}</p><div class="row"><button class="pri" id="cn2">أعدها بأرقام جديدة</button><a class="btn" href="#l-${CASES[i].l}">راجع الدرس</a><a class="btn" href="#c-${(i + 1) % CASES.length}">الحالة اللي بعدها</a></div></div>` : ''}</div></div></div>`;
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
    app.innerHTML = `<div class="w pad"><h1>بحث</h1><p class="mut">في الدروس والمصطلحات و${ALL.length} سؤال، بالعربي أو الإنجليزي.</p><label class="sr" for="sq">كلمة البحث</label><div class="fld" style="max-width:640px"><input id="sq" type="search" placeholder="مثال: break-even أو إهلاك" autocomplete="off"></div><div id="sr" role="status"></div></div>`;
    const norm = s => String(s).toLowerCase().replace(/<[^>]+>/g, '').replace(/[\u064b-\u0652]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    const go = () => {
      const t = norm($('#sq').value).trim(), o = $('#sr'); if (t.length < 2) return o.innerHTML = '';
      const has = (...a) => a.some(x => norm(x).includes(t)), L = LES.filter(l => has(l.t, l.e, ...l.k, l.x, l.p, ...l.f.flat())), C = CARDS.filter(c => has(...c)), V = SOLVE.filter(v => has(v.t, v.q)), Q = ALL.filter(q => { const [l, i] = q.id.split('.'), b = BANK[l][+i], a = AR[l][+i]; return has(b[0], b[1], a.s, ...(a.o || [])); });
      o.innerHTML = `<p style="margin-top:16px">${L.length + C.length + V.length + Q.length ? `دروس: ${L.length}، مصطلحات: ${C.length}، فيديوهات حل: ${V.length}، أسئلة: ${Q.length}.` : 'مفيش نتايج. جرب كلمة أقصر.'}</p>${Q.length ? '<button class="pri" id="sg">حل أسئلة النتيجة</button>' : ''}${L.length + V.length ? `<div class="ls" style="margin-top:14px">${L.map(lrow).join('')}${V.map(vrow).join('')}</div>` : ''}${C.slice(0, 12).map(c => `<div class="hit"><b class="en">${c[0]}</b><p>${c[1]}</p></div>`).join('')}${Q.slice(0, 30).map(q => { const v = view(q); return `<div class="hit"><p class="${v.ar ? '' : 'en'}">${txt(v, v.stem)}</p><small class="mut">${byId[q.l].t}</small></div>`; }).join('')}${Q.length > 30 ? `<p class="mut" style="margin-top:12px">ظاهر أول 30 سؤال من ${Q.length}.</p>` : ''}`;
      const b = $('#sg'); if (b) b.onclick = () => start(shuf(Q).slice(0, 20).map(ent), 'practice');
    }; let tm; $('#sq').oninput = () => { clearTimeout(tm); tm = setTimeout(go, 200); }; $('#sq').focus({ preventScroll: true });
  },
  /* one unit on paper: points, formulas, an example and the trap of every lesson */
  sum() {
    const d = DOM.find(x => x.id === S.su) || DOM[0], L = LES.filter(l => l.id[0] === d.id);
    app.innerHTML = `<div class="w pad"><h1>${d.ar}</h1><p class="mut">${d.en}، ${d.w}% من الامتحان</p><div class="pick np" style="margin:14px 0">${DOM.map((x, i) => `<label><input type="radio" name="su" value="${x.id}" ${x === d ? 'checked' : ''}><span>الوحدة ${i + 1}</span></label>`).join('')}</div>${SITE ? '<button class="pri np" id="pt">اطبعها أو احفظها PDF</button>' : ''}${L.map(l => `<section class="sec sm"><h2><a href="#l-${l.id}">${lno(l.id)} ${l.t}</a></h2><ul>${l.k.map(x => `<li>${mth(x)}</li>`).join('')}</ul><div class="fx">${l.f.map(f => `<div><small>${f[0]}</small>${f[1]}</div>`).join('')}</div><p><b>مثال محلول:</b> ${mth(l.x)}</p><p class="nt pk"><b>فخ الامتحان:</b> ${mth(l.p)}</p></section>`).join('')}</div>`;
    app.querySelectorAll('[name=su]').forEach(b => b.onchange = () => { S.su = b.value; save(); P.sum(); $(`[name=su][value=${b.value}]`).focus(); }); if (SITE) $('#pt').onclick = () => print();
  },
  /* completion certificate of this site. It says plainly that it is not the FMAA certificate */
  cert() {
    const dn = LES.filter(l => S.done[l.id]).length, F = S.ex.filter(e => !e.u && e.n >= 80), best = F.slice().sort((a, b) => b.r / b.n - a.r / a.n)[0], pc = best ? Math.round(best.r / best.n * 100) : 0, T = [['كل الدروس', `${dn} / ${LES.length}`, dn === LES.length, 'lessons'], ['امتحان كامل بـ75% أو أكتر', best ? pc + '%' : 'لسه', best && best.r / best.n >= .75, 'exam']], ok = T.every(t => t[2]);
    const day = new Date(best ? Math.max(best.t, ...Object.values(S.done).filter(x => x > 1)) : Date.now()).toLocaleDateString(DL, { year: 'numeric', month: 'long', day: 'numeric' });
    app.innerHTML = `<div class="w pad"><h1 class="np">شهادة الإتمام</h1>${ok ? `<p class="mut np">خلصت البرنامج. اكتب اسمك زي ما عايزه يظهر.</p><div class="row np"><label for="cn">اسمك</label><input id="cn" maxlength="60" autocomplete="name" value="${esc(S.name)}">${SITE ? '<button class="pri" id="pt">اطبعها أو احفظها PDF</button>' : ''}</div><div class="crt"><div class="cl"><b>LedgerFlow</b><small>أكاديمية FMAA</small></div><h2>شهادة إتمام برنامج مذاكرة</h2><p>حصل عليها</p><p class="cnm" id="cw"></p><p>بعد إتمام ${LES.length} درس، واجتياز امتحان محاكاة كامل بنتيجة <bdi>${pc}%</bdi></p><p class="cd">${day}</p><p class="cno">دي شهادة إتمام مذاكرة على موقع LedgerFlow، وصاحبها هو اللي كاتب اسمه. مش شهادة FMAA، ومش صادرة من IMA أو ICMA ولا معتمدة منهم.</p></div>` : `<p style="max-width:60ch">الشهادة بتفتح لما تخلص البرنامج: كل الدروس، وامتحان محاكاة كامل بنتيجة 75% أو أكتر. دي شهادة إتمام من LedgerFlow، مش شهادة FMAA الرسمية.</p>${T.map(t => `<a class="ach" href="#${t[3]}"><span>${t[0]}</span><b><bdi>${t[1]}</bdi></b><span class="trk"><i style="width:${t[2] ? 100 : t[3] === 'lessons' ? dn / LES.length * 100 : Math.min(99, pc / .75)}%"></i></span></a>`).join('')}<div class="row" style="margin-top:18px"><a class="btn pri" href="#${T.find(t => !t[2])[3]}">كمل</a></div>`}</div>`;
    if (!ok) return; const w = () => $('#cw').textContent = S.name || 'اسمك هنا'; w(); $('#cn').oninput = e => { S.name = e.target.value.trim(); save(); w(); }; if (SITE) $('#pt').onclick = () => S.name ? print() : $('#cn').focus();
  },
  sheet() {
    app.innerHTML = `<div class="w pad"><h1>ورقة المعادلات</h1><p class="mut">كل معادلات المنهج وفخاخ الامتحان في مكان واحد، لمراجعة آخر أسبوع.</p>${SITE ? '<button class="pri np" id="pt">اطبعها أو احفظها PDF</button>' : ''}${DOM.map(d => `<section class="sec"><h2>${d.ar} <bdi>(${d.w}%)</bdi></h2><div class="fxs">${LES.filter(l => l.id[0] === d.id).map(l => `<div><h3><a href="#l-${l.id}">${l.t}</a></h3><div class="fx">${l.f.map(f => `<div><small>${f[0]}</small>${f[1]}</div>`).join('')}</div><p class="nt">${mth(l.p)}</p></div>`).join('')}</div></section>`).join('')}</div>`;
    if (SITE) $('#pt').onclick = () => print();
  },
  practice() {
    const sr = EVERY.filter(q => S.star[q.id]).length, w = wk().length, u = due().length, wt = waiting();
    app.innerHTML = `<div class="w pad"><h1>التدريب</h1>${opened('p') ? `<p><button data-rs="p">كمل التدريب المفتوح: سؤال ${opened('p').i + 1} من ${opened('p').qs.length}</button></p>` : ''}<p class="mut">اختار، وهتشوف الشرح بعد كل إجابة. من الكيبورد: 1 إلى 4 للاختيار وEnter للتالي.</p><div style="max-width:760px">
    <fieldset><legend>نوع الأسئلة</legend><div class="pick">${[['new', 'اللي لسه ماحلتوش الأول'], ['due', `المراجعة المستحقة (${u})`], ['wrong', `كل أخطائي (${w})`], ['star', `المحفوظة (${sr})`], ['xs', 'نمط الامتحان بس'], ['num', 'مسائل بأرقام جديدة كل مرة']].map((x, i) => `<label><input type="radio" name="m" value="${x[0]}" ${i ? '' : 'checked'} ${x[0] === 'wrong' && !w || x[0] === 'due' && !u || x[0] === 'star' && !sr ? 'disabled' : ''}>${x[1]}</label>`).join('')}</div><p class="mut" style="margin-top:10px">السؤال اللي تغلط فيه يرجع بعد يوم، وبعدها 3 أيام، وبعدها أسبوع.${wt ? ` مستني ميعاده: ${wt}.` : ''}</p></fieldset>
    <fieldset><legend>الوحدات</legend><div class="pick">${DOM.map(d => `<label><input type="checkbox" name="d" value="${d.id}" checked>${uno(d.id)}. ${d.ar}</label>`).join('')}</div></fieldset>
    <fieldset><legend><label for="ls">درس محدد (اختياري)</label></legend><div class="fld"><select id="ls"><option value="">كل دروس الوحدات المختارة</option>${DOM.map(d => `<optgroup label="الوحدة ${uno(d.id)}: ${d.ar}">${LES.filter(l => l.id[0] === d.id).map(l => `<option value="${l.id}">${lno(l.id)} ${l.t} (${nOf(l.id)})</option>`).join('')}</optgroup>`).join('')}</select></div></fieldset>
    <fieldset><legend>العدد</legend><div class="pick">${[5, 10, 20, 40].map(n => `<label><input type="radio" name="n" value="${n}" ${n === 10 ? 'checked' : ''}>${n}</label>`).join('')}</div></fieldset>
    <div class="row"><button class="pri" id="go">ابدأ التدريب</button>${langBtn()}</div><p id="er" role="alert" style="margin-top:12px"></p></div></div>`;
    wireLang(); $('#go').onclick = () => {
      const v = n => [...document.querySelectorAll(`[name=${n}]:checked`)].map(x => x.value), m = v('m')[0], ls = $('#ls').value, d = ls ? [ls[0]] : v('d'), n = +v('n')[0]; let q;
      if (m === 'num') { const g = GEN.map(f => [f, f()[0]]).filter(x => ls ? x[1] === ls : d.includes(x[1][0])); q = g.length ? Array.from({ length: n }, (_, i) => makeG(g[i % g.length][0])) : []; q = shuf(q); }
      else { q = shuf((m === 'wrong' ? wk() : m === 'due' ? due() : m === 'star' ? EVERY.filter(q => S.star[q.id]) : m === 'xs' ? ALL.filter(q => XS[q.id]) : ALL).filter(x => ls ? x.l === ls : d.includes(x.l[0]))).sort((a, b) => m === 'new' || m === 'xs' ? (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0) : 0); q = (m === 'new' || m === 'xs' ? pick(q, n) : q.slice(0, n)).map(ent); }
      if (!q.length) return $('#er').textContent = d.length ? (m === 'num' ? 'الاختيار ده مافيهوش مسائل أرقام. اختار قسم أو درس تاني.' : 'مفيش أسئلة بالاختيار ده.') : 'اختار قسم واحد على الأقل.';
      start(q, 'practice');
    };
  },
  exam() {
    const live = liveEx(), fresh = f => live ? ask('عندك امتحان مفتوح', 'لو بدأت واحد جديد، القديم هيتمسح.', 'ابدأ الجديد', f) : f();
    app.innerHTML = `<div class="w pad"><h1>امتحان المحاكاة</h1><p>بنفس أوزان الأقسام الرسمية. مفيش شرح لحد ما تسلم. البنك ${ALL.length} سؤال، وفوقهم ${GEN.length} قالب مسائل أرقامها بتتغير. الامتحان بيختار الأسئلة اللي ماشفتهاش الأول، وبيبدأ بأسئلة نمط الامتحان، ومعاها أسئلة على جداول بيانات.</p><p class="row">لغة الأسئلة دلوقتي: <b>${S.lang === 'ar' ? 'العربي' : 'الإنجليزي'}</b> ${langBtn()}</p>
    <div class="exs"><div><h2>كامل</h2><p>80 سؤال في 120 دقيقة، زي الحقيقي.</p><button class="pri" data-x="80,120">ابدأ الكامل</button></div><div><h2>مصغر</h2><p>20 سؤال في 30 دقيقة، كل الأقسام.</p><button data-x="20,30">ابدأ المصغر</button></div><div><h2>وحدة واحدة</h2><p>20 سؤال في 30 دقيقة.</p><div class="fld"><select id="xd" aria-label="الوحدة">${DOM.map(d => `<option value="${d.id}">${uno(d.id)}. ${d.ar}</option>`).join('')}</select><button data-x="20,30,1">ابدأ الوحدة</button></div></div></div>
    <h2 class="sec">الامتحانات النهائية</h2><p>3 امتحانات أسئلتها ثابتة ومش موجودة في التدريب ولا في امتحان المحاكاة. سيبها لآخر المذاكرة، قبل ما تدفع رسوم الامتحان. نتيجة أول مرة هي اللي بتقيس مستواك، لأنك بعدها بتكون شفت الأسئلة.</p>
    <div class="exs">${FIN.map((F, k) => { const T = S.ex.filter(x => x.f === k).map(x => Math.round(x.r / x.n * 100)); return `<div><h3>${fname(k)}</h3><p>${F.length} سؤال في 120 دقيقة.</p>${T.length ? `<p>أول مرة: <b>${T[0]}%</b>${T.length > 1 ? `، أحسن نتيجة: <b>${Math.max(...T)}%</b>` : ''}</p>` : ''}<button data-fin="${k}">${T.length ? 'حله تاني' : 'ابدأ الامتحان'}</button></div>`; }).join('')}</div>
    ${S.ex.length ? `<h2 class="sec">محاولاتك</h2><table class="tb"><tr><th>التاريخ</th><th>النوع</th><th>النتيجة</th></tr>${S.ex.slice().reverse().map(e => `<tr><td>${new Date(e.t).toLocaleDateString(DL, { day: 'numeric', month: 'long' })}</td><td>${e.f != null ? fname(e.f) : e.n + ' سؤال'}${e.u ? `، الوحدة ${uno(e.u)}` : ''}</td><td><b>${Math.round(e.r / e.n * 100)}%</b> (${e.r})</td></tr>`).join('')}</table>` : ''}</div>`;
    wireLang(); app.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const [n, m, d] = b.dataset.x.split(','), u = d && $('#xd').value; fresh(() => start(exam(+n, u), 'exam', +m, u ? { u, from: 's-' + u } : {})); });
    app.querySelectorAll('[data-fin]').forEach(b => b.onclick = () => { const k = +b.dataset.fin; fresh(() => start(shuf(FIN[k].map((_, i) => ent({ f: [k, i] }))), 'exam', 120, { f: k })); });
  },
  session() {
    const s = S.ses; if (!s) { location.hash = 'practice'; return; } if (s.done) return P.result();
    const e = s.qs[s.i], q = view(e), a = s.ans[s.i], ex = s.kind !== 'practice', shown = !ex && a != null, left = s.qs.length - Object.keys(s.ans).length;
    app.innerHTML = `<div class="w pad"><div class="q"><div class="bar"><b>سؤال ${s.i + 1} من ${s.qs.length}</b>${ex ? '<span class="clk" id="clk" role="timer"></span>' : `<span class="mut">${byId[q.l].t}</span>`}<span style="flex:1"></span><button id="cb" aria-expanded="${calcOn}">آلة حاسبة</button>${langBtn()}${ex ? `<button id="fl" aria-pressed="${!!s.flag[s.i]}">${s.flag[s.i] ? 'شيل العلامة' : 'علّم للمراجعة'}</button>` : ''}${e.id ? `<button id="sv" aria-pressed="${!!S.star[e.id]}">${S.star[e.id] ? 'محفوظ' : 'احفظه'}</button>` : ''}<button id="fin">${ex ? 'سلم' : 'إنهاء'}</button></div>
    <div class="ca" id="ca" hidden></div><p class="stem ${q.ar ? 'ar' : 'en'}">${txt(q, q.stem)}</p>${q.tb ? table(q.tb, q.ar) : ''}<div class="op ${q.ar ? 'ar' : ''}">${e.o.map((o, k) => `<button data-k="${k}" ${shown ? 'disabled' : ''} class="${shown ? (o === 0 ? 'r' : k === a ? 'x' : '') : k === a ? 's' : ''}"><i>${(q.ar ? 'أبجد' : 'ABCD')[k]}</i><span>${txt(q, q.opts[o])}</span></button>${shown && o && q.no[o - 1] ? `<p class="nt ${k === a ? 'pk' : ''}">${mth(q.no[o - 1])}</p>` : ''}`).join('')}</div>
    ${shown ? `<div class="why"><b class="${correct(s, s.i) ? 'o' : 'n'}">${correct(s, s.i) ? 'صح.' : 'غلط.'}</b> ${mth(q.why)} <a href="#l-${q.l}">راجع الدرس</a>${rep('سؤال ' + qid(e), q.stem + '\nالإجابة: ' + q.opts[0])}</div>${loOf(e) ? `<p class="lo"><a href="#los">المخرج الرسمي <bdi>${loOf(e)[0]}</bdi></a>: ${esc(loOf(e)[LN])}</p>` : ''}${tutor('tq', 'لسه مش واضحة؟ اسأل.')}` : ''}
    <div class="row" style="justify-content:space-between;margin-top:20px"><button id="pv" ${s.i ? '' : 'disabled'}>السابق</button><button id="nx" class="${ex ? '' : 'pri'}" ${s.i === s.qs.length - 1 && ex ? 'disabled' : ''}>${s.i === s.qs.length - 1 && !ex ? 'النتيجة' : 'التالي'}</button></div>
    ${ex ? `<div class="mp">${s.qs.map((_, i) => `<button data-j="${i}" aria-label="سؤال ${i + 1}" class="${s.ans[i] != null ? 'a' : ''} ${s.flag[i] ? 'f' : ''} ${i === s.i ? 'now' : ''}">${i + 1}</button>`).join('')}</div>` : ''}</div></div>`;
    wireLang(); s.at = s.at || Date.now(); const spent = () => { s.tm = s.tm || {}; s.tm[s.i] = (s.tm[s.i] || 0) + Math.min(600, (Date.now() - s.at) / 1000); s.at = Date.now(); }; $('#cb').onclick = () => { calcOn = !calcOn; $('#cb').setAttribute('aria-expanded', calcOn); calc(); }; calc();
    const go = i => { spent(); s.i = i; save(); P.session(); scrollTo(0, 0); };
    app.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { s.ans[s.i] = +b.dataset.k; if (!ex) { slip(s, s.i, ((s.tm || {})[s.i] || 0) + (Date.now() - s.at) / 1000); mark(e, correct(s, s.i)); } save(); P.session(); $(ex ? `[data-k="${b.dataset.k}"]` : '#nx')?.focus({ preventScroll: true }); });
    app.querySelectorAll('[data-j]').forEach(b => b.onclick = () => go(+b.dataset.j));
    if ($('#sv')) $('#sv').onclick = b => { S.star[e.id] ? S.star[e.id] = 0 : S.star[e.id] = 1; save(); b.target.textContent = S.star[e.id] ? 'محفوظ' : 'احفظه'; b.target.setAttribute('aria-pressed', !!S.star[e.id]); };
    $('#pv').onclick = () => go(s.i - 1); $('#nx').onclick = () => s.i === s.qs.length - 1 ? (spent(), finish()) : go(s.i + 1);
    $('#fin').onclick = () => ex ? ask('تسلم الامتحان؟', left ? `لسه ${left} سؤال من غير إجابة، وهيتحسبوا غلط.` : 'جاوبت كل الأسئلة.', 'سلم', () => { spent(); finish(); }) : Object.keys(s.ans).length ? finish() : (S.ses = null, save(), location.hash = s.from || 'practice');
    if (ex) { $('#fl').onclick = () => { s.flag[s.i] ? delete s.flag[s.i] : s.flag[s.i] = 1; save(); P.session(); }; tick(); }
    else if (shown) wireTutor('tq', () => q.stem + '\nOptions: ' + q.opts.join(' | ') + '\nCorrect: ' + q.opts[0] + '\nReason: ' + q.why);
  },
  result() {
    const s = S.ses, ex = s.kind !== 'practice', dgx = s.kind === 'diag', idx = s.qs.map((_, i) => i).filter(i => ex || s.ans[i] != null), r = idx.filter(i => correct(s, i)).length, p = Math.round(r / idx.length * 100);
    const by = DOM.map(d => { const k = idx.filter(i => getQ(s.qs[i]).l[0] === d.id); return [d, k.length, k.filter(i => correct(s, i)).length]; }).filter(x => x[1]);
    const lo = by.slice().sort((a, b) => a[2] / a[1] - b[2] / b[1])[0];
    app.innerHTML = `<div class="w pad"><div class="les" style="margin:0"><div><h1>${dgx ? 'مستواك الحالي' : s.f != null ? 'نتيجة ' + fname(s.f) : ex ? 'نتيجة الامتحان' : 'نتيجة التدريب'}</h1><div class="score"><bdi>${p}%</bdi></div><p>${r} صح من ${idx.length}. ${dgx ? 'سؤالين لكل درس بيدوا فكرة سريعة مش حكم نهائي. مستواك هيتحدث مع كل تدريب.' : ex ? 'النجاح الحقيقي 200 من 300 بدرجة معدلة، وIMA مابتنشرش معادلة التحويل. استهدف 75% هنا أو أكتر.' : ''}</p><div class="row">${idx.some(i => !correct(s, i)) ? '<button class="pri" id="ag">أعد الأسئلة الغلط</button>' : ''}${s.from ? `<a class="btn" href="#${s.from}">${s.u ? 'ارجع للوحدة' : 'ارجع للدرس'}</a>` : `<a class="btn" href="#${ex ? 'exam' : 'practice'}">${ex ? 'امتحان جديد' : 'تدريب جديد'}</a>`}</div></div>
    <div><h3 style="margin-top:0">حسب القسم</h3>${by.map(([d, n, k]) => `<div style="margin-bottom:12px"><div class="row" style="justify-content:space-between"><span>${d.ar}</span><b>${k} من ${n}</b></div><span class="trk"><i style="width:${k / n * 100}%"></i></span></div>`).join('')}${lo && lo[2] < lo[1] ? `<p><a href="#s-${lo[0].id}">راجع دروس: ${lo[0].ar}</a></p>` : ''}</div></div>
    ${dgx ? `<h2 class="sec">ابدأ بالدروس دي</h2><div class="ls">${LES.filter(l => S.diag.r[l.id] < 2).sort((a, b) => S.diag.r[a.id] - S.diag.r[b.id]).slice(0, 8).map(l => lrow(l).replace('</small>', `، ${S.diag.r[l.id]} من 2</small>`)).join('') || '<p>جاوبت صح في كل الدروس. ادخل على امتحان كامل.</p>'}</div>` : ''}${ex && s.tm ? (() => { const T = Object.entries(s.tm).filter(x => s.ans[x[0]] != null), av = T.length ? sum(T.map(x => x[1])) / T.length : 0; return T.length > 4 ? `<h2 class="sec">وقتك</h2><p>متوسط السؤال ${Math.round(av)} ثانية. ${dgx ? '' : `المتاح في الامتحان 90 ثانية. ${av > 90 ? 'محتاج تسرع: سيب السؤال الصعب بعلامة وارجع له.' : 'وقتك مناسب.'} `}أبطأ الأسئلة: ${T.sort((a, b) => b[1] - a[1]).slice(0, 3).map(x => `رقم ${+x[0] + 1} (${Math.round(x[1])} ثانية)`).join('، ')}.</p>` : ''; })() : ''}
    <div class="row sec" style="justify-content:space-between"><h2>مراجعة الأسئلة</h2>${langBtn()}</div>${idx.map(i => { const e = s.qs[i], q = view(e), ok = correct(s, i), en = q.ar ? '' : 'en'; return `<div style="padding:16px 0;border-bottom:1px solid var(--line)"><p class="${en}" style="margin-bottom:6px">${i + 1}. ${txt(q, q.stem)}</p>${q.tb ? `<details><summary>شوف البيانات</summary>${table(q.tb, q.ar)}</details>` : ''}${ok ? '' : `<p class="${en}" style="margin:0;color:var(--no)">${s.ans[i] == null ? (q.ar ? 'من غير إجابة' : 'No answer') : (q.ar ? 'إجابتك: ' : 'Your answer: ') + txt(q, q.opts[e.o[s.ans[i]]])}</p>${s.ans[i] != null && q.no[e.o[s.ans[i]] - 1] ? `<p class="nt pk" style="margin:2px 0 6px">${mth(q.no[e.o[s.ans[i]] - 1])}</p>` : ''}`}<p class="${en}" style="margin:0 0 4px;color:var(--ok)">${q.ar ? 'الصحيح: ' : 'Correct: '}${txt(q, q.opts[0])}</p><p style="margin:0">${mth(q.why)} <a href="#l-${q.l}">الدرس</a>${rep('سؤال ' + qid(e), q.stem + '\nالإجابة: ' + q.opts[0])}</p></div>`; }).join('')}</div>`;
    wireLang(); const b = $('#ag'); if (b) b.onclick = () => start(shuf(idx.filter(i => !correct(s, i)).map(i => s.qs[i])).map(ent), 'practice');
  },
  cards() {
    const box = b => CARDS.filter(c => (S.cards[c[0]] || 0) >= b).length; let cur, back = false, seen = [];
    const pick = () => { const p = CARDS.filter(c => !seen.includes(c[0])), m = Math.min(...p.map(c => S.cards[c[0]] || 0)); cur = shuf(p.filter(c => (S.cards[c[0]] || 0) === m))[0]; seen.push(cur[0]); if (seen.length > 12) seen.shift(); back = false; };
    const draw = () => {
      app.innerHTML = `<div class="w pad"><div class="q"><h1>البطاقات</h1><p class="mut">${CARDS.length} مصطلح. ثبت منهم ${box(2)}، ولازم تعرف البطاقة مرتين عشان تتحسب.</p><button class="fc" id="cd"><b>${cur[0]}</b><span>${back ? cur[1] : 'اضغط تشوف المعنى'}</span></button><div class="row" style="margin-top:14px;justify-content:center">${back ? '<button id="no">لسه</button><button id="ye" class="pri">عارفها</button>' : ''}</div></div></div>`;
      $('#cd').onclick = () => { back = !back; draw(); $('#cd').focus(); };
      if (back) { $('#no').onclick = () => { S.cards[cur[0]] = 0; save(); pick(); draw(); }; $('#ye').onclick = () => { S.cards[cur[0]] = (S.cards[cur[0]] || 0) + 1; save(); pick(); draw(); }; }
    }; pick(); draw();
  },
  lab() {
    const F = (id, l, v) => `<label for="${id}">${l}<input id="${id}" type="number" inputmode="decimal" dir="ltr" value="${v}"></label>`;
    app.innerHTML = `<div class="w pad"><h1>المعمل</h1><p class="mut">غير الأرقام وشوف النتيجة بتتحرك إزاي. الأرقام أمثلة.</p>
    <h2 class="sec">نقطة التعادل</h2><div class="lab"><div><label for="lp">سعر الوحدة <output id="olp"></output><input id="lp" type="range" min="20" max="120" value="50"></label><label for="lv">المتغير للوحدة <output id="olv"></output><input id="lv" type="range" min="5" max="100" value="30"></label><label for="lf">التكلفة الثابتة <output id="olf"></output><input id="lf" type="range" min="10000" max="100000" step="1000" value="40000"></label><label for="lq">الوحدات المباعة <output id="olq"></output><input id="lq" type="range" min="0" max="8000" step="100" value="3000"></label></div><div><svg id="cv" height="280" direction="ltr" role="img" aria-label="رسم الإيراد والتكلفة"></svg><div class="res" id="r1"></div></div></div>
    <h2 class="sec">النسب المالية</h2><div class="fld" style="margin-top:12px">${F('n1', 'نقدية وأوراق مالية', 50000)}${F('n2', 'عملاء', 70000)}${F('n3', 'مخزون', 80000)}${F('n4', 'أصول طويلة الأجل', 300000)}${F('n5', 'التزامات متداولة', 100000)}${F('n6', 'التزامات طويلة', 150000)}${F('n7', 'المبيعات', 600000)}${F('n8', 'تكلفة المبيعات', 360000)}${F('n9', 'صافي الربح', 60000)}</div><div class="res" id="r2"></div>
    <h2 class="sec">انحرافات الخامات أو العمالة</h2><div class="fld" style="margin-top:12px">${F('a1', 'السعر الفعلي', 10.5)}${F('a2', 'السعر المعياري', 10)}${F('a3', 'الكمية الفعلية', 1100)}${F('a4', 'الكمية المعيارية المسموحة', 1000)}</div><div class="res" id="r3"></div></div>`;
    const g = id => +$('#' + id).value || 0, R = (l, v) => `<div><small>${l}</small><b><bdi dir="ltr">${v}</bdi></b></div>`, x = (a, b, d = 2, s = '') => b > 0 ? (a / b * (s ? 100 : 1)).toFixed(d) + s : 'غير متاح';
    const calc = () => {
      const p = g('lp'), v = g('lv'), f = g('lf'), q = g('lq'), cm = p - v, be = cm > 0 ? f / cm : null, pr = cm * q - f; $('#olp').textContent = '$' + p; $('#olv').textContent = '$' + v; $('#olf').textContent = '$' + fmt(f); $('#olq').textContent = fmt(q);
      const sg = n => (n < 0 ? '−$' : '$') + fmt(Math.abs(n));
      $('#r1').innerHTML = R('هامش المساهمة', sg(cm)) + R('التعادل بالوحدات', be ? fmt(Math.ceil(be)) : 'مستحيل') + R(pr < 0 ? 'خسارة' : 'ربح', sg(pr)) + R('هامش الأمان', be && q > 0 ? Math.round((q - be) / q * 100) + '%' : 'غير متاح');
      const s = $('#cv'), W = s.clientWidth || 320, H = 280, mq = 8000, my = Math.max(p * mq, f + v * mq), X = a => 14 + a / mq * (W - 28), Y = a => H - 30 - a / my * (H - 50); s.setAttribute('viewBox', `0 0 ${W} ${H}`);
      s.innerHTML = `<path d="M14 10V${H - 30}H${W - 14}" fill="none" stroke="var(--line)" stroke-width="2"/><path d="M${X(0)} ${Y(0)}L${X(mq)} ${Y(p * mq)}" stroke="var(--ink)" stroke-width="3"/><path d="M${X(0)} ${Y(f)}L${X(mq)} ${Y(f + v * mq)}" stroke="var(--hot)" stroke-width="3"/><path d="M${X(q)} 32V${H - 30}" stroke="var(--mut)" stroke-dasharray="5 5"/>${be && be <= mq ? `<circle cx="${X(be)}" cy="${Y(be * p)}" r="7" fill="var(--bg)" stroke="var(--hot)" stroke-width="3"/>` : ''}<g font-size="13" fill="var(--ink)"><text x="20" y="22">Revenue</text><text x="80" y="22" fill="var(--hott)">Total cost</text><text x="${Math.min(W - 40, Math.max(40, X(q)))}" y="${H - 8}" text-anchor="middle">${fmt(q)} units</text></g>`;
      const c = g('n1'), ar = g('n2'), iv = g('n3'), ca = c + ar + iv, ta = ca + g('n4'), cl = g('n5'), tl = cl + g('n6'), eq = ta - tl, sl = g('n7'), ni = g('n9');
      $('#r2').innerHTML = R('Current ratio', x(ca, cl)) + R('Quick ratio', x(c + ar, cl)) + R('Debt to equity', x(tl, eq)) + R('Gross margin', x(sl - g('n8'), sl, 1, '%')) + R('Net margin', x(ni, sl, 1, '%')) + R('Asset turnover', x(sl, ta)) + R('Inventory turnover', x(g('n8'), iv, 1)) + R('ROA', x(ni, ta, 1, '%')) + R('ROE', x(ni, eq, 1, '%'));
      const uf = n => sg(Math.abs(n)) + (Math.abs(n) < .5 ? '' : n > 0 ? ' U' : ' F'), pv = (g('a1') - g('a2')) * g('a3'), ev = (g('a3') - g('a4')) * g('a2'); $('#r3').innerHTML = R('Price variance', uf(pv)) + R('Efficiency variance', uf(ev)) + R('Total', uf(pv + ev));
    }; app.querySelectorAll('input').forEach(i => i.oninput = calc); calc(); lab = calc;
  },
  level() {
    const L = level(), A = achieve(), dg = () => liveEx() ? ask('عندك اختبار مفتوح', 'لو بدأت تحديد المستوى، الاختبار المفتوح هيتمسح.', 'ابدأ', diagnose) : diagnose(), f = S.ex.filter(e => !e.u && e.n >= 20).slice(-3), av = f.length ? Math.round(sum(f.map(e => e.r)) / sum(f.map(e => e.n)) * 100) : null, H = Object.entries(S.lv).sort().slice(-30);
    const wu = L && L.U.slice().sort((a, b) => (a.p ?? -1) - (b.p ?? -1))[0], nl = LES.find(l => !S.done[l.id] && (!wu || l.id[0] === wu.d.id)) || LES.find(l => !S.done[l.id]);
    const next = !L ? null : due().length ? ['راجع الأسئلة المستحقة النهاردة', 'practice'] : wu.p == null || wu.p < 75 ? nl && nl.id[0] === wu.d.id ? [`درس ${lno(nl.id)}: ${nl.t}`, 'l-' + nl.id] : [`تدريب على الوحدة ${uno(wu.d.id)}: ${wu.d.ar}`, 's-' + wu.d.id] : nl ? [`درس ${lno(nl.id)}: ${nl.t}`, 'l-' + nl.id] : ['امتحان كامل 80 سؤال', 'exam'];
    const step = [40, 60, 75, 85].find(x => L && L.s < x), B = [['أول درس', A.R[0][1] > 0], ['100 سؤال اتحلوا', Object.keys(S.q).length >= 100], ['7 أيام مذاكرة ورا بعض', streak() >= 7], ['كل الدروس', A.R[0][1] === LES.length], ['30 قيد', A.R[4][1] === JE.length], ['كل الحالات', A.R[3][1] === CASES.length], ['5 امتحانات وحدات', A.R[2][1] === DOM.length], ['امتحان كامل بـ75%', A.R[5][1] === 1]];
    app.innerHTML = `<div class="w pad"><h1>المستوى والإنجاز</h1><div class="lv2"><section><h2>مستواك</h2>${L ? `<div class="score"><bdi>${L.s}%</bdi></div><p class="lvn"><b>${lvn(L.s)}</b></p><div class="sc5" aria-hidden="true">${[0, 40, 60, 75, 85].map((x, i, a) => `<i class="${L.s >= x ? 'y' : ''}" style="flex:${(a[i + 1] || 100) - x}"></i>`).join('')}</div><p class="mut">${step ? `فاضل ${step - L.s} نقطة للمستوى اللي بعده: ${lvn(step)}.` : 'أعلى مستوى. حافظ عليه بامتحان كامل كل أسبوع.'}</p><p><b>${['تقدير مبدئي.', 'تقدير معقول.', 'تقدير قوي.'][L.c]}</b> مبني على آخر إجابة ليك في ${L.n} سؤال، وكل وحدة بوزنها في الامتحان. ${L.c < 2 ? 'كل ما تحل أكتر في كل الدروس، التقدير يبقى أدق.' : ''} ده مقياس تدريب، مش توقع لدرجة IMA.</p><div class="row"><button id="dg">أعد قياس المستوى</button></div>` : '<p>لسه مفيش إجابات نقيس بيها. حل 38 سؤال، اتنين من كل درس، في 50 دقيقة بالكتير، ويطلع لك مستواك في كل وحدة.</p><button class="pri" id="dg">قيس مستواك دلوقتي</button>'}</section>
    <section><h2>الإنجاز</h2><div class="score"><bdi>${A.p}%</bdi></div><p class="mut">خلصت قد إيه من البرنامج، بغض النظر عن الدرجات.</p>${A.R.map(x => `<a class="ach" href="#${x[4]}"><span>${x[0]}</span><b><bdi>${x[1]} / ${x[2]}</bdi></b><span class="trk"><i style="width:${x[1] / x[2] * 100}%"></i></span></a>`).join('')}</section></div>
    ${next ? `<div class="nxt"><div><small>الخطوة الجاية</small><b>${next[0]}</b></div><a class="btn pri" href="#${next[1]}">ابدأ</a></div>` : ''}
    ${L ? `<section class="sec"><h2>مستواك في كل وحدة</h2>${L.U.map(u => `<a class="dm" href="#s-${u.d.id}"><span><b>${uno(u.d.id)}. ${u.d.ar}</b><small>${u.d.w}% من الامتحان</small></span><span class="trk mk"><i style="width:${u.p || 0}%"></i></span><em><b>${u.p == null ? 'لسه' : u.p + '%'}</b>${u.n ? `${u.r} صح من ${u.n}` : 'ابدأ أسئلتها'}</em></a>`).join('')}<p class="mut">الخط الرأسي عند 75%، وده الهدف قبل ما تحجز.</p></section>` : ''}
    ${H.length > 1 ? `<section class="sec"><h2>تطور مستواك</h2><svg class="hs" viewBox="0 0 600 170" role="img" aria-label="مستواك من ${H[0][1]}% إلى ${H[H.length - 1][1]}%" direction="ltr"><path d="M52 ${150 - 75 * 1.35}H590" stroke="var(--mut)" stroke-dasharray="5 5"/><text x="0" y="${154 - 75 * 1.35}">75%</text><path d="M52 150H590" stroke="var(--line)"/><text x="0" y="154">0%</text><path d="${H.map((h, i) => `${i ? 'L' : 'M'}${52 + i * 532 / (H.length - 1)} ${150 - h[1] * 1.35}`).join('')}" fill="none" stroke="var(--hot)" stroke-width="3"/>${H.map((h, i) => `<circle cx="${52 + i * 532 / (H.length - 1)}" cy="${150 - h[1] * 1.35}" r="4" fill="var(--hot)"><title>${h[0]}: ${h[1]}%</title></circle>`).join('')}</svg></section>` : ''}
    <p class="sec"><a href="#los">الطريق لـ100: شوف خلصت كام مخرج من منهج IMA</a></p>
    ${av != null ? `<p class="sec">متوسط آخر ${f.length === 1 ? 'امتحان' : f.length + ' امتحانات'} محاكاة: <b>${av}%</b>.</p>` : ''}
    <section class="sec"><h2>علامات على الطريق</h2><ul class="bdg">${B.map(b => `<li class="${b[1] ? 'y' : ''}">${b[0]}<small>${b[1] ? 'تمت' : 'لسه'}</small></li>`).join('')}</ul></section></div>`;
    $('#dg').onclick = dg;
  },
  /* Road to 100: every official learning outcome, and how far the learner has proved it */
  los() {
    const R = LOS.map((x, i) => loSt(i)), O = R.filter(r => r.off), dn = O.filter(r => r.d).length, st = O.filter(r => !r.d && r.a).length, nx = O.filter(r => !r.d).sort((a, b) => (b.a > 0) - (a.a > 0) || b.k - a.k)[0];
    app.innerHTML = `<div class="w pad"><h1>الطريق لـ100</h1><p>IMA حددت ${O.length} مخرج تعلم للامتحان. المخرج يتحسب ليك لما تجاوب صح على 3 أسئلة مختلفة منه، وهدفك توصل بيهم كلهم لـ100%.</p><div class="score"><bdi>${Math.round(dn / O.length * 100)}%</bdi></div><p><b>خلصت ${dn} من ${O.length} مخرج.</b> ${st ? `وبدأت في ${st} كمان.` : ''}</p><span class="trk" style="height:10px;max-width:520px"><i style="width:${dn / O.length * 100}%"></i></span>
    ${nx ? `<div class="nxt"><div><small>الخطوة الجاية</small><b><bdi>${nx.x[0]}</bdi> ${esc(nx.x[LN])}</b></div><span class="row" style="margin:0"><a class="btn" href="#l-${loL[nx.i]}">ذاكر الدرس الأول</a><button class="pri" data-lo="${nx.i}">ابدأ الأسئلة</button></span></div>` : '<p class="sec"><b>خلصت كل المخرجات.</b> ثبّتها بامتحان كامل كل أسبوع.</p>'}
    ${DOM.map(d => { const L = R.filter(r => r.x[0][0].toLowerCase() === d.id), D = L.filter(r => r.off), k = D.filter(r => r.d).length; return `<details class="lod" ${nx && nx.x[0][0].toLowerCase() === d.id ? 'open' : ''}><summary><b>${uno(d.id)}. ${d.ar}</b> <small><bdi>${k} / ${D.length}</bdi></small></summary><ul>${L.map(r => loRow(r, 1)).join('')}</ul></details>`; }).join('')}
    <p class="mut sec">الأكواد هي أكواد IMA الرسمية، والصياغة مختصرة بأسلوبنا. دي نسبة تغطية المنهج، مش توقع لدرجة الامتحان.</p></div>`;
    loWire('los');
  },
  /* why the learner misses questions, from the option picked, the time taken, and the kind of question */
  errors() {
    const M = (S.ml || []).filter(m => m[0][0] === 'F' ? FIN[m[0][1]] : EVERY.some(q => q.id === m[0])).slice(-100), n = M.length, C = { r: 0, c: 0, d: 0, i: 0 }; M.forEach(m => C[causeOf(m)]++);
    const top = Object.keys(C).sort((a, b) => C[b] - C[a])[0], K = ['c', 'd', 'i'].map(k => { const Q = ALL.filter(q => S.q[q.id] && kindOf(q) === k); return [k, Q.length, okn(Q)]; });
    const X = {}; M.forEach(m => { if (!DRILL[m[0]]) return; const q = getQ(slipE(m[0])), v = view(slipE(m[0])), y = [q.opts[0], q.opts[m[1]]].sort().join('|'); X[y] = X[y] || { n: 0, a: v.opts[0], b: v.opts[m[1]], w: [q.why, q.no[m[1] - 1]] }; X[y].n++; });
    const cf = Object.values(X).sort((a, b) => b.n - a.n).slice(0, 5), wq = wk(), W = {}; wq.forEach(q => { const i = LM[q.l][+q.id.split('.')[1]]; if (LOS[i]) W[i] = (W[i] || 0) + 1; });
    const wl = Object.keys(W).sort((a, b) => W[b] - W[a]).slice(0, 5), fx = new Set(M.filter(m => S.q[m[0]]?.[3] === 1).map(m => m[0])).size, KN = { c: 'مسائل حساب', d: 'تصنيف مصطلحات', i: 'أفكار ومواقف' };
    const fix = () => { const T = wl.flatMap(i => loQ[i]), seen = new Set(wq.map(q => q.id)), Q = [...shuf(wq.filter(q => T.includes(q))).slice(0, 5), ...shuf(T.filter(q => !seen.has(q.id))).sort((a, b) => (kindOf(b) === top) - (kindOf(a) === top) || (S.q[a.id]?.[2] || 0) - (S.q[b.id]?.[2] || 0))]; start(shuf(pick(Q, 10)).map(ent), 'practice', 0, { from: 'errors' }); };
    app.innerHTML = `<div class="w pad"><h1>أخطائي</h1>${!n && !wq.length ? '<p>لسه مفيش أخطاء مسجلة. حل شوية أسئلة، وارجع هنا تعرف بتغلط ليه.</p><a class="btn pri" href="#practice">ابدأ التدريب</a>' : `
    ${n ? `<p>آخر ${n} غلطة ليك. ${fx ? `رجعت وحليت ${fx} منهم صح.` : ''}</p><div class="nxt"><div><small>أكتر سبب بيتكرر</small><b>${CAU[top][0]}</b><p style="margin:6px 0 0">${CAU[top][1]}</p></div>${wl.length ? '<button class="pri" id="fx">10 أسئلة على نقط ضعفك</button>' : ''}</div>
    <section class="sec"><h2>بتغلط ليه</h2>${Object.keys(C).sort((a, b) => C[b] - C[a]).map(k => `<div class="ach"><span>${CAU[k][0]}</span><b><bdi>${C[k]}</bdi></b><span class="trk"><i style="width:${C[k] / n * 100}%"></i></span></div>`).join('')}<p class="mut">السبب متقدر من وقت إجابتك ونوع السؤال، فخده كمؤشر.</p></section>` : `<p>تحليل السبب بيبدأ من إجاباتك الجاية. لحد ما يتجمع، دي أضعف نقطك من إجاباتك القديمة.</p>${wl.length ? '<p><button class="pri" id="fx">10 أسئلة على نقط ضعفك</button></p>' : ''}`}
    ${wl.length ? `<section class="sec"><h2>أضعف مخرجات عندك</h2><ul class="lol">${wl.map(i => loRow(loSt(+i), 1)).join('')}</ul></section>` : ''}
    ${cf.length ? `<section class="sec"><h2>مصطلحات بتتلخبط فيها</h2>${cf.map(x => `<div class="cfx"><b>${esc(x.a)}</b> و<b>${esc(x.b)}</b> <small class="mut">${x.n === 1 ? 'مرة واحدة' : x.n === 2 ? 'مرتين' : x.n + ' مرات'}</small><p>${mth(x.w[0])}</p><p>${mth(x.w[1])}</p></div>`).join('')}</section>` : ''}
    <section class="sec"><h2>دقتك حسب نوع السؤال</h2>${K.filter(k => k[1]).map(k => `<div class="ach"><span>${KN[k[0]]}</span><b><bdi>${Math.round(k[2] / k[1] * 100)}%</bdi> <small class="mut"><bdi>${k[2]} / ${k[1]}</bdi></small></b><span class="trk"><i style="width:${k[2] / k[1] * 100}%"></i></span></div>`).join('')}</section>
    ${n ? `<section class="sec"><h2>آخر أخطاءك</h2>${M.slice(-8).reverse().map(m => { const q = view(slipE(m[0])), o = getQ(slipE(m[0])); return `<details class="lod"><summary class="${q.ar ? '' : 'en'}">${txt(q, q.stem)}</summary><p style="color:var(--no)">إجابتك: ${txt(q, q.opts[m[1]])}</p>${o.no[m[1] - 1] ? `<p class="nt pk">${mth(o.no[m[1] - 1])}</p>` : ''}<p style="color:var(--ok)">الصح: ${txt(q, q.opts[0])}</p><p>${mth(o.why)} <a href="#l-${q.l}">راجع الدرس</a></p></details>`; }).join('')}</section>` : ''}`}</div>`;
    loWire('errors'); if ($('#fx')) $('#fx').onclick = fix;
  },
  plan() {
    const dn = LES.filter(l => S.done[l.id]).length, tq = sum(Object.values(S.q).map(r => r[0] + r[1])), d = S.date ? new Date(S.date + 'T00:00') : null, days = d ? Math.round((d - today()) / 864e5) : 0, rest = LES.filter(l => !S.done[l.id]).sort((a, b) => S.diag ? S.diag.r[a.id] - S.diag.r[b.id] : 0);
    let out = ''; if (d && days > 0) {
      const wks = Math.max(1, Math.ceil(days / 7)), sw = Math.max(1, wks - Math.max(1, Math.round(wks * .25))), per = Math.ceil(rest.length / sw), hrs = Math.round(days / 7 * S.hrs), rows = []; let k = 0;
      for (let w = 0; w < wks; w++) { const a = new Date(today().getTime()); a.setDate(a.getDate() + w * 7); const L = rest.slice(k, k + per); k += per; rows.push([a, L.length ? L.map(l => `<a href="#l-${l.id}">${l.t}</a>`).join('، ') + '، وأسئلة كل درس' : w === wks - 1 ? '<a href="#exam">امتحان كامل</a> ومراجعة الأخطاء والبطاقات' : '<a href="#practice">تدريب على أضعف قسم</a> و<a href="#exam">امتحان مصغر</a>']); }
      out = `<p style="margin-top:18px"><b>فاضل ${days} يوم.</b> بمعدل ${S.hrs} ساعات في الأسبوع هتذاكر حوالي ${hrs} ساعة. ${hrs < 50 ? `المقترح من IMA حوالي 50، يعني محتاج ${Math.ceil(50 / (days / 7))} ساعات في الأسبوع لو بتبدأ من الصفر.` : 'ده يغطي الـ 50 ساعة المقترحة من IMA.'}</p><table class="tb"><tr><th>الأسبوع من</th><th>المطلوب</th></tr>${rows.slice(0, 30).map(r => `<tr><td style="white-space:nowrap">${r[0].toLocaleDateString(DL, { day: 'numeric', month: 'long' })}</td><td>${r[1]}</td></tr>`).join('')}</table>`;
    } else out = `<p style="margin-top:18px">${d ? 'التاريخ ده عدى. اختار تاريخ جاي.' : 'اختار تاريخ الامتحان، وهوزع لك الدروس على الأسابيع.'}</p>`;
    app.innerHTML = `<div class="w pad"><h1>خطتي</h1><p><a href="#sprint">عايز خطة يوم بيوم بدل الأسبوعية؟</a></p>${S.diag ? '<p class="mut">الدروس مرتبة حسب نتيجة تحديد المستوى، الأضعف الأول.</p>' : ''}<div class="res">${[['دروس خلصت', `${dn} / ${LES.length}`], ['أسئلة اتحلت', tq], ['الدقة', acc('') ? acc('').p + '%' : 'لسه'], ['محاولات امتحان', S.ex.length]].map(x => `<div><small>${x[0]}</small><b><bdi>${x[1]}</bdi></b></div>`).join('')}</div>
    <div class="fld sec" style="max-width:520px"><label for="dt">تاريخ الامتحان<input type="date" id="dt" value="${esc(S.date)}"></label><label for="hr">ساعات في الأسبوع<input type="number" id="hr" min="1" max="60" value="${+S.hrs}"></label></div>${out}
    <section class="sec"><h2>مستواك في كل درس</h2><div class="scroll"><table class="tb"><tr><th>الدرس</th><th>اتحل</th><th>الدقة</th><th></th></tr>${LES.map(l => { const c = acc(l.id + '.'), k = ALL.filter(q => q.l === l.id && S.q[q.id]).length; return `<tr><td><a href="#l-${l.id}">${l.t}</a></td><td><bdi>${k} / ${nOf(l.id)}</bdi></td><td>${heat(c ? c.p : null)}</td><td><button data-tr="${l.id}" style="padding:4px 12px">10 أسئلة</button></td></tr>`; }).join('')}</table></div></section>
    <section class="sec" style="max-width:720px"><h2>ابعت تقريرك للمشرف</h2><p class="mut">التقرير فيه اسمك، والدروس اللي خلصتها، ودقتك في كل قسم، وآخر امتحاناتك. مفيش حاجة بتتبعت لوحدها.</p><label for="nm">اسمك</label><div class="fld"><input id="nm" maxlength="60" autocomplete="name" value="${esc(S.name)}"></div><div class="row" style="margin-top:12px"><a class="btn pri" id="wa" target="_blank" rel="noopener">ابعته على واتساب</a><button id="cp">انسخ التقرير</button></div><details style="margin-top:12px"><summary>شوف اللي هيتبعت</summary><p class="msg" id="ms"></p></details></section>
    ${SITE ? '<section class="sec"><h2>انقل تقدمك لجهاز تاني</h2><p class="mut">نزّل نسخة من هنا، وافتحها من الجهاز التاني. مفيش حساب ولا بيانات بتتبعت لأي سيرفر.</p><div class="row"><button id="bk">نزّل نسخة</button><label class="btn" for="bi">افتح نسخة محفوظة</label><input type="file" id="bi" class="sr" accept=".json,application/json"></div><p id="bm" role="status"></p></section>' : ''}
    <div class="row sec"><button id="rs">امسح كل تقدمي</button><small class="mut">${remote ? 'تقدمك محفوظ على حسابك وبيظهر على كل أجهزتك.' : 'تقدمك محفوظ على المتصفح ده.'}</small></div></div>`;
    const upd = () => { const t = report(S.name || 'طالب'); $('#ms').textContent = t; $('#wa').href = WA + encodeURIComponent(t); }; upd();
    $('#nm').oninput = e => { S.name = e.target.value.trim(); save(); upd(); }; $('#cp').onclick = e => copy(report(S.name || 'طالب'), e.target);
    app.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => start(pick(shuf(ALL.filter(q => q.l === b.dataset.tr)).sort((x, y) => (S.q[x.id]?.[2] || 0) - (S.q[y.id]?.[2] || 0)), 10).map(ent), 'practice'));
    $('#dt').onchange = e => { S.date = e.target.value; save(); P.plan(); }; $('#hr').onchange = e => { S.hrs = Math.min(60, Math.max(1, +e.target.value || 6)); save(); P.plan(); };
    if (SITE) {
      $('#bk').onclick = () => { const u = URL.createObjectURL(new Blob([packed()], { type: 'application/json' })), l = document.createElement('a'); l.href = u; l.download = 'fmaa-progress.json'; l.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); };
      $('#bi').onchange = async ev => { try { const o = JSON.parse(await ev.target.files[0].text()); if (!o || typeof o.done !== 'object' || typeof o.q !== 'object') throw 0; merge(o); save(); P.plan(); $('#bm').textContent = 'التقدم اتضاف على الجهاز ده.'; } catch { $('#bm').textContent = 'الملف ده مش نسخة تقدم سليمة.'; } };
    }
    $('#rs').onclick = () => ask('تمسح تقدمك؟', 'الدروس والنتائج والبطاقات هتتمسح ومش هترجع.', 'امسح', () => { const { stu, sd, lang, name } = S; S = { ...JSON.parse(JSON.stringify(blank)), stu, sd, lang, name }; save(); P.plan(); });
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
function liveBar() { const L = liveEx(), b = $('#live'); b.hidden = !L || cur === 'session'; if (!b.hidden) b.innerHTML = `<div class="w"><span>${L.end > Date.now() ? `عندك اختبار مفتوح، فاضل <bdi>${clock(L.end)}</bdi>` : 'وقت الاختبار خلص'}</span><button data-rs="e">${L.end > Date.now() ? 'ارجع له' : 'شوف النتيجة'}</button></div>`; }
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
    pv.innerHTML = `<iframe src="${src}" title="${esc(l.textContent)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p><b>${esc(l.textContent)}</b></p><div class="row"><button id="bkv">ارجع لفيديو الموقع</button><a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">افتحه على يوتيوب</a></div>`;
    $('#bkv').onclick = () => { document.querySelectorAll('.yt .now').forEach(x => x.className = ''); pv.innerHTML = ''; player = new Player(pv, les); };
    pv.scrollIntoView({ block: 'center' }); return;
  }
  d.className = 'yd';
  d.innerHTML = `<iframe src="${src}" title="${esc(l.textContent)}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><p>${esc(l.textContent)}</p><div class="row"><button class="pri" id="dx">اقفل</button><a class="btn" href="${esc(l.href)}" target="_blank" rel="noopener">افتحه على يوتيوب</a></div>`;
  d.showModal(); $('#dx').onclick = () => { d.innerHTML = ''; d.close(); }; d.onclose = () => { d.innerHTML = ''; d.className = ''; d.onclose = null; };
});
addEventListener('hashchange', route); addEventListener('resize', () => lab?.());
addEventListener('keydown', e => {
  if (cur !== 'session' || $('#dlg').open || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || e.altKey) return;
  if ('1234'.includes(e.key)) $(`[data-k="${e.key - 1}"]:not(:disabled)`)?.click(); else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') $('#nx')?.click();
});
if (SITE) {
  const th = $('#th'), dark = () => document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches, lab = () => th.textContent = dark() ? 'فاتح' : 'غامق';
  lab(); th.onclick = () => { const t = dark() ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('fmaa-theme', t); } catch {} lab(); };
  const lx = $('#lgx'), lh = lx.getAttribute('href'); lx.onclick = () => { if (player?.on) player.pause(); lx.href = lh + location.hash; try { localStorage.setItem('fmaa-ui', LANG === 'en' ? 'ar' : 'en'); } catch {} };
  const ib = $('#ins'); let ev = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; ib.hidden = false; }); ib.onclick = () => { ev?.prompt(); ib.hidden = true; }; addEventListener('appinstalled', () => ib.hidden = true);
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register(BASE + 'sw.js').catch(() => {});
}
route();
}
