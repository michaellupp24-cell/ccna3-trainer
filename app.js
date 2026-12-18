/* CCNA 3 Trainer – App-Logik (Vanilla JS, keine Build-Schritte nötig) */
{
  const QS = (window.CCNA_QUESTIONS || []).slice();
  const EXAM_N = 60; // Fragen pro Prüfung, wie in der echten CCNA-3-Abschlussprüfung
  const MODS = window.CCNA_MODULES || {};
  const BY = Object.fromEntries(QS.map(q => [q.id, q]));
  const TYPE_LABEL = { single: 'Single Choice', multi: 'Multiple Choice', match: 'Zuordnen', order: 'Reihenfolge', input: 'Eingabe' };
  const INTERACTIVE = ['match', 'order', 'input'];
  const COLORS = ['#6f7fff', '#22b8c9', '#f08a3c', '#c86bf0', '#3cbf7f', '#f0609a', '#d4a72c', '#4f9dff', '#9b7bff', '#e9704f'];
  const LETTERS = 'ABCDEFGHIJ';

  /* ── Icons ── */
  const I = {
    logo: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 12h3M17 12h3M12 4v3M12 17v3"/><circle cx="12" cy="12" r="3.2"/></svg>',
    cards: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="14" height="14" rx="3"/><path d="M7 3h11a3 3 0 0 1 3 3v11"/></svg>',
    exam: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9 2h6"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8z"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
    up: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 15l6-6 6 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>',
    grip: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
    data: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12M7 10l5 5 5-5M5 21h14"/></svg>'
  };

  /* ── Helpers ── */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = s => esc(s).replace(/`([^`]+)`/g, '<code>$1</code>');
  const strip = s => String(s).replace(/`/g, '');
  const range = n => [...Array(n).keys()];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rnd = (a, b) => a + (Math.random() * (b - a + 1) | 0);
  const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const typeOf = q => TYPE_LABEL[q.type];
  const multiN = q => q.type === 'multi' ? q.a.length : 1;
  const used = q => q.a.filter(v => v !== null);
  const one2one = q => new Set(used(q)).size === used(q).length && q.targets.length >= used(q).length;
  const pad = n => String(n).padStart(2, '0');
  const mmss = ms => { const s = Math.max(0, Math.round(ms / 1000)); return pad(s / 60 | 0) + ':' + pad(s % 60); };
  const dateStr = t => new Date(t).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ', ' + new Date(t).toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' });

  /* ── Persistenz ── */
  const KEY = 'ccna3-ensa-trainer:v1';
  const blank = () => ({ v: 1, progress: {}, stars: {}, exams: [], settings: { theme: 'dark', type: 'all', module: 'all', shuffle: true, examN: 30, examTimer: true, examPass: 70 } });
  const merge = d => { const b = blank(); d = d || {}; return { ...b, ...d, settings: { ...b.settings, ...(d.settings || {}) }, progress: d.progress || {}, stars: d.stars || {}, exams: Array.isArray(d.exams) ? d.exams : [] }; };
  let S = blank();
  try { const raw = localStorage.getItem(KEY); if (raw) S = merge(JSON.parse(raw)); } catch (e) { /* Speicher nicht verfügbar */ }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* ignore */ } };

  const status = id => (S.progress[id] && S.progress[id].status) || 'new';
  const streakOf = id => (S.progress[id] && S.progress[id].streak) || 0;
  function record(id, ok) {
    const p = S.progress[id] || { streak: 0, status: 'new', right: 0, wrong: 0 };
    if (ok) { p.right++; p.streak = Math.min(2, p.streak + 1); p.status = p.streak >= 2 ? 'mastered' : 'learning'; }
    else { p.wrong++; p.streak = 0; p.status = 'wrong'; }
    p.last = Date.now();
    S.progress[id] = p; save();
    return p;
  }

  /* ── Filter ── */
  const typeOk = (q, t = S.settings.type) => t === 'all' || (t === 'interactive' ? INTERACTIVE.includes(q.type) : !INTERACTIVE.includes(q.type));
  const modOk = (q, m = S.settings.module) => m === 'all' || q.m === +m;
  const pool = () => QS.filter(q => typeOk(q) && modOk(q));
  function counts(list) {
    let g = 0, r = 0, l = 0, n = 0;
    for (const q of list) { const s = status(q.id); if (s === 'mastered') g++; else if (s === 'new') n++; else { r++; if (s === 'learning') l++; } }
    return { g, r, l, n, t: list.length };
  }
  const scopeLabel = () => {
    const t = { all: 'Alle Aufgabentypen', interactive: 'Nur Verbinden & Eingeben', mc: 'Nur Multiple Choice' }[S.settings.type];
    const m = S.settings.module === 'all' ? 'alle Module' : 'Modul ' + S.settings.module;
    return t + ' · ' + m;
  };

  /* ── UI-Basis ── */
  const app = $('#app');
  let view = 'home', sess = null, exam = null, lastResult = null, timerId = 0;

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2300);
  }
  function modal(html) {
    const m = $('#modal'); m.innerHTML = '<div class="dlg card" role="dialog" aria-modal="true">' + html + '</div>'; m.classList.add('on');
    const f = m.querySelector('[autofocus]') || m.querySelector('button'); if (f) f.focus();
    return m;
  }
  const closeModal = () => { const m = $('#modal'); m.classList.remove('on'); m.innerHTML = ''; };
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });

  function confetti(el) {
    if (reduced()) return;
    const r = el.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + Math.min(r.height / 2, 160);
    const cols = ['#2fcf9f', '#6f7fff', '#f6bd45', '#ff6f6f', '#22b8c9'];
    for (let i = 0; i < 34; i++) {
      const s = document.createElement('i'); s.className = 'cf';
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 170;
      s.style.cssText = `left:${x}px;top:${y}px;background:${cols[i % cols.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d + 60}px;--r:${rnd(-540, 540)}deg;animation-delay:${Math.random() * 80}ms`;
      document.body.appendChild(s); setTimeout(() => s.remove(), 1300);
    }
  }
  function restartAnim(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

  function topbar(right = '') {
    const dark = S.settings.theme === 'dark';
    return `<header class="top"><div class="in">
      <button class="brand" data-act="home" aria-label="Zum Dashboard"><span class="logo">${I.logo}</span>CCNA 3 Trainer<small>ENSA v7</small></button>
      <span class="sp"></span>${right}
      <button class="ib" data-act="theme" aria-label="${dark ? 'Hellen Modus' : 'Dunklen Modus'} aktivieren">${dark ? I.sun : I.moon}</button>
    </div></header>`;
  }

  function go(v) { view = v; render(); window.scrollTo(0, 0); }
  function render() {
    document.documentElement.className = S.settings.theme === 'light' ? 'light' : 'dark';
    if (view !== 'exam') clearInterval(timerId);
    ({ home: renderHome, session: renderSession, setup: renderSetup, exam: renderExam, result: renderResult })[view]();
  }

  /* ── Donut ── */
  function donut(segs, total, center, size = '') {
    const R = 84, C = 2 * Math.PI * R; let off = 0;
    const arcs = segs.map(s => { const len = total ? s.v / total * C : 0; const html = `<circle class="seg" r="${R}" cx="100" cy="100" stroke="${s.c}" stroke-dasharray="0 ${C}" stroke-dashoffset="${-off}" data-len="${len}" data-c="${C}"></circle>`; off += len; return html; }).join('');
    return `<div class="donut" ${size}><svg viewBox="0 0 200 200" aria-hidden="true"><circle r="${R}" cx="100" cy="100" stroke="var(--grey)"></circle>${arcs}</svg><div class="ctr">${center}</div></div>`;
  }
  function animateDonut(root) {
    const segs = root.querySelectorAll('.seg');
    requestAnimationFrame(() => requestAnimationFrame(() => segs.forEach(s => s.setAttribute('stroke-dasharray', `${s.dataset.len} ${s.dataset.c}`))));
  }
  function countUp(el, to, suffix = '%') {
    if (!el) return;
    if (reduced()) { el.textContent = to + suffix; return; }
    const t0 = performance.now(), d = 1100;
    const step = t => { const k = Math.min(1, (t - t0) / d), e = 1 - (1 - k) ** 3; el.textContent = Math.round(to * e) + suffix; if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }

  /* ════════════════ DASHBOARD ════════════════ */
  function renderHome() {
    const list = pool(), c = counts(list);
    const pct = c.t ? Math.round(c.g / c.t * 100) : 0;
    const due = c.t - c.g;
    const starN = list.filter(q => S.stars[q.id]).length;
    const nAll = QS.length, nInt = QS.filter(q => INTERACTIVE.includes(q.type) && modOk(q)).length, nMc = QS.filter(q => !INTERACTIVE.includes(q.type) && modOk(q)).length, nMod = QS.filter(q => modOk(q)).length;
    const st = S.settings;
    const modRows = Object.keys(MODS).map(k => {
      const ql = QS.filter(q => q.m === +k && typeOk(q)), cc = counts(ql), w = v => cc.t ? (v / cc.t * 100).toFixed(1) : 0;
      return `<button class="modrow${st.module === k ? ' on' : ''}" data-mod="${k}" ${cc.t ? '' : 'disabled'}><span class="no">${pad(k)}</span><span class="nm">${esc(MODS[k])}</span><span class="bar"><i class="g" style="width:${w(cc.g)}%"></i><i class="r" style="width:${w(cc.r)}%"></i></span><span class="ct">${cc.g}/${cc.t}</span></button>`;
    }).join('');
    const hist = S.exams.slice(-5).reverse().map(x => `<li><span>${dateStr(x.d)}<br><span class="mute" style="font-size:13px">${x.c}/${x.n} richtig · ${mmss(x.dur)}</span></span><span class="pct">${x.pct}%</span><span class="badge ${x.pass ? 'ok' : 'no'}">${x.pass ? 'Bestanden' : 'Nicht bestanden'}</span></li>`).join('');

    app.innerHTML = topbar(`<button class="ib" data-act="data">${I.data}<span class="lbl">Daten</span></button>`) + `
    <main class="wrap home">
      <section class="hero">
        <div class="card donutcard">
          <div class="dhead"><h1>Dein Lernstand</h1><p class="mute">${esc(scopeLabel())} · ${c.t} Fragen</p></div>
          <div class="donutbox">
            ${donut([{ v: c.g, c: 'var(--green)' }, { v: c.r, c: 'var(--red)' }], c.t, `<b id="pct">0%</b><span>${c.g} von ${c.t} bestanden</span>`)}
            <ul class="legend">
              <li><i class="g"></i><span>Bestanden <span class="mute">(2× richtig)</span></span><b>${c.g}</b></li>
              <li class="click" data-act="wronglist" role="button" tabindex="0" title="Nur falsch beantwortete Fragen üben"><i class="r"></i><span>In Wiederholung <span class="go">→ Falsche üben</span></span><b>${c.r}</b>${c.r ? `<small>${c.r - c.l} zuletzt falsch · ${c.l} mit 1/2 richtig</small>` : ''}</li>
              <li><i class="n"></i><span>Offen</span><b>${c.n}</b></li>
            </ul>
          </div>
        </div>
        <div class="modes">
          <button class="mode" style="--c:var(--acc)" data-act="learn" ${due ? '' : 'disabled'}><span class="ic">${I.cards}</span><span class="meta">${due ? Math.min(10, due) + ' Karten' : 'Alles bestanden'}</span><h3>Karteikarten</h3><p>Kurze Runde mit ${Math.min(10, due) || 10} zufälligen offenen Karten. Falsche Karten kommen nach ein paar Karten wieder.</p></button>
          <button class="mode" style="--c:#8b5cf6" data-act="learnall"><span class="ic">${I.cards}</span><span class="meta">${QS.length} Karten</span><h3>Alle Karteikarten</h3><p>Wirklich alle ${QS.length} Aufgaben in einem Stapel – unabhängig von Modul- und Typ-Filter, auch bereits bestandene.</p></button>
          <button class="mode" style="--c:#22b8c9" data-act="setup" ${c.t ? '' : 'disabled'}><span class="ic">${I.exam}</span><span class="meta">${Math.min(EXAM_N, c.t)} Fragen</span><h3>Prüfungssimulation</h3><p>${c.t >= EXAM_N ? EXAM_N + ' zufällige Fragen wie in der echten Prüfung' : 'Alle ' + c.t + ' Fragen der aktuellen Auswahl (echte Prüfung: ' + EXAM_N + ')'}, optionaler Timer, Auswertung erst am Ende.</p></button>
          <button class="mode" style="--c:var(--gold)" data-act="star" ${starN ? '' : 'disabled'}><span class="ic">${I.star}</span><span class="meta">${starN} markiert</span><h3>Schwere Fragen</h3><p>${starN ? 'Übe gezielt alle Fragen, die du mit dem Stern markiert hast.' : 'Markiere Fragen mit dem Stern oben rechts auf jeder Karte.'}</p></button>
        </div>
      </section>

      <section class="card filters">
        <span class="lab">Aufgabentyp</span>
        <div class="seg" role="group" aria-label="Aufgabentyp">
          <button data-type="all" class="${st.type === 'all' ? 'on' : ''}">Alle<span>${nMod}</span></button>
          <button data-type="interactive" class="${st.type === 'interactive' ? 'on' : ''}">Verbinden & Eingeben<span>${nInt}</span></button>
          <button data-type="mc" class="${st.type === 'mc' ? 'on' : ''}">Multiple Choice<span>${nMc}</span></button>
        </div>
        <span class="lab">Modul</span>
        <select id="modsel" aria-label="Modul">
          <option value="all">Alle Module (${nAll})</option>
          ${Object.keys(MODS).map(k => `<option value="${k}" ${st.module === k ? 'selected' : ''}>Modul ${k} – ${esc(MODS[k])}</option>`).join('')}
        </select>
        <label class="tog"><input type="checkbox" id="shuf" ${st.shuffle ? 'checked' : ''}>Karten mischen</label>
      </section>

      <section class="grid2">
        <div class="card panel"><h2>Fortschritt nach Modul <small>Klick filtert</small></h2><div class="mods">${modRows}</div></div>
        <div class="card panel">
          <h2>Prüfungsverlauf <small>${S.exams.length} gesamt</small></h2>
          ${hist ? `<ul class="hist">${hist}</ul>` : '<p class="empty">Noch keine Prüfung absolviert.</p>'}
          <h2>Lernstand sichern</h2>
          <div class="datarow">
            <button class="btn" data-act="export">Exportieren</button>
            <button class="btn" data-act="import">Importieren</button>
            <button class="btn ghost danger" data-act="reset">Zurücksetzen</button>
          </div>
          <p class="note">Der Lernstand wird automatisch in diesem Browser gespeichert. ${QS.length} Fragen im Katalog, davon ${QS.filter(q => INTERACTIVE.includes(q.type)).length} Zuordnungs-, Reihenfolge- und Eingabeaufgaben.</p>
        </div>
      </section>
    </main>`;
    animateDonut(app); countUp($('#pct'), pct);
    $('#modsel').onchange = e => { S.settings.module = e.target.value; save(); render(); };
    $('#shuf').onchange = e => { S.settings.shuffle = e.target.checked; save(); };
  }

  /* ════════════════ FRAGE-RENDERER ════════════════ */
  function initState(q) {
    switch (q.type) {
      case 'single': case 'multi': return { perm: shuffle(range(q.o.length)), sel: [] };
      case 'match': return { ip: shuffle(range(q.items.length)), tp: shuffle(range(q.targets.length)), map: q.items.map(() => null), pick: null };
      case 'order': { let l = shuffle(range(q.items.length)); let n = 0; while (l.every((v, i) => v === i) && n++ < 10) l = shuffle(l); return { list: l, pick: null }; }
      case 'input': return { vals: q.fields.map(() => '') };
    }
  }
  function complete(q, st) {
    switch (q.type) {
      case 'single': return st.sel.length === 1;
      case 'multi': return st.sel.length === q.a.length;
      case 'match': return st.map.filter(v => v !== null).length >= used(q).length;
      case 'order': return true;
      case 'input': return st.vals.every(v => v.trim() !== '');
    }
  }
  function touched(q, st) {
    switch (q.type) {
      case 'single': case 'multi': return st.sel.length > 0;
      case 'match': return st.map.some(v => v !== null);
      case 'order': return !!st.moved;
      case 'input': return st.vals.some(v => v.trim() !== '');
    }
  }

  /* Eingabe-Validierung */
  const norm = s => String(s).trim().toLowerCase().replace(/\s+/g, ' ');
  const normVal = s => norm(s).replace(/[„“"'!?]/g, '').replace(/[.,;]+$/, '').replace(/[-_/]/g, ' ').replace(/\s+/g, ' ').trim();
  const cliPrep = s => norm(s).replace(/\b([a-z-]+)\s+(\d+\/[\d/.:]*)/g, '$1$2');
  const IFACE = /^([a-z-]+)(\d[\d/.:]*)$/;
  function tokMatch(u, x, xRaw) {
    if (u === x) return true;
    const a = u.match(IFACE), b = x.match(IFACE);
    if (a && b) return a[2] === b[2] && b[1].startsWith(a[1]);
    if (/[A-Z0-9]/.test(xRaw)) return false;           // Zahlen, IPs, Namen: exakt
    return u.length >= 1 && x.startsWith(u);           // Cisco-Abkürzung eines Schlüsselworts
  }
  function cliMatch(user, expected) {
    const u = cliPrep(user).split(' '), raw = String(expected).trim().replace(/\s+/g, ' ').split(' '), e = cliPrep(expected).split(' ');
    if (u.length !== e.length || raw.length !== e.length) return u.join(' ') === e.join(' ');
    return u.every((t, i) => tokMatch(t, e[i], raw[i]));
  }
  const fieldOk = (q, f, v) => f.a.some(x => q.cli ? cliMatch(v, x) : normVal(v) === normVal(x));

  function grade(q, st) {
    switch (q.type) {
      case 'single': return st.sel[0] === q.a;
      case 'multi': return st.sel.length === q.a.length && q.a.every(i => st.sel.includes(i));
      case 'match': return st.map.every((t, i) => t === q.a[i]);
      case 'order': return st.list.every((v, i) => v === i);
      case 'input': return q.fields.every((f, i) => fieldOk(q, f, st.vals[i]));
    }
  }
  const exhibit = q => q.img ? `<figure class="exhibit"><button type="button" data-zoom="${esc(q.img)}" aria-label="Abbildung vergrößern"><img src="${esc(q.img)}" alt="Abbildung zur Frage" loading="lazy"></button><figcaption>Abbildung · zum Vergrößern antippen</figcaption></figure>` : '';
  function hintFor(q) {
    switch (q.type) {
      case 'single': return `Wähle eine Antwort. <span class="kbd">1</span>–<span class="kbd">${q.o.length}</span> wählt, <span class="kbd">Enter</span> bestätigt.`;
      case 'multi': return `Wähle <b>${q.a.length}</b> Antworten. <span class="kbd">1</span>–<span class="kbd">${q.o.length}</span> wählt, <span class="kbd">Enter</span> bestätigt.`;
      case 'match': return (one2one(q) ? (used(q).length < q.items.length ? 'Ordne jedem Ziel rechts genau einen Begriff links zu.' : 'Ordne jedem Begriff links genau ein Ziel rechts zu.') + (q.targets.length > used(q).length ? ' Nicht alle Ziele werden verwendet.' : '') : 'Ordne jedes Element einer Kategorie zu – Kategorien können mehrfach verwendet werden.') + (used(q).length < q.items.length ? ' Nicht alle Begriffe werden verwendet – Ablenker bleiben übrig.' : '') + ' Ziehen oder erst links, dann rechts klicken. <span class="kbd">1</span>–<span class="kbd">9</span> wählt links, <span class="kbd">A</span>–<span class="kbd">H</span> ordnet zu.';
      case 'order': return 'Ziehe die Einträge in die richtige Reihenfolge – oder nutze die Pfeile bzw. klicke zwei Einträge nacheinander an, um sie zu verschieben.';
      case 'input': return q.cli ? 'Gib den Befehl ein. Gängige Cisco-Abkürzungen wie <code>conf t</code> oder <code>int g0/0/0</code> werden akzeptiert.' : 'Gib den Wert bzw. Begriff ein. Groß-/Kleinschreibung spielt keine Rolle.';
    }
  }

  function bodyHTML(q, st, rv) {
    if (q.type === 'single' || q.type === 'multi') {
      return '<div class="opts">' + st.perm.map((oi, k) => {
        const sel = st.sel.includes(oi), right = q.type === 'single' ? oi === q.a : q.a.includes(oi);
        let cls = 'opt' + (sel ? ' sel' : ''), tag = '';
        if (rv) { if (right) { cls += ' ok'; tag = sel ? 'Richtig gewählt' : 'Richtige Antwort'; } else if (sel) { cls += ' bad'; tag = 'Falsch gewählt'; } }
        return `<button class="${cls}" data-o="${oi}" ${rv ? 'disabled' : ''} aria-pressed="${sel}"><span class="key">${k + 1}</span><span class="mk ${q.type === 'multi' ? 'box' : 'radio'}"></span><span class="otx">${fmt(q.o[oi])}${tag ? `<span class="tag" style="display:block">${tag}</span>` : ''}</span></button>`;
      }).join('') + '</div>';
    }
    if (q.type === 'match') {
      const L = ti => LETTERS[st.tp.indexOf(ti)];
      const items = st.ip.map((ii, k) => {
        const t = st.map[ii], col = COLORS[k % COLORS.length];
        let cls = 'mi' + (st.pick === ii && !rv ? ' pick' : '') + (t !== null ? ' set' : '');
        let fix = '';
        if (rv) { if (t === q.a[ii]) cls += ' ok'; else { cls += ' bad'; fix = q.a[ii] === null ? '<span class="fix">Richtig: nicht zuordnen (Ablenker)</span>' : `<span class="fix">Richtig: ${L(q.a[ii])} – ${fmt(q.targets[q.a[ii]])}</span>`; } }
        const pill = t !== null ? `<span class="pill" ${rv ? '' : `data-un="${ii}" title="Verbindung lösen"`}>${L(t)}${rv ? '' : '<i>×</i>'}</span>` : `<span class="pill empty">?</span>`;
        return `<div class="${cls}" data-i="${ii}" style="--c:${col}" tabindex="${rv ? -1 : 0}" role="button" aria-label="Begriff ${k + 1}"><span class="num">${k + 1}</span><span class="tx">${fmt(q.items[ii])}</span>${pill}${fix}</div>`;
      }).join('');
      const targets = st.tp.map((ti, k) => {
        const dots = st.ip.map((ii, kk) => st.map[ii] === ti ? `<span class="dot" style="--c:${COLORS[kk % COLORS.length]}" ${rv ? '' : `data-un="${ii}" title="Verbindung lösen"`}>${kk + 1}${rv ? '' : '<em>×</em>'}</span>` : '').join('');
        return `<div class="mt${st.pick !== null && !rv ? ' armed' : ''}${st.snap === ti ? ' snap' : ''}" data-t="${ti}" tabindex="${rv ? -1 : 0}" role="button"><span class="lt">${LETTERS[k]}</span><span class="tx">${fmt(q.targets[ti])}</span><span class="dots">${dots}</span></div>`;
      }).join('');
      st.snap = null;
      return `<div class="match"><div class="mcol"><div class="mh">${one2one(q) ? 'Begriffe' : 'Elemente'}</div>${items}</div><div class="mcol"><div class="mh">${one2one(q) ? 'Zuordnung' : 'Kategorien'}</div>${targets}</div></div>` + (rv ? `<div class="mlegend"><span><i class="ok"></i>richtige Verbindung (Lösung)</span>${q.items.some((_, i) => st.map[i] !== null && st.map[i] !== q.a[i]) ? '<span><i class="bad"></i>deine falsche Zuordnung</span>' : ''}</div>` : '');
    }
    if (q.type === 'order') {
      const n = st.list.length;
      return '<div class="olist">' + st.list.map((ii, pos) => {
        let cls = 'orow' + (st.pick === pos && !rv ? ' pick' : ''), tail;
        if (rv) { cls += ii === pos ? ' ok' : ' bad'; tail = ii === pos ? '' : `<span class="fix">gehört auf Platz ${ii + 1}</span>`; }
        else tail = `<span class="mv"><button data-mv="-1" data-p="${pos}" ${pos === 0 ? 'disabled' : ''} aria-label="Nach oben">${I.up}</button><button data-mv="1" data-p="${pos}" ${pos === n - 1 ? 'disabled' : ''} aria-label="Nach unten">${I.down}</button></span>`;
        return `<div class="${cls}" data-p="${pos}"><span class="grip">${rv ? '' : I.grip}</span><span class="pos">${pos + 1}</span><span class="tx">${fmt(q.items[ii])}</span>${tail}</div>`;
      }).join('') + '</div>';
    }
    if (q.type === 'input') {
      const line = (f, k) => {
        const v = st.vals[k]; let cls = '', exp = '';
        if (rv) {
          const ok = fieldOk(q, f, v); cls = ok ? ' ok' : ' bad';
          const full = f.a[0];
          exp = ok ? (norm(v) !== norm(full) ? `<span class="exp">Vollständig: ${esc(full)}</span>` : '') : `<span class="exp">Erwartet: ${esc(full)}${f.a.length > 1 ? ` <span style="opacity:.7">(oder: ${f.a.slice(1).map(esc).join(' | ')})</span>` : ''}</span>`;
        }
        return q.cli
          ? `<div class="tline${cls}"><span class="pr">${esc(f.p)}</span><input data-f="${k}" value="${esc(v)}" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="${esc(f.p)}" ${rv ? 'readonly' : ''}>${exp}</div>`
          : `<label class="${cls.trim()}">${esc(f.p)}<input data-f="${k}" value="${esc(v)}" autocomplete="off" autocapitalize="off" spellcheck="false" ${rv ? 'readonly' : ''}>${exp}</label>`;
      };
      return q.cli ? `<div class="term"><div class="bar3"><i></i><i></i><i></i></div>${q.fields.map(line).join('')}</div>` : `<div class="val">${q.fields.map(line).join('')}</div>`;
    }
  }

  /* Montiert eine Frage in ein Element; o = { reveal, onChange } */
  function drawQ(el, q, st, o) {
    el._q = q; el._st = st; el._o = o;
    el.innerHTML = bodyHTML(q, st, o.reveal);
    if (!el._bound) { bindQ(el); el._bound = true; }
    if (q.type === 'match') {
      drawLines(el);
      if (!el._ro && window.ResizeObserver) { el._ro = new ResizeObserver(() => el._q && el._q.type === 'match' && drawLines(el)); el._ro.observe(el); }
    }
  }
  /* Verbindungslinien Begriff → Ziel */
  function drawLines(el) {
    const box = el.querySelector('.match'); if (!box) return;
    let svg = box.querySelector('svg.links');
    if (!svg) { svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('class', 'links'); svg.setAttribute('aria-hidden', 'true'); box.prepend(svg); }
    const q = el._q, st = el._st, rv = el._o && el._o.reveal;
    const W = box.offsetWidth, H = box.offsetHeight;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.setAttribute('width', W); svg.setAttribute('height', H);
    const stacked = box.querySelector('.mcol') && box.querySelectorAll('.mcol')[1].offsetTop > 10;
    if (stacked) { svg.innerHTML = ''; return; }
    // Linien sammeln: vor dem Prüfen die eigenen Zuordnungen, danach zusätzlich die Lösung
    const lines = [];
    st.ip.forEach((ii, k) => {
      const t = st.map[ii], sol = q.a[ii];
      if (!rv) { if (t !== null) lines.push({ ii, t, col: COLORS[k % COLORS.length] }); return; }
      if (t !== null && t !== sol) lines.push({ ii, t, col: 'var(--red)', dash: true });
      if (sol !== null) lines.push({ ii, t: sol, col: 'var(--green)', sol: t !== sol });
    });
    let out = '';
    lines.forEach(L => {
      const mi = box.querySelector(`.mi[data-i="${L.ii}"]`), mt = box.querySelector(`.mt[data-t="${L.t}"]`); if (!mi || !mt) return;
      const same = lines.filter(x => x.t === L.t), n = same.length, pos = same.indexOf(L);
      const x1 = mi.offsetLeft + mi.offsetWidth, y1 = mi.offsetTop + mi.offsetHeight / 2;
      const x2 = mt.offsetLeft, y2 = mt.offsetTop + mt.offsetHeight / 2 + (n > 1 ? (pos - (n - 1) / 2) * Math.min(14, (mt.offsetHeight - 20) / n) : 0);
      const dx = Math.max(24, (x2 - x1) / 2), col = L.col;
      out += `<path d="M${x1} ${y1} C${x1 + dx} ${y1} ${x2 - dx} ${y2} ${x2 - 7} ${y2}" stroke="${col}"${L.dash ? ' stroke-dasharray="6 5" opacity=".85"' : ''}${L.sol ? ' class="sol"' : ''}/>`
        + `<circle cx="${x1}" cy="${y1}" r="4.5" fill="${col}"/>`
        + `<path class="hd" d="M${x2 - 9} ${y2 - 6} L${x2} ${y2} L${x2 - 9} ${y2 + 6} Z" fill="${col}"/>`;
    });
    svg.innerHTML = out;
  }
  const redraw = el => drawQ(el, el._q, el._st, el._o);
  const changed = el => { el._o.onChange && el._o.onChange(); };

  function matchAssign(el, i, t) {
    const q = el._q, st = el._st;
    if (one2one(q)) st.map.forEach((v, j) => { if (v === t && j !== i) st.map[j] = null; });
    st.map[i] = t; st.snap = t;
    const nextFree = st.ip.find(ii => st.map[ii] === null);
    st.pick = nextFree === undefined ? null : nextFree;
    redraw(el); changed(el);
  }
  function orderMove(el, from, to) {
    const st = el._st; if (from === to) return;
    const [x] = st.list.splice(from, 1); st.list.splice(to, 0, x); st.pick = null; st.moved = true;
    redraw(el); changed(el);
  }
  function toggleOpt(el, oi) {
    const q = el._q, st = el._st;
    if (q.type === 'single') st.sel = [oi];
    else st.sel = st.sel.includes(oi) ? st.sel.filter(x => x !== oi) : [...st.sel, oi];
    redraw(el); changed(el);
  }

  function bindQ(el) {
    let drag = null, suppress = false;
    el.addEventListener('click', e => {
      if (suppress) { suppress = false; return; }
      const q = el._q, st = el._st; if (el._o.reveal) return;
      const opt = e.target.closest('.opt'); if (opt) return toggleOpt(el, +opt.dataset.o);
      if (q.type === 'match') {
        const un = e.target.closest('[data-un]');
        if (un) { st.map[+un.dataset.un] = null; st.pick = +un.dataset.un; redraw(el); changed(el); return; }
        const mi = e.target.closest('.mi'); if (mi) { const i = +mi.dataset.i; st.pick = st.pick === i ? null : i; redraw(el); return; }
        const mt = e.target.closest('.mt');
        if (mt) { if (st.pick === null) { toast('Wähle zuerst links einen Begriff.'); return; } matchAssign(el, st.pick, +mt.dataset.t); }
        return;
      }
      if (q.type === 'order') {
        const mv = e.target.closest('[data-mv]');
        if (mv) { const p = +mv.dataset.p; orderMove(el, p, p + +mv.dataset.mv); return; }
        const row = e.target.closest('.orow'); if (!row) return;
        const p = +row.dataset.p;
        if (st.pick === null) { st.pick = p; redraw(el); } else if (st.pick === p) { st.pick = null; redraw(el); } else orderMove(el, st.pick, p);
      }
    });
    el.addEventListener('keydown', e => {
      if (e.key !== ' ' && e.key !== 'Enter') return;
      const t = e.target.closest('.mi,.mt'); if (!t) return;
      e.preventDefault(); e.stopPropagation(); t.click();
    });
    el.addEventListener('input', e => {
      const f = e.target.dataset.f; if (f === undefined) return;
      el._st.vals[+f] = e.target.value; changed(el);
    });
    /* Drag & Drop mit Maus/Stift (Touch nutzt Klick-zu-Verbinden) */
    el.addEventListener('pointerdown', e => {
      if (el._o.reveal || e.button !== 0 || e.pointerType === 'touch') return;
      if (e.target.closest('[data-un],[data-mv],input')) return;
      const src = e.target.closest('.mi,.orow'); if (!src) return;
      drag = { src, x: e.clientX, y: e.clientY, on: false, ghost: null, over: null };
      const move = ev => {
        if (!drag) return;
        if (!drag.on) {
          if (Math.hypot(ev.clientX - drag.x, ev.clientY - drag.y) < 6) return;
          drag.on = true; const r = src.getBoundingClientRect();
          const g = src.cloneNode(true); g.classList.add('dragghost'); g.classList.remove('pick');
          g.style.width = r.width + 'px'; g.style.left = r.left + 'px'; g.style.top = r.top + 'px';
          drag.dx = drag.x - r.left; drag.dy = drag.y - r.top; document.body.appendChild(g); drag.ghost = g; src.classList.add('drag');
        }
        drag.ghost.style.left = ev.clientX - drag.dx + 'px'; drag.ghost.style.top = ev.clientY - drag.dy + 'px';
        const hit = document.elementFromPoint(ev.clientX, ev.clientY);
        const over = hit && hit.closest(src.classList.contains('mi') ? '.mt' : '.orow');
        const ok = over && el.contains(over) ? over : null;
        if (ok !== drag.over) { drag.over && drag.over.classList.remove('hover'); ok && ok.classList.add('hover'); drag.over = ok; }
      };
      const up = () => {
        removeEventListener('pointermove', move); removeEventListener('pointerup', up); removeEventListener('pointercancel', up);
        const d = drag; drag = null; if (!d || !d.on) return;
        suppress = true; setTimeout(() => { suppress = false; }, 0);
        d.ghost.remove(); d.src.classList.remove('drag');
        if (!d.over) return;
        if (d.src.classList.contains('mi')) matchAssign(el, +d.src.dataset.i, +d.over.dataset.t);
        else orderMove(el, +d.src.dataset.p, +d.over.dataset.p);
      };
      addEventListener('pointermove', move); addEventListener('pointerup', up); addEventListener('pointercancel', up);
    });
  }

  /* Tastatur innerhalb einer Frage (Ziffern/Buchstaben) */
  function keyQ(el, e) {
    const q = el._q, st = el._st; if (!q || el._o.reveal) return false;
    if (e.target.matches('input,textarea,select')) return false;
    const k = e.key;
    if ((q.type === 'single' || q.type === 'multi') && /^[1-9]$/.test(k)) { const oi = st.perm[+k - 1]; if (oi !== undefined) { toggleOpt(el, oi); return true; } }
    if (q.type === 'match') {
      if (/^[1-9]$/.test(k)) { const ii = st.ip[+k - 1]; if (ii !== undefined) { st.pick = st.pick === ii ? null : ii; redraw(el); return true; } }
      const li = LETTERS.indexOf(k.toUpperCase());
      if (k.length === 1 && li >= 0 && li < st.tp.length && st.pick !== null) { matchAssign(el, st.pick, st.tp[li]); return true; }
    }
    return false;
  }

  function answerText(q, st) {
    switch (q.type) {
      case 'single': case 'multi': return st.sel.length ? st.sel.map(i => strip(q.o[i])) : ['– keine Antwort –'];
      case 'match': return q.items.map((it, i) => `${strip(it)} → ${st.map[i] === null ? '?' : strip(q.targets[st.map[i]])}`);
      case 'order': return st.list.map((ii, p) => `${p + 1}. ${strip(q.items[ii])}`);
      case 'input': return q.fields.map((f, i) => `${f.p} ${st.vals[i] || '–'}`);
    }
  }
  function solutionText(q) {
    switch (q.type) {
      case 'single': return [strip(q.o[q.a])];
      case 'multi': return q.a.map(i => strip(q.o[i]));
      case 'match': return q.items.map((it, i) => `${strip(it)} → ${q.a[i] === null ? 'nicht zuordnen (Ablenker)' : strip(q.targets[q.a[i]])}`);
      case 'order': return q.items.map((it, i) => `${i + 1}. ${strip(it)}`);
      case 'input': return q.fields.map(f => `${f.p} ${f.a[0]}`);
    }
  }

  function chips(q) { return `<span class="chip">Modul ${q.m}</span><span class="chip t">${typeOf(q)}</span>`; }
  function streakHTML(id) {
    const s = status(id), n = streakOf(id);
    if (s === 'mastered') return `<span class="streak ok" title="Bestanden">${I.check}Bestanden</span>`;
    return `<span class="streak" title="${n}/2 richtig in Folge"><i class="${n >= 1 ? 'f' : ''}"></i><i class="${n >= 2 ? 'f' : ''}"></i></span>`;
  }
  const starBtn = id => `<button class="star${S.stars[id] ? ' on' : ''}" data-star="${id}" aria-pressed="${!!S.stars[id]}" aria-label="Als schwer markieren" title="Als schwere Frage markieren">${I.star}</button>`;
  function toggleStar(btn) {
    const id = btn.dataset.star; if (S.stars[id]) delete S.stars[id]; else S.stars[id] = true; save();
    btn.classList.toggle('on', !!S.stars[id]); btn.setAttribute('aria-pressed', !!S.stars[id]);
    if (S.stars[id]) restartAnim(btn, 'pop');
    toast(S.stars[id] ? 'Als schwere Frage markiert' : 'Markierung entfernt');
  }

  /* ════════════════ LERNSITZUNG (Karteikarten & Stern) ════════════════ */
  function startSession(kind, ids, title) {
    if (!ids.length) { toast('Keine passenden Fragen.'); return; }
    const queue = S.settings.shuffle ? shuffle(ids) : ids.slice();
    sess = { kind, title, queue, ids: ids.slice(), total: ids.length, cleared: 0, answered: 0, right: 0, newlyMastered: 0 };
    nextCard(); go('session');
  }
  function nextCard() {
    sess.cur = sess.queue.shift() || null; sess.checked = false; sess.ok = null;
    if (sess.cur) sess.st = initState(BY[sess.cur]);
  }

  /* Farbige Stapel-Leiste wie bei StudySmarter: grün = bestanden, hellgrün = 1/2, rot = falsch, grau = offen */
  const SEGS = [['mastered', 'gewusst'], ['learning', '1× richtig'], ['wrong', 'falsch'], ['new', 'offen']];
  function segCounts(s) {
    const c = { mastered: 0, learning: 0, wrong: 0, new: 0 };
    for (const id of s.ids) c[status(id)]++;
    return c;
  }
  function segBar(s) {
    const c = segCounts(s), n = s.ids.length || 1;
    return `<div class="segwrap" id="segbar"><div class="stackbar" role="img" aria-label="${SEGS.map(([k, l]) => c[k] + ' ' + l).join(', ')}">${SEGS.map(([k]) => `<i class="s-${k}" style="width:${c[k] / n * 100}%"></i>`).join('')}</div>
      <div class="seglg">${SEGS.map(([k, l]) => `<span class="s-${k}"><i></i><b>${c[k]}</b> ${l}</span>`).join('')}</div></div>`;
  }
  function updateSegBar(s) {
    const el = $('#segbar'); if (!el) return;
    const c = segCounts(s), n = s.ids.length || 1;
    SEGS.forEach(([k]) => { el.querySelector(`.stackbar .s-${k}`).style.width = c[k] / n * 100 + '%'; const b = el.querySelector(`.seglg .s-${k} b`); if (+b.textContent !== c[k]) { b.textContent = c[k]; restartAnim(b.parentNode, 'pop'); } });
  }
  function renderSession() {
    const s = sess;
    const pct = s.total ? s.cleared / s.total * 100 : 0;
    const head = `<div class="sbar"><span class="ttl" style="--c:${s.kind === 'star' ? 'var(--gold)' : 'var(--acc)'}"><i></i>${esc(s.title)}</span><span class="sp"></span>
      <span class="stat">Im Stapel <b>${s.queue.length + (s.cur ? 1 : 0)}</b></span><span class="stat">${s.kind === 'star' ? 'Geschafft' : 'Bestanden'} <b>${s.cleared}</b>/${s.total}</span></div>
      ${segBar(s)}`;
    if (!s.cur) {
      const quote = s.answered ? Math.round(s.right / s.answered * 100) : 0;
      app.innerHTML = topbar() + `<main class="wrap">${head}<div class="card done"><div class="big">${I.check}</div>
        <h2>${s.kind === 'star' ? 'Stern-Runde geschafft' : 'Stapel geschafft'}</h2>
        <p>${s.kind === 'star' ? 'Alle markierten Fragen wurden in dieser Runde richtig beantwortet.' : 'Alle Karten dieses Stapels sind jetzt bestanden.'}</p>
        <div class="kpis"><div><b>${s.answered}</b><span>Antworten</span></div><div><b>${quote}%</b><span>Trefferquote</span></div><div><b>${s.newlyMastered}</b><span>neu bestanden</span></div></div>
        <div class="row"><button class="btn primary" data-act="home">Zum Dashboard</button></div></div></main>`;
      return;
    }
    const q = BY[s.cur];
    app.innerHTML = topbar(`<button class="ib" data-act="home">${I.back}<span class="lbl">Beenden</span></button>`) + `<main class="wrap">${head}
      <div class="stage">
        <article class="card qcard in" id="qcard">
          <div class="qtop"><div class="chips">${chips(q)}</div><span id="streak">${streakHTML(q.id)}</span>${starBtn(q.id)}</div>
          <h2 class="qtext">${fmt(q.q)}</h2>${exhibit(q)}
          <p class="qhint">${hintFor(q)}</p>
          <div id="qbody"></div>
          <div id="fb"></div>
        </article>
        <div class="actions"><span class="hint"><span class="kbd">Enter</span> ${'prüfen / weiter'}</span><span class="sp"></span><button class="btn" data-act="skip">Überspringen</button><button class="btn primary" id="go" data-act="primary">Prüfen</button></div>
      </div></main>`;
    const body = $('#qbody');
    drawQ(body, q, s.st, { reveal: false, onChange: syncGo });
    syncGo();
    const first = body.querySelector('input'); if (first) first.focus();
  }
  function syncGo() {
    const b = $('#go'); if (!b || !sess || !sess.cur) return;
    const q = BY[sess.cur];
    if (sess.checked) { b.textContent = 'Weiter'; b.disabled = false; }
    else { b.textContent = 'Prüfen'; b.disabled = !complete(q, sess.st); }
  }
  function sessionPrimary() {
    const s = sess, q = BY[s.cur], card = $('#qcard');
    if (s.checked) { nextCard(); renderSession(); return; }
    if (!complete(q, s.st)) { restartAnim(card, 'shake'); toast(q.type === 'multi' ? `Bitte genau ${q.a.length} Antworten wählen.` : 'Bitte die Aufgabe vollständig bearbeiten.'); return; }
    const ok = grade(q, s.st), before = status(q.id), p = record(q.id, ok);
    s.checked = true; s.ok = ok; s.answered++; if (ok) s.right++;
    const mastered = ok && p.status === 'mastered';
    if (mastered && before !== 'mastered') s.newlyMastered++;
    // Wiedervorlage
    if (s.kind === 'learn') {
      if (mastered) s.cleared++;
      else s.queue.splice(Math.min(s.queue.length, ok ? rnd(4, 6) : rnd(2, 4)), 0, q.id);
    } else {
      if (ok) s.cleared++; else s.queue.splice(Math.min(s.queue.length, rnd(2, 4)), 0, q.id);
    }
    const body = $('#qbody'); body._o.reveal = true; redraw(body);
    $('#streak').innerHTML = streakHTML(q.id);
    updateSegBar(s);
    let line;
    if (!ok) line = 'Zähler zurückgesetzt (0/2). Die Frage kommt in ein paar Karten wieder.';
    else if (mastered) line = before === 'mastered' ? 'Weiterhin bestanden.' : '2/2 – Bestanden und dauerhaft gespeichert.';
    else line = '1/2 – noch einmal richtig beantworten, dann ist die Frage bestanden. Sie kommt in ein paar Karten wieder.';
    if (s.kind === 'star' && ok) line += ' Für diese Stern-Runde erledigt.';
    $('#fb').innerHTML = `<div class="fb ${ok ? 'ok' : 'bad'}"><h4>${ok ? I.check + 'Richtig' : I.x + 'Leider falsch'}</h4><p class="st">${line}</p><p>${fmt(q.e || '')}</p></div>`;
    restartAnim(card, ok ? (mastered ? 'glow' : 'in') : 'shake');
    if (ok) card.classList.remove('in');
    if (mastered && before !== 'mastered') confetti(card);
    // Fortschrittsbalken aktualisieren
    const bar = app.querySelector('.prog i'); if (bar) bar.style.width = (s.total ? s.cleared / s.total * 100 : 0) + '%';
    syncGo(); $('#go').focus();
  }
  function sessionSkip() {
    const s = sess; if (s.checked) { nextCard(); renderSession(); return; }
    s.queue.splice(Math.min(s.queue.length, rnd(3, 6)), 0, s.cur); nextCard(); renderSession();
  }

  /* ════════════════ PRÜFUNG ════════════════ */
  function renderSetup() {
    const n = pool().length, st = S.settings;
    st.examN = Math.min(EXAM_N, n);
    app.innerHTML = topbar(`<button class="ib" data-act="home">${I.back}<span class="lbl">Zurück</span></button>`) + `<main class="wrap">
      <div class="card setup">
        <h2>Prüfungssimulation</h2>
        <p>${esc(scopeLabel())} · ${n} Fragen im Pool. Die Auswertung erfolgt erst am Ende; der Karteikarten-Lernstand bleibt unverändert.</p>
        <div class="field"><span>Anzahl Fragen</span><b>${st.examN} Fragen</b><span class="mute">${st.examN === EXAM_N ? 'wie in der echten Prüfung' : 'alle Fragen der aktuellen Auswahl (weniger als ' + EXAM_N + ')'}</span></div>
        <div class="field"><span>Bestehensgrenze</span><div class="seg" id="xp">${[70, 80].map(x => `<button data-v="${x}" class="${st.examPass === x ? 'on' : ''}">${x} %</button>`).join('')}</div></div>
        <div class="field"><label class="tog"><input type="checkbox" id="xt" ${st.examTimer ? 'checked' : ''}>Countdown-Timer (<span id="xmin"></span> Minuten)</label></div>
        <div class="actions"><span class="sp"></span><button class="btn primary" data-act="examgo">Prüfung starten ${I.next}</button></div>
      </div></main>`;
    const mins = () => Math.ceil(st.examN * 1.5);
    $('#xmin').textContent = mins();
    const seg = (id, key) => $(id).addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; st[key] = +b.dataset.v; save(); $(id).querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); $('#xmin').textContent = mins(); });
    seg('#xp', 'examPass');
    $('#xt').onchange = e => { st.examTimer = e.target.checked; save(); };
  }
  function startExam() {
    const st = S.settings, ids = shuffle(pool().map(q => q.id)).slice(0, EXAM_N);
    exam = { ids, states: ids.map(id => initState(BY[id])), i: 0, dir: 1, start: Date.now(), limit: st.examTimer ? Math.ceil(ids.length * 1.5) * 60000 : 0, pass: st.examPass, scope: scopeLabel() };
    go('exam');
  }
  function renderExam() {
    const x = exam, q = BY[x.ids[x.i]], st = x.states[x.i], n = x.ids.length;
    const answered = x.states.filter((s, k) => touched(BY[x.ids[k]], s)).length;
    app.innerHTML = topbar(`<span class="timer" id="timer">${x.limit ? mmss(x.limit - (Date.now() - x.start)) : mmss(Date.now() - x.start)}</span>`) + `<main class="wrap">
      <div class="sbar"><span class="ttl" style="--c:#22b8c9"><i></i>Prüfung · Frage ${x.i + 1} von ${n}</span><span class="sp"></span><span class="stat">Bearbeitet <b>${answered}</b>/${n}</span><button class="btn ghost" data-act="examquit" style="min-height:40px">Abbrechen</button></div>
      <div class="prog"><i style="width:${answered / n * 100}%"></i></div>
      <nav class="nav" aria-label="Fragen">${x.ids.map((id, k) => `<button data-nav="${k}" class="${touched(BY[id], x.states[k]) ? 'ans' : ''}${k === x.i ? ' cur' : ''}${S.stars[id] ? ' st' : ''}" aria-label="Frage ${k + 1}">${k + 1}</button>`).join('')}</nav>
      <div class="stage">
        <article class="card qcard in${x.dir < 0 ? ' back' : ''}" id="qcard">
          <div class="qtop"><div class="chips">${chips(q)}</div>${starBtn(q.id)}</div>
          <h2 class="qtext">${fmt(q.q)}</h2>${exhibit(q)}
          <p class="qhint">${hintFor(q).replace(/<span class="kbd">Enter<\/span> bestätigt/, '<span class="kbd">←</span> <span class="kbd">→</span> blättern')}</p>
          <div id="qbody"></div>
        </article>
        <div class="actions"><button class="btn" data-act="prev" ${x.i ? '' : 'disabled'}>${I.back}Zurück</button><span class="sp"></span>
          ${x.i < n - 1 ? `<button class="btn primary" data-act="next">Weiter ${I.next}</button>` : ''}<button class="btn${x.i === n - 1 ? ' primary' : ''}" data-act="submit">Prüfung abgeben</button></div>
      </div></main>`;
    drawQ($('#qbody'), q, st, { reveal: false, onChange: () => { const b = app.querySelector(`[data-nav="${x.i}"]`); if (b) b.classList.toggle('ans', touched(q, st)); const a = x.states.filter((s, k) => touched(BY[x.ids[k]], s)).length; app.querySelector('.stat b').textContent = a; app.querySelector('.prog i').style.width = a / n * 100 + '%'; } });
    clearInterval(timerId);
    timerId = setInterval(tick, 500); tick();
  }
  function tick() {
    if (view !== 'exam' || !exam) return clearInterval(timerId);
    const t = $('#timer'), el = Date.now() - exam.start;
    if (exam.limit) {
      const left = exam.limit - el; if (t) { t.textContent = mmss(left); t.classList.toggle('low', left < 60000); }
      if (left <= 0) { clearInterval(timerId); toast('Zeit abgelaufen – die Prüfung wurde abgegeben.'); finishExam(); }
    } else if (t) t.textContent = mmss(el);
  }
  function examNav(i) { if (i < 0 || i >= exam.ids.length) return; exam.dir = i >= exam.i ? 1 : -1; exam.i = i; renderExam(); }
  function askSubmit() {
    const open = exam.states.filter((s, k) => !complete(BY[exam.ids[k]], s)).length;
    modal(`<h3>Prüfung abgeben?</h3><p>${open ? `<b>${open}</b> Frage${open > 1 ? 'n sind' : ' ist'} noch nicht vollständig beantwortet und ${open > 1 ? 'werden' : 'wird'} als falsch gewertet.` : 'Alle Fragen sind beantwortet.'}</p>
      <div class="row"><button class="btn" data-act="close">Weiter bearbeiten</button><button class="btn primary" data-act="finish" autofocus>Abgeben</button></div>`);
  }
  function finishExam() {
    clearInterval(timerId); closeModal();
    const x = exam, res = x.ids.map((id, k) => ({ id, st: x.states[k], ok: complete(BY[id], x.states[k]) && grade(BY[id], x.states[k]) }));
    const c = res.filter(r => r.ok).length, n = res.length, pct = Math.round(c / n * 100), dur = Math.min(Date.now() - x.start, x.limit || Infinity);
    const entry = { d: Date.now(), n, c, pct, pass: pct >= x.pass, dur, limit: x.pass, scope: x.scope };
    S.exams.push(entry); S.exams = S.exams.slice(-50); save();
    lastResult = { res, entry }; exam = null; go('result');
  }
  function renderResult() {
    const { res, entry } = lastResult, wrong = res.filter(r => !r.ok);
    const byType = Object.keys(TYPE_LABEL).map(t => { const l = res.filter(r => BY[r.id].type === t); return l.length ? `<div><b>${l.filter(r => r.ok).length}/${l.length}</b><span>${TYPE_LABEL[t]}</span></div>` : ''; }).join('');
    const item = r => {
      const q = BY[r.id];
      return `<details class="ritem ${r.ok ? 'ok' : 'bad'}" ${r.ok ? '' : ''}><summary><span class="ico">${r.ok ? I.check : I.x}</span><span><span class="qq">${fmt(q.q)}</span><div class="meta">Modul ${q.m} · ${typeOf(q)}</div></span>${starBtn(q.id)}</summary>
        <div class="ans">${exhibit(q)}${r.ok ? '' : `<div><h5>Deine Antwort</h5><ul class="you">${answerText(q, r.st).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`}
        <div><h5>Richtige Lösung</h5><ul class="right">${solutionText(q).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div><p>${fmt(q.e || '')}</p></div></details>`;
    };
    app.innerHTML = topbar() + `<main class="wrap">
      <section class="card result">
        ${donut([{ v: entry.c, c: entry.pass ? 'var(--green)' : 'var(--red)' }], entry.n, `<b id="pct" style="font-size:38px">0%</b><span>${entry.c}/${entry.n}</span>`)}
        <div><span class="badge ${entry.pass ? 'ok' : 'no'}" style="font-size:13px">${entry.pass ? 'Bestanden' : 'Nicht bestanden'}</span>
          <h2 style="margin-top:10px">${entry.pass ? 'Stark – Prüfung bestanden.' : 'Noch nicht ganz – weiter üben.'}</h2>
          <p class="sub">${entry.c} von ${entry.n} richtig · Grenze ${entry.limit} % · Dauer ${mmss(entry.dur)} · ${esc(entry.scope)}</p>
          <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(110px,1fr));margin:0">${byType}</div></div>
      </section>
      <div class="rhead"><h3>${wrong.length ? `Fehlerübersicht (${wrong.length})` : 'Alles richtig'}</h3>
        ${wrong.length ? `<button class="btn" data-act="starwrong">${I.star}Alle falschen als schwer markieren</button><button class="btn primary" data-act="drillwrong">Falsche jetzt üben</button>` : ''}
        <button class="btn ghost" data-act="home">Zum Dashboard</button></div>
      <div class="rlist">${wrong.map(item).join('')}</div>
      ${res.some(r => r.ok) ? `<div class="rhead"><h3>Richtig beantwortet (${res.length - wrong.length})</h3></div><div class="rlist">${res.filter(r => r.ok).map(item).join('')}</div>` : ''}
    </main>`;
    animateDonut(app); countUp($('#pct'), entry.pct);
    app.querySelectorAll('.ritem.bad').forEach((d, i) => { if (i < 3) d.open = true; });
  }

  /* ════════════════ DATEN: Export / Import / Reset ════════════════ */
  function openExport() {
    const json = JSON.stringify({ app: 'ccna3-ensa-trainer', exported: new Date().toISOString(), ...S }, null, 2);
    modal(`<h3>Lernstand exportieren</h3><p>Kopiere den JSON-Text oder lade ihn als Datei herunter, um deinen Fortschritt zu sichern.</p>
      <textarea id="exjson" readonly>${esc(json)}</textarea>
      <div class="row"><button class="btn" data-act="close">Schließen</button><button class="btn" data-act="download">Datei herunterladen</button><button class="btn primary" data-act="copy" autofocus>Kopieren</button></div>`);
  }
  function openImport() {
    modal(`<h3>Lernstand importieren</h3><p>Füge einen exportierten JSON-Text ein oder wähle eine Datei. Der aktuelle Lernstand wird dabei ersetzt.</p>
      <textarea id="imjson" placeholder='{ "progress": { … } }'></textarea>
      <div class="file"><input type="file" id="imfile" accept=".json,application/json"></div>
      <div class="row"><button class="btn" data-act="close">Abbrechen</button><button class="btn primary" data-act="doimport">Importieren</button></div>`);
    $('#imfile').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $('#imjson').value = r.result; }; r.readAsText(f); };
  }
  function doImport() {
    try {
      const d = JSON.parse($('#imjson').value);
      if (!d || typeof d !== 'object' || typeof d.progress !== 'object') throw new Error('kein Lernstand');
      const keepTheme = S.settings.theme; S = merge(d); if (!d.settings) S.settings.theme = keepTheme;
      delete S.app; delete S.exported; save(); closeModal(); render(); toast('Lernstand importiert.');
    } catch (e) { toast('Import fehlgeschlagen: ungültiges JSON.'); }
  }
  function askReset() {
    modal(`<h3>Lernstand zurücksetzen?</h3><p>Alle Fortschritte, Stern-Markierungen und der Prüfungsverlauf werden in diesem Browser gelöscht. Exportiere vorher, wenn du sie behalten möchtest.</p>
      <div class="row"><button class="btn" data-act="close" autofocus>Abbrechen</button><button class="btn primary" data-act="doreset" style="background:var(--red);border-color:var(--red)">Alles zurücksetzen</button></div>`);
  }

  /* ════════════════ Globale Events ════════════════ */
  document.addEventListener('click', e => {
    const zm = e.target.closest('[data-zoom]');
    if (zm) { e.preventDefault(); const m = modal(`<img src="${esc(zm.dataset.zoom)}" alt="Abbildung"><div class="row"><button class="btn" data-act="closezoom" autofocus>Schließen</button></div>`); m.querySelector('.dlg').classList.add('zoom'); return; }
    if (e.target.closest('[data-act="closezoom"]')) return closeModal();
    const star = e.target.closest('[data-star]');
    if (star) { e.preventDefault(); e.stopPropagation(); toggleStar(star); if (view === 'exam') { const b = app.querySelector(`[data-nav="${exam.i}"]`); b && b.classList.toggle('st', !!S.stars[star.dataset.star]); } return; }
    const nav = e.target.closest('[data-nav]'); if (nav) return examNav(+nav.dataset.nav);
    const ty = e.target.closest('[data-type]'); if (ty && view === 'home') { S.settings.type = ty.dataset.type; save(); return render(); }
    const md = e.target.closest('[data-mod]'); if (md) { S.settings.module = S.settings.module === md.dataset.mod ? 'all' : md.dataset.mod; save(); return render(); }
    const a = e.target.closest('[data-act]'); if (!a || a.disabled) return;
    const act = a.dataset.act;
    switch (act) {
      case 'home': if (view === 'exam') return askQuit(); sess = null; return go('home');
      case 'theme': S.settings.theme = S.settings.theme === 'dark' ? 'light' : 'dark'; save(); document.documentElement.className = S.settings.theme; a.innerHTML = S.settings.theme === 'dark' ? I.sun : I.moon; return;
      case 'learn': return startSession('learn', shuffle(pool().filter(q => status(q.id) !== 'mastered').map(q => q.id)).slice(0, 10), 'Karteikarten · 10 Karten');
      case 'wronglist': { const ids = pool().filter(q => status(q.id) === 'wrong').map(q => q.id); if (!ids.length) return toast('Keine falsch beantworteten Fragen in der aktuellen Auswahl.'); return startSession('learn', ids, `Falsch beantwortet · ${ids.length} Fragen`); }
      case 'learnall': return startSession('learn', QS.map(q => q.id), 'Alle Karteikarten');
      case 'star': return startSession('star', pool().filter(q => S.stars[q.id]).map(q => q.id), 'Schwere Fragen');
      case 'setup': return go('setup');
      case 'examgo': return startExam();
      case 'primary': return sessionPrimary();
      case 'skip': return sessionSkip();
      case 'prev': return examNav(exam.i - 1);
      case 'next': return examNav(exam.i + 1);
      case 'submit': return askSubmit();
      case 'finish': return finishExam();
      case 'examquit': return askQuit();
      case 'quitok': clearInterval(timerId); exam = null; closeModal(); return go('home');
      case 'starwrong': lastResult.res.filter(r => !r.ok).forEach(r => { S.stars[r.id] = true; }); save(); app.querySelectorAll('.ritem.bad .star').forEach(b => { b.classList.add('on'); restartAnim(b, 'pop'); }); return toast('Alle falschen Fragen als schwer markiert.');
      case 'drillwrong': return startSession('learn', lastResult.res.filter(r => !r.ok).map(r => r.id), 'Fehler aus der Prüfung');
      case 'data': return modal(`<h3>Lernstand</h3><p>Sichere deinen Fortschritt als JSON oder stelle ihn wieder her.</p><div class="row" style="justify-content:flex-start"><button class="btn" data-act="export">Exportieren</button><button class="btn" data-act="import">Importieren</button><button class="btn ghost danger" data-act="reset">Zurücksetzen</button><span style="flex:1"></span><button class="btn" data-act="close">Schließen</button></div>`);
      case 'export': return openExport();
      case 'import': return openImport();
      case 'doimport': return doImport();
      case 'reset': return askReset();
      case 'doreset': { const th = S.settings.theme; S = blank(); S.settings.theme = th; save(); closeModal(); sess = null; go('home'); return toast('Lernstand zurückgesetzt.'); }
      case 'copy': { const t = $('#exjson'); const done = () => toast('In die Zwischenablage kopiert.'); if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(done, () => { t.select(); document.execCommand('copy'); done(); }); else { t.select(); document.execCommand('copy'); done(); } return; }
      case 'download': {
        try { const b = new Blob([$('#exjson').value], { type: 'application/json' }); const u = URL.createObjectURL(b); const l = document.createElement('a'); l.href = u; l.download = 'ccna3-lernstand-' + new Date().toLocaleDateString('sv-SE') + '.json'; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); }
        catch (err) { toast('Download nicht möglich – bitte „Kopieren“ nutzen.'); }
        return;
      }
      case 'close': return closeModal();
    }
  });
  function askQuit() {
    modal(`<h3>Prüfung abbrechen?</h3><p>Deine Antworten in dieser Prüfung gehen verloren und es wird kein Ergebnis gespeichert.</p><div class="row"><button class="btn" data-act="close" autofocus>Weiter prüfen</button><button class="btn primary" data-act="quitok">Abbrechen</button></div>`);
  }

  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('li[data-act]')) { e.preventDefault(); e.target.click(); return; }
    if ($('#modal').classList.contains('on')) { if (e.key === 'Escape') closeModal(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const body = $('#qbody');
    if (view === 'session' && sess && sess.cur) {
      if (e.key === 'Enter' && !e.target.closest('.mi,.mt,.opt,button[data-act]:not(#go)')) { e.preventDefault(); return sessionPrimary(); }
      if (body && keyQ(body, e)) { e.preventDefault(); syncGo(); }
      return;
    }
    if (view === 'session' && sess && !sess.cur && e.key === 'Enter') { e.preventDefault(); sess = null; return go('home'); }
    if (view === 'exam' && exam) {
      const inField = e.target.matches('input,textarea,select');
      if (body && keyQ(body, e)) { e.preventDefault(); return; }
      if (e.key === 'ArrowRight' && !inField) return examNav(exam.i + 1);
      if (e.key === 'ArrowLeft' && !inField) return examNav(exam.i - 1);
      if (e.key === 'Enter' && !e.target.closest('button,.mi,.mt')) { e.preventDefault(); if (exam.i < exam.ids.length - 1) examNav(exam.i + 1); else askSubmit(); }
    }
  });

  render();
}
