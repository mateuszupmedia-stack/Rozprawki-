/* =========================================================
   PY Blocks – tryb LEKCJA KROK PO KROKU.
   Kolejność kroków oparta na metodzie PRIMM
   (przewiduj → uruchom → zbadaj → zmień → stwórz),
   z przykładami z etapami, oceną pewności, kołem ratunkowym
   (rozsypanka) i krokiem „Napisz sam” bez wklejania.
   Dane lekcji: js/path-data.js (window.PyPaths).
   ========================================================= */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = PyUtil.esc;
  const KEY = 'pyklocki.path';
  const SOLUTION_AFTER = 3;          // po ilu nieudanych próbach można zobaczyć rozwiązanie
  const PIN = (window.PyPathConfig && window.PyPathConfig.pin) || '2580';

  const TYPES = {
    warmup: { icon: '🔥', name: 'Rozgrzewka', phase: 'Powtórka' },
    learn: { icon: '📖', name: 'Poznaj', phase: 'Przykład' },
    predict: { icon: '🔮', name: 'Przewiduj', phase: 'Przewiduj i uruchom' },
    investigate: { icon: '🔍', name: 'Zbadaj', phase: 'Zbadaj' },
    explain: { icon: '💬', name: 'Wyjaśnij', phase: 'Zbadaj' },
    quiz: { icon: '❓', name: 'Sprawdź się', phase: 'Zbadaj' },
    modify: { icon: '🔧', name: 'Zmień', phase: 'Zmień' },
    fix: { icon: '🐞', name: 'Popraw', phase: 'Zmień' },
    fill: { icon: '✏️', name: 'Uzupełnij', phase: 'Zmień' },
    blocks: { icon: '🧩', name: 'Zbuduj z klocków', phase: 'Stwórz' },
    parsons: { icon: '🧱', name: 'Ułóż', phase: 'Stwórz' },
    aicheck: { icon: '🤖', name: 'Sprawdź kod od AI', phase: 'Oceń' },
    write: { icon: '💻', name: 'Napisz sam', phase: 'Stwórz' },
    summary: { icon: '🏁', name: 'Podsumowanie', phase: 'Podsumuj' }
  };

  // ---------- zapis postępu ----------
  let store = {};
  try { store = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { store = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* brak miejsca */ } };

  let lesson = null, path = null, cur = 0, cleanups = [], teacherUntil = 0, dirty = true;
  const L = () => (store[lesson.nr] = store[lesson.nr] || { cur: 0, steps: {}, unlock: false });
  const S = (i) => (L().steps[i] = L().steps[i] || { done: false, tries: 0, hints: 0 });

  // ---------- ścieżka lekcji: z danych albo zbudowana automatycznie ----------
  // ---------- powtórki rozłożone w czasie: pytania z tematów sprzed 1, 3 i 6 lekcji ----------
  function questionPool(pl) {
    const pool = [];
    PyExercises.filter((e) => e.lesson === pl.nr && e.type === 'quiz').forEach((e) =>
      pool.push({ q: e.question, code: e.code, options: e.options.map((o) => [o, '']), correct: e.correct, explain: e.explain }));
    const data = window.PyPaths && window.PyPaths[pl.nr];
    (data ? data.steps : []).forEach((st) => {
      if ((st.type === 'quiz' || st.type === 'predict') && st.options && st.correct >= 0) pool.push({ q: st.q || 'Co wypisze program?', code: st.code, options: st.options, correct: st.correct, explain: st.explain });
      if (st.type === 'learn' && st.check) pool.push(Object.assign({ code: st.code }, st.check));
    });
    return pool;
  }
  function reviewQuestions(ls, gaps) {
    const list = PyApp.courseLessons(); const i = list.indexOf(ls);
    if (i <= 0) return [];
    const qs = [];
    gaps.forEach((d, k) => {
      const pl = list[i - d]; if (!pl) return;
      const pool = questionPool(pl); if (!pool.length) return;
      const q = pool[(ls.nr * 7 + k * 3) % pool.length];
      qs.push(Object.assign({}, q, { q: `↺ Powtórka – temat „${pl.title}”: ${q.q}` }));
    });
    return qs;
  }
  const REVIEW_TEACHER = 'Pytania z oznaczeniem ↺ dobierane są automatycznie z tematów sprzed 1, 3 i 6 lekcji (powtórki rozłożone w czasie). Błąd w powtórce = sygnał, że temat trzeba krótko przypomnieć.';

  function buildPath(ls) {
    const path = buildPathCore(ls);
    const w = path.steps[0];
    if (w && w.type === 'warmup') {
      const rev = reviewQuestions(ls, [1, 3]);
      if (rev.length) path.steps[0] = Object.assign({}, w, { questions: w.questions.concat(rev), teacher: (w.teacher ? w.teacher + '<br>' : '') + REVIEW_TEACHER });
    } else {
      const rev = reviewQuestions(ls, [1, 3, 6]);
      if (rev.length) path.steps.unshift({ type: 'warmup', title: 'Rozgrzewka: powtórka', text: 'Kilka pytań z wcześniejszych tematów. Przypominanie sobie po czasie bardzo pomaga zapamiętać na dłużej.', questions: rev, teacher: REVIEW_TEACHER });
    }
    return path;
  }
  function buildPathCore(ls) {
    const data = window.PyPaths && window.PyPaths[ls.nr];
    if (data) return { steps: data.steps.concat(data.steps.some((s) => s.type === 'summary') ? [] : [{ type: 'summary' }]), goals: data.goals || [], intro: data.intro || ls.goal, auto: false };
    // ścieżka automatyczna: przykład z wyjaśnieniami + ćwiczenia tematu
    const steps = [];
    if (ls.examples.length) {
      const a = exampleAnalysis(ls, 0);
      steps.push({ type: 'learn', title: ls.examples[0].title, text: esc(ls.examples[0].desc), code: a.code, notes: a.notes });
    }
    const order = ['quiz', 'predict', 'fill', 'parsons', 'fix', 'write'];
    PyExercises.filter((e) => e.lesson === ls.nr).sort((x, y) => order.indexOf(x.type) - order.indexOf(y.type)).forEach((ex) => {
      const base = { title: ex.title, text: esc(ex.prompt || '').replace(/\n/g, '<br>'), explain: ex.explain, hints: ex.hint ? [ex.hint] : [] };
      if (ex.type === 'quiz') steps.push(Object.assign(base, { type: 'quiz', text: '', q: ex.question, options: ex.options.map((o) => [o, '']), correct: ex.correct }));
      else if (ex.type === 'predict') steps.push(Object.assign(base, { type: 'predict', code: ex.code, inputs: ex.tests && ex.tests[0] }));
      else if (ex.type === 'fill') steps.push(Object.assign(base, { type: 'fill', code: ex.code, tests: ex.tests }));
      else if (ex.type === 'parsons') steps.push(Object.assign(base, { type: 'parsons', code: ex.code, tests: ex.tests }));
      else if (ex.type === 'fix') steps.push(Object.assign(base, { type: 'fix', start: ex.code, solution: ex.solution, tests: ex.tests, check: ex.check, harness: ex.harness }));
      else if (ex.type === 'write') steps.push(Object.assign(base, { type: 'write', start: ex.starter || '', solution: ex.solution, tests: ex.tests, check: ex.check, harness: ex.harness, lifeline: !ex.harness }));
    });
    steps.push({ type: 'summary' });
    return { steps, goals: ls.theory.map((t) => t.replace(/<[^>]+>/g, '')), intro: ls.goal, auto: true };
  }
  function exampleAnalysis(ls, i) {
    const tmp = new Blockly.Workspace();
    const blocks = JSON.parse(JSON.stringify(ls.examples[i].blocks)).map((b, k) => Object.assign(b, { x: 0, y: k * 1000 }));
    Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, tmp);
    const a = PyBlocks.analyze(tmp); tmp.dispose();
    const notes = {}; a.lines.forEach((ln, k) => { if (ln.explain) notes[k + 1] = ln.explain; });
    return { code: a.code, notes };
  }

  const firstUndone = () => { const k = path.steps.findIndex((_, i) => !S(i).done); return k < 0 ? path.steps.length - 1 : k; };
  const teacherActive = () => PyApp.isTeacher || Date.now() < teacherUntil;
  const canGo = (i) => L().unlock || teacherActive() || i <= firstUndone();

  // ---------- rysowanie ----------
  function render() {
    if (!lesson) return;
    dirty = false;
    path = buildPath(lesson);
    cur = Math.min(L().cur || 0, path.steps.length - 1);
    if (!canGo(cur)) cur = firstUndone();
    $('ptNr').textContent = PyApp.lessonNo(lesson);
    $('ptTitle').textContent = lesson.title;
    $('ptIntro').textContent = path.intro || '';
    openStep(cur);
  }

  function renderDots() {
    $('ptDots').innerHTML = path.steps.map((s, i) => {
      const st = S(i), T = TYPES[s.type];
      const cls = [st.done ? 'done' : '', st.done && (st.sol || st.teacher) ? 'helped' : '', !st.done && st.tries >= SOLUTION_AFTER ? 'stuck' : '', i === cur ? 'cur' : '', canGo(i) ? '' : 'locked'].join(' ');
      return `<li><button type="button" class="pt-dot ${cls}" data-i="${i}" ${canGo(i) ? '' : 'disabled'} title="${i + 1}. ${esc(T.name)}${s.title ? ' – ' + esc(s.title) : ''}${st.done ? ' ✓' : ''}"><span>${T.icon}</span></button></li>`;
    }).join('');
    const done = path.steps.filter((_, i) => S(i).done).length;
    $('ptCount').innerHTML = `Krok <b>${cur + 1}</b> z ${path.steps.length}<small>${done} zaliczone</small>`;
    // pasek pod nagłówkiem: długość = postęp, kolor = stan bieżącego kroku
    $('view-path').style.setProperty('--pt-progress', path.steps.length ? done / path.steps.length : 0);
    // kolor paska widoczny z daleka: zielony – zaliczone, żółty – pracuje, czerwony – utknął
    const st = S(cur);
    $('view-path').dataset.status = st.done ? 'ok' : st.tries >= SOLUTION_AFTER ? 'stuck' : 'work';
    $('ptPrev').disabled = cur === 0;
    $('ptNext').disabled = cur >= path.steps.length - 1 || !(st.done || canGo(cur + 1));
    $('ptNext').classList.toggle('pulse', st.done && cur < path.steps.length - 1);
  }

  function cleanup() { cleanups.forEach((f) => { try { f(); } catch (e) { /* nic */ } }); cleanups = []; }

  function openStep(i) {
    cleanup();
    cur = i; L().cur = i; save();
    $('ptIntro').hidden = i !== 0; // opis lekcji tylko na starcie – dalej nie zabiera miejsca
    const step = path.steps[i], T = TYPES[step.type], st = S(i);
    const box = $('ptStep');
    box.innerHTML = `
      <div class="pt-head"><span class="pt-badge t-${step.type}">${T.icon} ${T.name}</span><span class="pt-phase">${esc(T.phase)}</span>
        ${st.done ? `<span class="pt-done">✓ zaliczone${st.sol ? ' (z rozwiązaniem)' : st.teacher ? ' (przez nauczyciela)' : st.helped ? ' (z kołem ratunkowym)' : ''}</span>` : ''}</div>
      ${step.title ? `<h2>${esc(step.title)}</h2>` : ''}
      ${step.text ? `<div class="pt-text">${step.text}</div>` : ''}
      <div class="pt-body"></div>
      <div class="pt-feedback" hidden aria-live="polite"></div>
      <div class="pt-help"></div>`;
    const api = makeApi(i, step, box);
    RENDER[step.type](step, box.querySelector('.pt-body'), api);
    api.renderHelp();
    renderDots();
    box.scrollTop = 0;
    $('ptMain').scrollTop = 0;
  }

  // ---------- API dla kroków ----------
  function makeApi(i, step, box) {
    const st = S(i);
    let onSolution = null;
    const api = {
      st,
      feedback(html, kind) { const f = box.querySelector('.pt-feedback'); f.className = 'pt-feedback ' + (kind || ''); f.innerHTML = html; f.hidden = false; },
      pass(html, extra) {
        Object.assign(st, extra || {});
        if (!st.done) { st.done = true; st.doneAt = Date.now(); }
        save(); if (html) api.feedback(html, 'ok');
        renderDots(); api.renderHelp();
        const head = box.querySelector('.pt-head');
        if (head && !head.querySelector('.pt-done')) head.insertAdjacentHTML('beforeend', '<span class="pt-done">✓ zaliczone</span>');
      },
      fail(html) { st.tries++; save(); if (html) api.feedback(html, 'bad'); renderDots(); api.renderHelp(); },
      onSolution(fn) { onSolution = fn; api.renderHelp(); },
      renderHelp() {
        const h = box.querySelector('.pt-help'); if (!h) return;
        const hints = step.hints || [];
        const parts = [];
        if (hints.length) {
          parts.push(`<div class="pt-hints">${hints.slice(0, st.hints).map((t, k) => `<p class="pt-hint">💡 <b>Podpowiedź ${k + 1}:</b> ${t}</p>`).join('')}</div>`);
          if (st.hints < hints.length && !st.done) parts.push(`<button type="button" class="btn ghost small" data-help="hint">💡 Podpowiedź ${st.hints + 1} z ${hints.length}</button>`);
        }
        if (onSolution && !st.done) {
          const left = SOLUTION_AFTER - st.tries;
          parts.push(left > 0 && !teacherActive()
            ? `<span class="pt-sol-lock" title="Rozwiązanie odblokuje się po ${left} nieudanych próbach">🔒 rozwiązanie po ${left} ${left === 1 ? 'próbie' : 'próbach'}</span>`
            : '<button type="button" class="btn ghost small" data-help="sol">🔓 Pokaż rozwiązanie</button>');
        }
        h.innerHTML = parts.join(' ');
      }
    };
    box.querySelector('.pt-help').addEventListener('click', (e) => {
      const b = e.target.closest('[data-help]'); if (!b) return;
      if (b.dataset.help === 'hint') { st.hints++; save(); api.renderHelp(); }
      if (b.dataset.help === 'sol' && onSolution) { st.sol = true; save(); onSolution(); api.renderHelp(); }
    });
    return api;
  }

  // ---------- elementy wspólne ----------
  // kod z numerami linii i opisami etapów (subgoal labels)
  function codeTable(code, notes, labels) {
    const lines = code.replace(/\n+$/, '').split('\n');
    const hasNotes = !!notes && lines.some((_, k) => notes[k + 1]);
    let prevNote = '';
    return `<table class="pt-code${hasNotes ? ' has-notes' : ''}"><tbody>${lines.map((ln, k) => {
      const nr = k + 1; const lab = labels && labels[nr];
      // to samo objaśnienie w kolejnej linijce (np. dwa komentarze) pokazujemy tylko raz
      let note = notes && notes[nr] ? notes[nr] : '';
      if (note && note === prevNote) note = ''; else if (note) prevNote = note;
      return `${lab ? `<tr class="pt-label"><td></td><td colspan="2"><span>${esc(lab)}</span></td></tr>` : ''}<tr data-line="${nr}"><td class="ln">${nr}</td><td class="src"><code>${PyUtil.highlight(ln) || ' '}</code></td>${hasNotes ? `<td class="note">${esc(note)}</td>` : ''}</tr>`;
    }).join('')}</tbody></table>`;
  }
  function markLine(container, line) {
    container.querySelectorAll('tr[data-line]').forEach((tr) => tr.classList.toggle('cur', +tr.dataset.line === line));
  }

  // pasek „Uruchom / Krok po kroku / Stop” + konsola + tabela śledzenia
  function runBox(host, opts) {
    host.innerHTML = `<div class="pt-runbar">
        <button type="button" class="btn run" data-a="run" ${opts.locked ? 'disabled' : ''}>▶ Uruchom</button>
        ${opts.trace !== false ? `<button type="button" class="btn ghost" data-a="trace" ${opts.locked ? 'disabled' : ''}>🔍 Krok po kroku</button>` : ''}
        <button type="button" class="btn ghost" data-a="stop" disabled>■ Stop</button>
        ${opts.lockText ? `<span class="pt-lock">${opts.lockText}</span>` : ''}
      </div>
      <pre class="console-out pt-console" hidden tabindex="0"></pre>
      <div class="pt-trace"></div>`;
    const pre = host.querySelector('.pt-console'); const cons = PyConsole(pre);
    const btn = (a) => host.querySelector(`[data-a="${a}"]`);
    cleanups.push(() => cons.stop());
    async function go(trace) {
      if (cons.running) return null;
      const code = opts.getCode(); pre.hidden = false;
      ['run', 'trace'].forEach((a) => { if (btn(a)) btn(a).disabled = true; }); btn('stop').disabled = false;
      let out = '';
      const extra = { output: (t) => { out += t; cons.write(t); } };
      if (trace) extra.trace = true;
      if (opts.inputs) {
        const q = opts.inputs.slice();
        extra.input = (p) => { if (p) cons.write(p, 'prompt'); const v = q.length ? String(q.shift()) : ''; cons.write(v + '\n', 'typed'); return v; };
      }
      const r = await cons.runCode(code, extra);
      ['run', 'trace'].forEach((a) => { if (btn(a)) btn(a).disabled = false; }); btn('stop').disabled = true;
      if (r && trace) {
        PyTrace.render(host.querySelector('.pt-trace'), r.steps, code.split('\n'), (line) => opts.onLine && opts.onLine(line), r.ok ? null : r.error);
      }
      if (r && opts.onResult) opts.onResult(r, out, trace);
      return r;
    }
    host.querySelector('.pt-runbar').addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]'); if (!a) return;
      if (a.dataset.a === 'run') go(false);
      if (a.dataset.a === 'trace') go(true);
      if (a.dataset.a === 'stop') cons.stop();
    });
    return {
      unlock() { ['run', 'trace'].forEach((a) => { if (btn(a)) btn(a).disabled = false; }); const l = host.querySelector('.pt-lock'); if (l) l.remove(); },
      run: go, console: cons
    };
  }

  // pytanie ABCD z wyjaśnieniem każdej błędnej odpowiedzi
  function choice(host, q, onAnswer) {
    if (q.options.some((o) => String(o[0]).includes('\n'))) q = Object.assign({}, q, { pre: true });
    host.innerHTML = `${q.q ? `<p class="pt-q">${esc(q.q)}</p>` : ''}${q.code ? `<pre class="code-view">${PyUtil.highlightBlock(q.code)}</pre>` : ''}
      <div class="pt-options ${q.pre ? 'pre' : ''}">${q.options.map((o, k) => `<button type="button" class="pt-opt" data-k="${k}"><b>${'ABCDEF'[k]}</b>${q.pre ? `<pre>${esc(o[0])}</pre>` : `<span>${esc(o[0])}</span>`}</button>`).join('')}</div>
      <div class="pt-why" hidden></div>`;
    host.querySelector('.pt-options').addEventListener('click', (e) => {
      const b = e.target.closest('.pt-opt'); if (!b || b.disabled) return;
      onAnswer(+b.dataset.k, b, host);
    });
  }
  const optWhy = (q, k) => (q.options[k] && q.options[k][1]) || '';

  // ocena pewności przed sprawdzeniem (przeciw „złudzeniu, że umiem”)
  function confidence(host, onPick) {
    host.innerHTML = `<div class="pt-conf"><span>Jak bardzo jesteś pewien swojej odpowiedzi?</span>
      <button type="button" class="btn ghost" data-c="3">😎 Na pewno</button><button type="button" class="btn ghost" data-c="2">🤔 Raczej tak</button><button type="button" class="btn ghost" data-c="1">🤷 Zgaduję</button></div>`;
    host.querySelector('.pt-conf').addEventListener('click', (e) => {
      const b = e.target.closest('[data-c]'); if (!b) return;
      host.querySelectorAll('[data-c]').forEach((x) => { x.disabled = true; x.classList.toggle('picked', x === b); });
      onPick(+b.dataset.c);
    });
  }

  // testy programu: porównanie z wynikiem rozwiązania wzorcowego
  const times = (n) => n + (n === 1 ? ' raz' : ' razy');
  const inputsText = (t) => t && t.length ? t.join(', ') : '—';
  async function runTests(step, code) {
    const tests = step.tests || [[]]; const rows = []; let passed = 0, err = '';
    for (let k = 0; k < tests.length; k++) {
      const exp = await PyRunner.runWithInputs(step.solution + (step.harness || ''), tests[k]);
      const got = await PyRunner.runWithInputs(code + (step.harness || ''), tests[k]);
      const ok = !got.error && PyUtil.sameOutput(got.out, exp.out, step.check || 'exact');
      if (ok) passed++; else if (got.error && !err) err = got.error;
      rows.push(`<tr class="${ok ? 'ok' : 'bad'}"><td>${ok ? '✓' : '✗'} Test ${k + 1}</td><td>${esc(inputsText(tests[k]))}</td>
        <td><pre>${esc(PyUtil.normOut(exp.out))}</pre></td><td><pre>${got.error ? '<span class="err">' + esc(PyUtil.plError(got.error)) + '</span>' : esc(PyUtil.normOut(got.out))}</pre></td></tr>`);
    }
    const html = `<table class="tests"><thead><tr><th>Test</th><th>Dane</th><th>Oczekiwany wynik</th><th>Twój wynik</th></tr></thead><tbody>${rows.join('')}</tbody></table>
      ${step.check === 'numbers' ? '<p class="hint-inline">Liczą się liczby – opisy tekstowe mogą być inne.</p>' : step.check === 'loose' ? '<p class="hint-inline">Wielkość liter i nadmiarowe spacje nie mają znaczenia.</p>' : ''}`;
    return { ok: passed === tests.length, passed, total: tests.length, html, err };
  }

  // =========================================================
  //  RODZAJE KROKÓW
  // =========================================================
  const RENDER = {};

  // ---------- ROZGRZEWKA: kilka pytań z poprzednich lekcji ----------
  RENDER.warmup = (step, body, api) => {
    const qs = step.questions; const ok = new Array(qs.length).fill(false);
    body.innerHTML = qs.map((_, k) => `<div class="pt-wq" data-q="${k}"></div>`).join('');
    qs.forEach((q, k) => {
      const host = body.querySelector(`[data-q="${k}"]`);
      choice(host, Object.assign({}, q, { q: (k + 1) + '. ' + q.q }), (a, b) => {
        const why = host.querySelector('.pt-why');
        if (a === q.correct) {
          b.classList.add('ok'); host.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; });
          why.className = 'pt-why ok'; why.innerHTML = '✅ ' + esc(q.explain || 'Dobrze!'); why.hidden = false; ok[k] = true;
          if (ok.every(Boolean)) api.pass('🔥 Rozgrzewka zaliczona – możesz iść dalej.');
        } else {
          b.classList.add('bad'); b.disabled = true; api.fail();
          why.className = 'pt-why bad'; why.innerHTML = '❌ ' + esc(optWhy(q, a) || 'To nie ta odpowiedź – spróbuj jeszcze raz.'); why.hidden = false;
        }
      });
      if (api.st.done) { host.querySelector(`[data-k="${q.correct}"]`).classList.add('ok'); host.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; }); }
    });
  };

  // ---------- POZNAJ: przykład z etapami + pytanie sprawdzające ----------
  RENDER.learn = (step, body, api) => {
    body.innerHTML = `<div class="pt-stack">${codeTable(step.code, step.notes, step.labels)}<div class="pt-run"></div></div>
      ${step.check ? '<div class="pt-check"><h3>Sprawdź, czy rozumiesz</h3><div class="pt-checkq"></div></div>' : '<div class="pt-ack"></div>'}`;
    const tbl = body.querySelector('.pt-code');
    let ran = false;
    runBox(body.querySelector('.pt-run'), { getCode: () => step.code, inputs: step.inputs, onLine: (l) => markLine(tbl, l), onResult: () => { ran = true; if (!step.check) ack(); } });
    function ack() {
      const a = body.querySelector('.pt-ack'); if (!a || api.st.done) return;
      a.innerHTML = '<button type="button" class="btn accent">✓ Rozumiem, idę dalej</button>';
      a.querySelector('button').addEventListener('click', () => api.pass('👍 Świetnie. Ten przykład przyda się w kolejnych krokach.'));
    }
    if (!step.check) {
      if (!api.st.done) body.querySelector('.pt-ack').innerHTML = '<p class="hint-inline">Uruchom program (▶ albo 🔍), a potem przejdź dalej.</p>';
      return;
    }
    const host = body.querySelector('.pt-checkq');
    choice(host, step.check, (a, b) => {
      const why = host.querySelector('.pt-why');
      if (a === step.check.correct) {
        b.classList.add('ok'); host.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; });
        api.pass('✅ ' + esc(step.check.explain || 'Dobrze!'));
      } else {
        b.classList.add('bad'); b.disabled = true;
        why.className = 'pt-why bad'; why.innerHTML = '❌ ' + esc(optWhy(step.check, a) || 'Jeszcze raz – spójrz na opisy przy kodzie.'); why.hidden = false;
        api.fail();
      }
    });
    if (api.st.done) host.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; x.classList.toggle('ok', +x.dataset.k === step.check.correct); });
    void ran;
  };

  // ---------- PRZEWIDUJ: najpierw odpowiedź i pewność, potem uruchomienie ----------
  RENDER.predict = (step, body, api) => {
    const hasOpts = !!(step.options && step.options.length);
    body.innerHTML = `<div class="pt-cols"><div>${codeTable(step.code)}${step.inputs && step.inputs.length ? `<p class="hint-inline">Dane wpisane przez użytkownika: <b>${esc(inputsText(step.inputs))}</b></p>` : ''}</div>
      <div><div class="pt-pred"></div><div class="pt-confbox"></div><div class="pt-run"></div></div></div>`;
    const tbl = body.querySelector('.pt-code');
    let answer = null, conf = 0;
    const rb = runBox(body.querySelector('.pt-run'), {
      getCode: () => step.code, inputs: step.inputs, locked: !api.st.done, lockText: api.st.done ? '' : '🔒 Najpierw przewidź wynik',
      onLine: (l) => markLine(tbl, l),
      onResult: (r, out, trace) => {
        if (api.st.done || answer === null) return;
        const correct = hasOpts ? answer === step.correct : PyUtil.sameOutput(answer, out, 'loose');
        const calib = conf === 3 && !correct ? ' <br><b>Byłeś pewien, a wynik jest inny – to ważna lekcja!</b> Zobacz krok po kroku, gdzie myślenie się rozjechało.' : '';
        if (correct) api.pass(`✅ Trafiona prognoza! ${esc(step.explain || '')}`, { star: true, conf, predOk: true });
        else {
          api.st.tries = Math.max(api.st.tries, 1);
          api.pass(`🤔 Program wypisał coś innego niż Twoja prognoza. ${hasOpts && optWhy(step, answer) ? '<br>' + esc(optWhy(step, answer)) : ''}<br>💡 ${esc(step.explain || '')}${calib}${trace ? '' : '<br>Kliknij <b>🔍 Krok po kroku</b>, aby zobaczyć, jak zmieniały się zmienne.'}`, { conf, predOk: false });
          box().className = 'pt-feedback warn';
        }
      }
    });
    const box = () => body.closest('.pt-step').querySelector('.pt-feedback');
    function chosen() {
      confidence(body.querySelector('.pt-confbox'), (c) => { conf = c; rb.unlock(); body.querySelector('.pt-confbox').insertAdjacentHTML('beforeend', '<p class="hint-inline">Teraz kliknij <b>▶ Uruchom</b> i porównaj.</p>'); });
    }
    const pred = body.querySelector('.pt-pred');
    if (hasOpts) {
      choice(pred, { q: step.q || 'Co wypisze program?', options: step.options, pre: true }, (k, b) => {
        if (answer !== null) return;
        answer = k; b.classList.add('picked'); pred.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; }); chosen();
      });
      if (api.st.done) pred.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; x.classList.toggle('ok', +x.dataset.k === step.correct); });
    } else {
      pred.innerHTML = `<p class="pt-q">${esc(step.q || 'Co wypisze program? Wpisz dokładnie, każdą linię osobno.')}</p><textarea class="answer" rows="4" spellcheck="false"></textarea>
        <button type="button" class="btn accent" data-a="lock">Zapisz prognozę</button>`;
      pred.querySelector('[data-a=lock]').addEventListener('click', () => {
        const v = pred.querySelector('textarea').value; if (!v.trim()) return;
        answer = v; pred.querySelector('textarea').readOnly = true; pred.querySelector('[data-a=lock]').disabled = true; chosen();
      });
    }
  };

  // ---------- ZBADAJ: pytania o działanie programu (śledzenie) ----------
  RENDER.investigate = (step, body, api) => {
    const qs = step.questions; const ok = qs.map((_, k) => !!api.st.done || !!(api.st.okq && api.st.okq[k]));
    body.innerHTML = `<div class="pt-cols"><div>${codeTable(step.code, null, step.labels)}<div class="pt-run"></div></div>
      <div><ol class="pt-qs">${qs.map((q, k) => `<li data-q="${k}" class="${ok[k] ? 'ok' : ''}"><p>${esc(q.q)}</p>
        <div class="pt-qrow"><input type="text" class="pt-in" aria-label="Odpowiedź ${k + 1}" ${ok[k] ? `value="${esc(String(q.a[0]))}" disabled` : ''}>
        <button type="button" class="btn ghost small" ${ok[k] ? 'disabled' : ''}>Sprawdź</button><span class="pt-qmark">${ok[k] ? '✓' : ''}</span></div>
        <p class="pt-qhint" hidden></p></li>`).join('')}</ol></div></div>`;
    const tbl = body.querySelector('.pt-code');
    runBox(body.querySelector('.pt-run'), { getCode: () => step.code, inputs: step.inputs, onLine: (l) => markLine(tbl, l) });
    const norm = (s) => String(s).toLowerCase().replace(/[\s'"]+/g, '').replace(',', '.');
    body.querySelector('.pt-qs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) check(+b.closest('li').dataset.q); });
    body.querySelector('.pt-qs').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.matches('.pt-in')) check(+e.target.closest('li').dataset.q); });
    function check(k) {
      const li = body.querySelector(`li[data-q="${k}"]`); const inp = li.querySelector('input'); const q = qs[k];
      if (!inp.value.trim()) return;
      if (q.a.some((a) => norm(a) === norm(inp.value))) {
        ok[k] = true; li.classList.add('ok'); li.classList.remove('bad'); inp.disabled = true; li.querySelector('button').disabled = true; li.querySelector('.pt-qmark').textContent = '✓';
        li.querySelector('.pt-qhint').hidden = true;
        api.st.okq = api.st.okq || {}; api.st.okq[k] = true; save();
        if (ok.every(Boolean)) api.pass('✅ Wszystkie odpowiedzi poprawne. ' + esc(step.explain || ''));
      } else {
        li.classList.add('bad'); api.fail();
        const h = li.querySelector('.pt-qhint'); h.innerHTML = '💡 ' + esc(q.hint || 'Użyj przycisku „🔍 Krok po kroku” i odczytaj wartość z tabeli.'); h.hidden = false;
      }
    }
    api.onSolution(() => qs.forEach((q, k) => { const li = body.querySelector(`li[data-q="${k}"]`); li.querySelector('.pt-qhint').innerHTML = '🔓 Odpowiedź: <b>' + esc(String(q.a[0])) + '</b>'; li.querySelector('.pt-qhint').hidden = false; }));
  };

  // ---------- WYJAŚNIJ WŁASNYMI SŁOWAMI (sprawdza nauczyciel) ----------
  RENDER.explain = (step, body, api) => {
    body.innerHTML = `${step.code ? codeTable(step.code) : ''}<p class="pt-q">${esc(step.q)}</p>
      <textarea class="answer" rows="3" placeholder="Napisz 1–2 zdania własnymi słowami…">${esc(api.st.text || '')}</textarea>
      <div class="ex-actions"><button type="button" class="btn accent" data-a="send">Zapisz odpowiedź</button></div><div class="pt-model" ${api.st.done ? '' : 'hidden'}><p class="lbl">Porównaj ze wzorem:</p><p class="pt-modeltext">${esc(step.model)}</p></div>`;
    body.querySelector('[data-a=send]').addEventListener('click', () => {
      const v = body.querySelector('textarea').value.trim();
      if (v.split(/\s+/).length < 4) { api.feedback('✍️ Napisz pełne zdanie (co najmniej kilka słów).', 'bad'); return; }
      api.st.text = v; body.querySelector('.pt-model').hidden = false;
      api.pass('📝 Zapisane. Porównaj swoje wyjaśnienie ze wzorem – nauczyciel może je sprawdzić na Twoim ekranie.');
    });
  };

  // ---------- QUIZ ----------
  RENDER.quiz = (step, body, api) => {
    choice(body, step, (a, b) => {
      const why = body.querySelector('.pt-why');
      if (a === step.correct) { b.classList.add('ok'); body.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; }); why.hidden = true; api.pass('✅ ' + esc(step.explain || 'Dobrze!')); }
      else { b.classList.add('bad'); b.disabled = true; api.fail(); why.className = 'pt-why bad'; why.innerHTML = '❌ ' + esc(optWhy(step, a) || 'Spróbuj jeszcze raz.') + (api.st.tries >= 2 && step.explain ? '<br>💡 ' + esc(step.explain) : ''); why.hidden = false; }
    });
    if (api.st.done) body.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; x.classList.toggle('ok', +x.dataset.k === step.correct); });
  };

  // ---------- ZADANIA Z KODEM: zmień / popraw / napisz sam ----------
  function codeStep(step, body, api) {
    const draftKey = `pyklocki.pdraft.${lesson.nr}.${cur}`;
    let draft = null; try { draft = localStorage.getItem(draftKey); } catch (e) { /* brak */ }
    body.innerHTML = `<div class="pt-cols wide-left"><div>
        ${step.noPaste ? '<p class="pt-nopaste">⌨️ Ten krok piszesz sam – wklejanie jest wyłączone. Tak jak na sprawdzianie.</p>' : ''}
        <div class="ex-editor pt-editor"></div>
        <div class="ex-actions"><button type="button" class="btn run" data-a="check">✔ Sprawdź</button>
          <button type="button" class="btn ghost" data-a="reset">↺ Od nowa</button>
          ${step.lifeline ? '<button type="button" class="btn ghost" data-a="life" hidden>🛟 Koło ratunkowe: ułóż z rozsypanki</button>' : ''}</div>
      </div><div><div class="pt-run"></div><div class="pt-results"></div><div class="pt-life"></div></div></div>`;
    const start = step.start || '';
    const ed = PyEditor(body.querySelector('.pt-editor'), { value: draft != null ? draft : start, onChange: (v) => { try { localStorage.setItem(draftKey, v); } catch (e) { /* brak */ } } });
    if (step.noPaste) {
      const ta = body.querySelector('.pt-editor textarea');
      const block = (e) => { e.preventDefault(); api.feedback('⌨️ W tym kroku nie można wklejać kodu – napisz go samodzielnie. To trening przed sprawdzianem.', 'warn'); };
      ta.addEventListener('paste', block); ta.addEventListener('drop', block);
    }
    runBox(body.querySelector('.pt-run'), { getCode: () => ed.getValue() + (step.harness || ''), onResult: (r) => { if (!r.ok && r.errorLine) ed.mark(r.errorLine, 'err'); } });
    const res = body.querySelector('.pt-results');
    const lifeBtn = body.querySelector('[data-a=life]');
    const showLife = () => { if (lifeBtn && !api.st.done && api.st.tries >= 1) lifeBtn.hidden = false; };
    showLife();
    body.querySelector('[data-a=check]').addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true; res.innerHTML = '<p class="hint-inline">Sprawdzam…</p>'; ed.clearMarks();
      const t = await runTests(step, ed.getValue());
      b.disabled = false; res.innerHTML = t.html;
      if (t.ok) api.pass('✅ Wszystkie testy zaliczone! ' + esc(step.explain || ''));
      else { api.fail(`❌ Zaliczone testy: ${t.passed} z ${t.total}.` + (t.err ? ' Program zgłasza błąd. 💡 ' + esc(PyUtil.hintFor(t.err) || '') : ' Porównaj swój wynik z oczekiwanym.')); showLife(); }
    });
    body.querySelector('[data-a=reset]').addEventListener('click', () => { if (confirm('Przywrócić kod startowy?')) { ed.setValue(start); try { localStorage.removeItem(draftKey); } catch (e) { /* brak */ } } });
    if (lifeBtn) lifeBtn.addEventListener('click', () => {
      lifeBtn.hidden = true;
      const host = body.querySelector('.pt-life');
      host.innerHTML = '<h3>🛟 Ułóż program z rozsypanki</h3><div></div>';
      parsonsWidget(host.lastElementChild, { code: step.solution, tests: step.tests, harness: step.harness }, (code) => {
        ed.setValue(code);
        api.pass('🛟 Program ułożony z pomocą rozsypanki. Następnym razem spróbuj napisać go sam od zera!', { helped: true });
      }, api);
    });
    api.onSolution(() => {
      res.innerHTML = `<p class="lbl">Przykładowe rozwiązanie:</p><pre class="code-view">${PyUtil.highlightBlock(step.solution)}</pre><p class="hint-inline">Przepisz je do edytora ${step.noPaste ? '(ręcznie – wklejanie jest wyłączone)' : ''} i kliknij „Sprawdź”.</p>`;
    });
  }
  RENDER.modify = codeStep; RENDER.fix = codeStep; RENDER.write = codeStep;

  // ---------- SPRAWDŹ KOD OD AI ----------
  RENDER.aicheck = (step, body, api) => {
    body.innerHTML = `<div class="pt-ai"><p class="pt-ai-prompt"><b>Uczeń poprosił AI:</b> „${esc(step.prompt)}”</p>
        <p class="pt-ai-label">🤖 AI odpowiedziało tym kodem:</p>${codeTable(step.start)}</div>
      <div class="pt-aiq"></div><div class="pt-aifix" hidden></div>`;
    const qHost = body.querySelector('.pt-aiq');
    const fixHost = body.querySelector('.pt-aifix');
    const openFix = () => {
      if (!fixHost.hidden) return;
      fixHost.hidden = false;
      fixHost.innerHTML = '<h3>🔧 Popraw kod tak, aby robił to, o co prosił uczeń</h3><div></div>';
      codeStep(Object.assign({}, step, { start: step.start }), fixHost.lastElementChild, api);
    };
    choice(qHost, { q: step.q || 'Co jest nie tak z tym kodem?', options: step.options }, (a, b) => {
      const why = qHost.querySelector('.pt-why');
      if (a === step.correct) {
        b.classList.add('ok'); qHost.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; });
        why.className = 'pt-why ok'; why.innerHTML = '✅ ' + esc(step.explain || 'Dobrze wyłapane!') + '<br><b>Wniosek:</b> kod od AI zawsze uruchom i sprawdź na przykładach, zanim mu zaufasz.'; why.hidden = false;
        api.st.aiq = true; save(); openFix();
      } else { b.classList.add('bad'); b.disabled = true; api.fail(); why.className = 'pt-why bad'; why.innerHTML = '❌ ' + esc(optWhy(step, a) || 'Uruchom ten kod w głowie i porównaj z prośbą.'); why.hidden = false; }
    });
    if (api.st.aiq || api.st.done) { qHost.querySelectorAll('.pt-opt').forEach((x) => { x.disabled = true; x.classList.toggle('ok', +x.dataset.k === step.correct); }); openFix(); }
  };

  // ---------- UZUPEŁNIJ LUKI ----------
  RENDER.fill = (step, body, api) => {
    const parts = step.code.split(/\[\[([^[\]]+?)\]\]/); const answers = []; let html = '';
    parts.forEach((p, k) => {
      if (k % 2 === 0) html += PyUtil.highlightBlock(p);
      else {
        const opts = p.split('|'); answers.push(opts);
        const w = Math.max(...opts.map((o) => o.length)) + 2;
        html += `<input class="gap" data-g="${answers.length - 1}" style="width:${w + 1}ch" aria-label="Luka ${answers.length}" spellcheck="false" autocomplete="off">`;
      }
    });
    body.innerHTML = `<pre class="code-view fill-view">${html}</pre><div class="ex-actions"><button type="button" class="btn run" data-a="check">✔ Sprawdź</button></div><div class="pt-out"></div>`;
    const norm = (s) => s.replace(/\s+/g, '');
    const gaps = body.querySelectorAll('.gap');
    if (api.st.done) gaps.forEach((g) => { g.value = answers[+g.dataset.g][0]; g.classList.add('ok'); });
    const full = () => parts.map((p, k) => k % 2 ? body.querySelector(`[data-g="${(k - 1) / 2}"]`).value : p).join('');
    gaps.forEach((g) => g.addEventListener('keydown', (e) => { if (e.key === 'Enter') body.querySelector('[data-a=check]').click(); }));
    body.querySelector('[data-a=check]').addEventListener('click', async () => {
      let good = 0;
      gaps.forEach((g) => { const ok = answers[+g.dataset.g].some((a) => norm(a) === norm(g.value)); g.classList.toggle('ok', ok); g.classList.toggle('bad', !ok); if (ok) good++; });
      if (good === answers.length) {
        const r = await PyRunner.runWithInputs(full(), (step.tests && step.tests[0]) || []);
        body.querySelector('.pt-out').innerHTML = `<p class="lbl">Wynik programu${step.tests && step.tests[0] && step.tests[0].length ? ' (dane: ' + esc(inputsText(step.tests[0])) + ')' : ''}:</p><pre class="out-view">${esc(r.out || r.error || '')}</pre>`;
        api.pass('✅ Wszystkie luki poprawnie! ' + esc(step.explain || ''));
      } else api.fail(`❌ Poprawnie: ${good} z ${answers.length}. Czerwone pola wymagają poprawy.`);
    });
    api.onSolution(() => gaps.forEach((g) => { g.value = answers[+g.dataset.g][0]; g.classList.remove('bad'); }));
  };

  // ---------- UŁÓŻ (rozsypanka) ----------
  function parsonsWidget(host, step, onOk, api) {
    const correct = step.code.split('\n').filter((l) => l.trim() !== '');
    let order = correct.map((_, k) => k);
    do { for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; } }
    while (order.every((x, k) => x === k) && order.length > 1);
    host.innerHTML = `<p class="hint-inline">Przeciągnij linie myszą albo użyj strzałek ▲▼. Wcięcia są już ustawione.</p><ol class="parsons"></ol>
      <div class="ex-actions"><button type="button" class="btn run" data-a="pcheck">✔ Sprawdź kolejność</button></div><div class="pt-pout"></div>`;
    const list = host.querySelector('.parsons'); let drag = null;
    const draw = () => { list.innerHTML = order.map((k, pos) => `<li draggable="true" data-pos="${pos}"><span class="grip" aria-hidden="true">⋮⋮</span><code>${PyUtil.highlight(correct[k])}</code><span class="mv"><button type="button" data-mv="-1" aria-label="w górę">▲</button><button type="button" data-mv="1" aria-label="w dół">▼</button></span></li>`).join(''); };
    draw();
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mv]'); if (!b) return;
      const pos = +b.closest('li').dataset.pos, to = pos + +b.dataset.mv; if (to < 0 || to >= order.length) return;
      [order[pos], order[to]] = [order[to], order[pos]]; draw(); list.querySelector(`li[data-pos="${to}"] [data-mv="${b.dataset.mv}"]`).focus();
    });
    list.addEventListener('dragstart', (e) => { const li = e.target.closest('li'); drag = +li.dataset.pos; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
    list.addEventListener('dragover', (e) => { e.preventDefault(); const li = e.target.closest('li'); list.querySelectorAll('li').forEach((x) => x.classList.toggle('over', x === li)); });
    list.addEventListener('drop', (e) => { e.preventDefault(); const li = e.target.closest('li'); if (!li || drag === null) return; const [m] = order.splice(drag, 1); order.splice(+li.dataset.pos, 0, m); drag = null; draw(); });
    list.addEventListener('dragend', () => { drag = null; list.querySelectorAll('li').forEach((x) => x.classList.remove('over', 'dragging')); });
    host.querySelector('[data-a=pcheck]').addEventListener('click', async () => {
      const code = order.map((k) => correct[k]).join('\n');
      let ok = order.every((x, k) => x === k);
      if (!ok) { // inna kolejność może dawać ten sam, poprawny wynik
        ok = true;
        for (const t of step.tests || [[]]) {
          const exp = await PyRunner.runWithInputs(step.code + (step.harness || ''), t), got = await PyRunner.runWithInputs(code + (step.harness || ''), t);
          if (got.error || exp.error || !PyUtil.sameOutput(got.out, exp.out) || !exp.out.trim()) { ok = false; break; }
        }
      }
      list.querySelectorAll('li').forEach((li, pos) => li.classList.toggle('ok', order[pos] === pos));
      if (ok) onOk(code);
      else api.fail('❌ Jeszcze nie. Zielone linie są już na swoim miejscu. Zastanów się, co musi się wydarzyć najpierw.');
    });
    return { solve() { order = correct.map((_, k) => k); draw(); } };
  }
  RENDER.parsons = (step, body, api) => {
    const w = parsonsWidget(body, step, async (code) => {
      const r = await PyRunner.runWithInputs(code + (step.harness || ''), (step.tests && step.tests[0]) || []);
      body.querySelector('.pt-pout').innerHTML = `<p class="lbl">Wynik programu:</p><pre class="out-view">${esc(r.out)}</pre>`;
      api.pass('✅ Program ułożony poprawnie! ' + esc(step.explain || ''));
    }, api);
    if (api.st.done) w.solve();
    api.onSolution(() => w.solve());
  };

  // ---------- ZBUDUJ Z KLOCKÓW ----------
  function toolboxBlock(type) {
    for (const cat of PyApp.toolbox.contents) for (const it of cat.contents || []) if (it.kind === 'block' && it.type === type) return JSON.parse(JSON.stringify(it));
    return { kind: 'block', type };
  }
  RENDER.blocks = (step, body, api) => {
    const wsKey = `pyklocki.pws.${lesson.nr}.${cur}`;
    body.innerHTML = `<div class="pt-blocks"><div class="pt-bws"></div>
      <div class="pt-bside"><p class="lbl">Twój program w Pythonie (tworzy się sam z klocków):</p><pre class="code-view pt-bcode"></pre>
        <div class="pt-run"></div>
        <div class="ex-actions"><button type="button" class="btn accent" data-a="check">✔ Sprawdź</button><button type="button" class="btn ghost" data-a="reset">↺ Od nowa</button></div>
        <div class="pt-results"></div></div></div>`;
    const ws = Blockly.inject(body.querySelector('.pt-bws'), {
      toolbox: { kind: 'flyoutToolbox', contents: step.toolbox.map(toolboxBlock) },
      renderer: 'zelos', media: 'vendor/media/', sounds: false, trashcan: true, theme: PyApp.blocklyTheme,
      zoom: { controls: true, wheel: true, startScale: document.body.classList.contains('big') ? 1 : 0.8 },
      grid: { spacing: 24, length: 2, colour: '#e3e8ef', snap: true }, move: { scrollbars: true, drag: true, wheel: false }
    });
    cleanups.push(() => ws.dispose());
    const loadStart = () => {
      ws.clear();
      if (step.startBlocks) {
        const blocks = JSON.parse(JSON.stringify(step.startBlocks)); blocks.forEach((b, k) => { b.x = 20; b.y = 20 + k * 60; });
        Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, ws);
      }
    };
    let saved = null; try { saved = JSON.parse(localStorage.getItem(wsKey) || 'null'); } catch (e) { saved = null; }
    if (saved) { try { Blockly.serialization.workspaces.load(saved, ws); } catch (e) { loadStart(); } } else loadStart();
    const codeBox = body.querySelector('.pt-bcode');
    const code = () => PyBlocks.analyze(ws).code;
    const refresh = () => { const c = code(); codeBox.innerHTML = c.trim() ? PyUtil.highlightBlock(c) : '<span class="muted"># przeciągnij klocki z lewej strony</span>'; };
    ws.addChangeListener((e) => { if (e.isUiEvent) return; refresh(); try { localStorage.setItem(wsKey, JSON.stringify(Blockly.serialization.workspaces.save(ws))); } catch (er) { /* brak */ } });
    refresh();
    setTimeout(() => Blockly.svgResize(ws), 0);
    const onResize = () => Blockly.svgResize(ws); window.addEventListener('resize', onResize); cleanups.push(() => window.removeEventListener('resize', onResize));
    runBox(body.querySelector('.pt-run'), { getCode: code });
    const res = body.querySelector('.pt-results');
    body.querySelector('[data-a=check]').addEventListener('click', async (e) => {
      const b = e.currentTarget; b.disabled = true; res.innerHTML = '<p class="hint-inline">Sprawdzam…</p>';
      const t = await runTests(step, code()); b.disabled = false; res.innerHTML = t.html;
      if (t.ok) api.pass('✅ Klocki działają! ' + esc(step.explain || '') + '<br>Zwróć uwagę na kod Pythona obok – tak samo zapiszesz to w edytorze.');
      else api.fail(`❌ Zaliczone testy: ${t.passed} z ${t.total}.` + (t.err ? ' 💡 ' + esc(PyUtil.hintFor(t.err) || '') : ' Porównaj swój wynik z oczekiwanym.'));
    });
    body.querySelector('[data-a=reset]').addEventListener('click', () => { if (confirm('Zacząć od nowa?')) { loadStart(); refresh(); } });
    api.onSolution(() => { res.innerHTML = `<p class="lbl">Rozwiązanie (w Pythonie) – ułóż takie klocki:</p><pre class="code-view">${PyUtil.highlightBlock(step.solution)}</pre>`; });
  };

  // ---------- PODSUMOWANIE: samoocena + statystyki ----------
  RENDER.summary = (step, body, api) => {
    const goals = path.goals.length ? path.goals : ['Rozumiem, czego dotyczyła ta lekcja.'];
    api.st.self = api.st.self || {};
    const steps = path.steps.map((s, i) => ({ s, st: S(i) })).filter((x) => x.s.type !== 'summary');
    const done = steps.filter((x) => x.st.done).length;
    const preds = steps.filter((x) => x.s.type === 'predict' && x.st.done);
    const stars = preds.filter((x) => x.st.predOk).length;
    const sure = preds.filter((x) => x.st.conf === 3); const sureWrong = sure.filter((x) => !x.st.predOk).length;
    const helped = steps.filter((x) => x.st.sol || x.st.helped || x.st.teacher).length;
    const hints = steps.reduce((a, x) => a + (x.st.hints || 0), 0);
    const next = PyApp.nextLesson(lesson);
    body.innerHTML = `<div class="pt-stats">
        <div><b>${done}/${steps.length}</b><span>kroków zaliczonych</span></div>
        <div><b>${stars}/${preds.length}</b><span>trafionych prognoz</span></div>
        <div><b>${hints}</b><span>użytych podpowiedzi</span></div>
        <div><b>${helped}</b><span>kroków z pomocą</span></div></div>
      ${sure.length ? `<p class="pt-calib">${sureWrong ? `🎯 Byłeś <b>pewien</b> ${times(sure.length)}, z czego ${times(sureWrong)} wynik był inny. To normalne – właśnie tak uczy się programista: sprawdza, zamiast zakładać.` : `🎯 Gdy byłeś pewien (${times(sure.length)}), miałeś rację. Świetna samoocena!`}</p>` : ''}
      <h3>Oceń siebie – co już umiesz?</h3>
      <ul class="pt-self">${goals.map((g, k) => `<li><span>${esc(g)}</span><span class="pt-selfbtn" data-g="${k}">
        ${[['3', '😀 umiem'], ['2', '🙂 prawie'], ['1', '😕 jeszcze nie']].map(([v, t]) => `<button type="button" class="btn ghost small ${api.st.self[k] === +v ? 'picked' : ''}" data-v="${v}">${t}</button>`).join('')}</span></li>`).join('')}</ul>
      <div class="pt-next">
        <button type="button" class="btn ghost" data-go="exercises">✅ Dodatkowe ćwiczenia z tematu</button>
        <button type="button" class="btn ghost" data-go="blocks">🧩 Swobodne klocki</button>
        <button type="button" class="btn ghost" data-go="editor">⌨️ Edytor</button>
        ${next ? `<button type="button" class="btn accent" data-next="${next.nr}">Następna lekcja: ${esc(PyApp.lessonLabel(next))} →</button>` : ''}
      </div>`;
    body.querySelector('.pt-self').addEventListener('click', (e) => {
      const b = e.target.closest('[data-v]'); if (!b) return;
      const g = +b.closest('[data-g]').dataset.g; api.st.self[g] = +b.dataset.v; save();
      b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('picked', x === b));
      if (goals.every((_, k) => api.st.self[k])) {
        const weak = goals.filter((_, k) => api.st.self[k] === 1);
        api.pass(weak.length ? `👍 Dziękuję za szczerość. Do powtórki: <b>${weak.map((w) => esc(w.replace(/\.$/, ''))).join('; ')}</b>. Wróć do kroków z tym tematem albo zrób dodatkowe ćwiczenia.` : '🎉 Lekcja ukończona!');
      }
    });
    body.querySelector('.pt-next').addEventListener('click', (e) => {
      const g = e.target.closest('[data-go]'); if (g) PyApp.showView(g.dataset.go);
      const n = e.target.closest('[data-next]'); if (n) PyApp.setLesson(n.dataset.next);
    });
  };

  // =========================================================
  //  NAUCZYCIEL: PIN na komputerze ucznia
  // =========================================================
  function answerHtml(step) {
    const opt = (o, k) => `<b>${'ABCDEF'[k]}</b> ${esc(o[0])}`;
    switch (step.type) {
      case 'warmup': return step.questions.map((q, k) => `<p>${k + 1}. ${opt(q.options[q.correct], q.correct)}</p>`).join('');
      case 'learn': return step.check ? `<p>Pytanie: ${opt(step.check.options[step.check.correct], step.check.correct)}</p>` : '<p>Wystarczy uruchomić przykład i kliknąć „Rozumiem”.</p>';
      case 'predict': return `${step.options ? `<p>Poprawna odpowiedź: <b>${'ABCDEF'[step.correct]}</b></p>` : ''}<pre class="out-view" data-out></pre>`;
      case 'investigate': return `<ol>${step.questions.map((q) => `<li>${esc(q.q)} → <b>${esc(String(q.a[0]))}</b></li>`).join('')}</ol>`;
      case 'explain': return `<p>Wzór: ${esc(step.model)}</p>`;
      case 'quiz': return `<p>${opt(step.options[step.correct], step.correct)}</p>`;
      case 'fill': return `<pre class="code-view">${PyUtil.highlightBlock(step.code.replace(/\[\[([^|\]]+)[^\]]*\]\]/g, '$1'))}</pre>`;
      case 'parsons': return `<pre class="code-view">${PyUtil.highlightBlock(step.code)}</pre>`;
      case 'aicheck': return `<p>Błąd: ${opt(step.options[step.correct], step.correct)}</p><pre class="code-view">${PyUtil.highlightBlock(step.solution)}</pre>`;
      case 'summary': return '<p>Samoocena ucznia – brak jednej poprawnej odpowiedzi.</p>';
      default: return `<pre class="code-view">${PyUtil.highlightBlock(step.solution || '')}</pre>`;
    }
  }
  // PIN przed akcją tylko dla nauczyciela (np. „gotowe klocki”, gotowy kod w edytorze)
  function askTeacherPin(onOk, what) {
    if (teacherActive()) { onOk(); return; }
    const d = $('ptDialog');
    d.innerHTML = `<form method="dialog" class="pt-pin"><h2>🎓 Tylko dla nauczyciela</h2><p class="muted">${esc(what || 'Ta opcja pokazuje gotowe rozwiązanie.')}</p><label>PIN nauczyciela <input type="password" inputmode="numeric" autocomplete="off" id="ptPinIn" maxlength="8"></label>
      <p class="pt-pinerr" hidden>Nieprawidłowy PIN</p><div class="ex-actions"><button class="btn accent" value="ok">Pokaż</button><button class="btn ghost" value="cancel" formnovalidate>Anuluj</button></div></form>`;
    d.showModal(); $('ptPinIn').focus();
    d.querySelector('form').addEventListener('submit', (e) => {
      if (e.submitter && e.submitter.value === 'cancel') return;
      e.preventDefault();
      if ($('ptPinIn').value === PIN) { teacherUntil = Date.now() + 10 * 60 * 1000; d.close(); onOk(); }
      else { d.querySelector('.pt-pinerr').hidden = false; $('ptPinIn').select(); }
    });
  }
  PyApp.teacherActive = () => teacherActive();
  PyApp.askTeacherPin = askTeacherPin;

  function openTeacher() {
    const d = $('ptDialog');
    if (!teacherActive()) {
      d.innerHTML = `<form method="dialog" class="pt-pin"><h2>🎓 Nauczyciel</h2><label>PIN nauczyciela <input type="password" inputmode="numeric" autocomplete="off" id="ptPinIn" maxlength="8"></label>
        <p class="pt-pinerr" hidden>Nieprawidłowy PIN</p><div class="ex-actions"><button class="btn accent" value="ok">Otwórz</button><button class="btn ghost" value="cancel" formnovalidate>Anuluj</button></div></form>`;
      d.showModal(); $('ptPinIn').focus();
      d.querySelector('form').addEventListener('submit', (e) => {
        if (e.submitter && e.submitter.value === 'cancel') return;
        if ($('ptPinIn').value === PIN) { teacherUntil = Date.now() + 10 * 60 * 1000; e.preventDefault(); teacherPanel(); }
        else { e.preventDefault(); d.querySelector('.pt-pinerr').hidden = false; $('ptPinIn').select(); }
      });
      return;
    }
    teacherPanel();
  }
  function teacherPanel() {
    const d = $('ptDialog'); const step = path.steps[cur]; const st = S(cur); const T = TYPES[step.type];
    d.innerHTML = `<div class="pt-tpanel"><h2>🎓 Krok ${cur + 1}: ${T.icon} ${esc(T.name)}${step.title ? ' – ' + esc(step.title) : ''}</h2>
      <p class="pt-tstat">Uczeń: ${st.done ? '✅ zaliczone' : '⏳ w trakcie'} · nieudane próby: <b>${st.tries}</b> · podpowiedzi: <b>${st.hints || 0}</b>${st.sol ? ' · 🔓 widział rozwiązanie' : ''}${st.helped ? ' · 🛟 rozsypanka' : ''}${st.conf ? ' · pewność: ' + ['', '🤷', '🤔', '😎'][st.conf] : ''}</p>
      ${st.text ? `<p class="pt-tstat">Odpowiedź ucznia: „${esc(st.text)}”</p>` : ''}
      <h3>Odpowiedź</h3><div class="pt-tans">${answerHtml(step)}</div>
      ${step.teacher ? `<h3>Wskazówki dla nauczyciela</h3><div class="pt-tnote">${step.teacher}</div>` : ''}
      <div class="ex-actions">
        <button type="button" class="btn accent" data-t="pass" ${st.done ? 'disabled' : ''}>✅ Zalicz ten krok</button>
        <button type="button" class="btn ghost" data-t="unlock">${L().unlock ? '🔒 Zablokuj przeskakiwanie' : '🔓 Odblokuj wszystkie kroki'}</button>
        <button type="button" class="btn ghost" data-t="reset">↺ Wyczyść postęp tej lekcji</button>
        <button type="button" class="btn ghost" data-t="close">Zamknij</button>
      </div><p class="hint-inline">Tryb nauczyciela jest aktywny jeszcze przez kilka minut (podgląd rozwiązań bez limitu prób). PIN zmienisz w pliku <code>js/path-data.js</code>.</p></div>`;
    if (!d.open) d.showModal();
    const out = d.querySelector('[data-out]');
    if (out) PyRunner.runWithInputs(step.code, step.inputs || []).then((r) => { out.textContent = r.out || r.error || ''; });
    d.querySelector('.ex-actions').addEventListener('click', (e) => {
      const b = e.target.closest('[data-t]'); if (!b) return;
      const t = b.dataset.t;
      if (t === 'pass') { Object.assign(S(cur), { done: true, teacher: true }); save(); }
      if (t === 'unlock') { L().unlock = !L().unlock; save(); }
      if (t === 'reset') { if (!confirm('Usunąć postęp ucznia w tej lekcji?')) return; store[lesson.nr] = { cur: 0, steps: {}, unlock: false }; save(); try { Object.keys(localStorage).filter((k) => k.startsWith(`pyklocki.pdraft.${lesson.nr}.`) || k.startsWith(`pyklocki.pws.${lesson.nr}.`)).forEach((k) => localStorage.removeItem(k)); } catch (er) { /* brak */ } }
      d.close(); if (t === 'reset') render(); else openStep(cur);
    });
  }

  // ---------- nawigacja ----------
  $('ptDots').addEventListener('click', (e) => { const b = e.target.closest('.pt-dot'); if (b && !b.disabled) openStep(+b.dataset.i); });
  $('ptPrev').addEventListener('click', () => { if (cur > 0) openStep(cur - 1); });
  $('ptNext').addEventListener('click', () => { if (cur < path.steps.length - 1 && canGo(cur + 1)) openStep(cur + 1); });
  $('ptTeacher').addEventListener('click', openTeacher);

  PyApp.on('lesson', (l) => { lesson = l; if (PyApp.view() === 'path') render(); else { dirty = true; cleanup(); } });
  PyApp.on('view', (name) => { if (name === 'path') { if (dirty) render(); } else { /* klocki w ukrytym widoku zatrzymujemy */ } });
  window.PyPath = { types: TYPES, build: buildPath, answerHtml };
})();
