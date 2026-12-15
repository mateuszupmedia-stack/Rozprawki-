/* =========================================================
   PY Blocks – tryb EDYTOR: zwykły kod Pythona, konsola,
   terminal interaktywny (>>>) i śledzenie zmiennych.
   ========================================================= */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = PyUtil.esc;
  const KEY = 'pyklocki.editor';
  const START = '# Witaj w edytorze Pythona!\n# Napisz program i kliknij ▶ Uruchom (albo Ctrl+Enter).\n\nimie = input("Jak masz na imię? ")\nprint("Cześć,", imie)\n';

  let saved = null;
  let wcoach = null, wtimer = null; // tryb „Pisz krok po kroku”
  try { saved = localStorage.getItem(KEY); } catch (e) { /* brak dostępu */ }
  const editor = PyEditor($('edHost'), {
    value: saved || START,
    onChange: (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* brak miejsca */ } if (wcoach) { clearTimeout(wtimer); wtimer = setTimeout(wcheck, 200); } }
  });
  const cons = PyConsole($('edConsole'));

  // ---------- zakładki ----------
  function showTab(name) {
    document.querySelectorAll('#view-editor .right .tab').forEach((t) => { const on = t.dataset.etab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    document.querySelectorAll('#view-editor .epanel').forEach((p) => p.classList.toggle('active', p.id === 'epanel-' + name));
    if (name === 'repl') $('replIn').focus();
  }
  document.querySelectorAll('#view-editor .right .tab').forEach((t) => t.addEventListener('click', () => showTab(t.dataset.etab)));

  // ---------- uruchamianie ----------
  async function run(trace) {
    if (cons.running) return;
    editor.clearMarks();
    if (!trace) showTab('console');
    $('edRun').disabled = $('edTrace').disabled = true; $('edStop').disabled = false;
    const r = await cons.runCode(editor.getValue(), trace ? { trace: true } : null);
    $('edRun').disabled = $('edTrace').disabled = false; $('edStop').disabled = true;
    if (!r) return;
    if (!r.ok && r.errorLine) { editor.mark(r.errorLine, 'err'); editor.focusLine(r.errorLine); }
    if (trace) {
      showTab('trace');
      PyTrace.render($('edTraceBox'), r.steps, editor.getValue().split('\n'), (line) => {
        editor.clearMarks(); editor.mark(line, 'cur'); editor.focusLine(line);
        if (!r.ok && r.errorLine) editor.mark(r.errorLine, 'err');
      }, r.ok ? null : r.error);
    }
  }
  $('edRun').addEventListener('click', () => run(false));
  $('edTrace').addEventListener('click', () => run(true));
  $('edStop').addEventListener('click', () => cons.stop());
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && PyApp.view() === 'editor' && cons.running) cons.stop(); });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && PyApp.view() === 'editor') { e.preventDefault(); run(false); } });

  // ---------- przykłady z bieżącej lekcji ----------
  function fillExamples(lesson) {
    const sel = $('edExamples');
    sel.innerHTML = `<option value="">📂 Przykłady z lekcji ${PyApp.lessonNo(lesson)}…</option>` +
      '<optgroup label="✍️ Napisz sam – krok po kroku">' +
      lesson.examples.map((ex, i) => `<option value="w${i}">${i + 1}. ${esc(ex.title)}</option>`).join('') + '</optgroup>' +
      (PyApp.isTeacher ? '<optgroup label="📂 Wczytaj gotowy kod">' : '<optgroup label="🔒 Gotowy kod – nauczyciel (PIN)">') +
      lesson.examples.map((ex, i) => `<option value="${i}">${i + 1}. ${esc(ex.title)}</option>`).join('') + '</optgroup>';
  }
  PyApp.on('lesson', (l) => { fillExamples(l); endWrite(); showLesson(l); showSide('lesson'); });

  // ---------- lewy panel: Lekcja | Instrukcja (jak w Klockach) ----------
  function showSide(name) {
    document.querySelectorAll('#edSide .tab').forEach((t) => { const on = t.dataset.stab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    document.querySelectorAll('#edSide .panel').forEach((p) => p.classList.toggle('active', p.id === 'spanel-' + name));
  }
  document.querySelectorAll('#edSide .tab').forEach((t) => t.addEventListener('click', () => showSide(t.dataset.stab)));
  function showLesson(l) {
    $('edLessonNr').textContent = PyApp.lessonNo(l);
    $('edLessonGroup').textContent = PyApp.lessonGroup(l);
    $('edLessonTitle').textContent = l.title;
    $('edLessonGoal').textContent = l.goal;
    $('edLessonTheory').innerHTML = l.theory.map((t) => '<li>' + t + '</li>').join('');
  }
  $('edStartWrite').addEventListener('click', () => startWrite(PyApp.activeExample >= 0 ? PyApp.activeExample : 0));
  $('edGoExercises').addEventListener('click', () => PyApp.showView('exercises'));
  $('edExamples').addEventListener('change', (e) => {
    if (e.target.value === '') return;
    if (e.target.value[0] === 'w') { const wi = +e.target.value.slice(1); e.target.value = ''; startWrite(wi); return; }
    const lesson = PyApp.lesson(); const i = +e.target.value; const ex = lesson.examples[i];
    e.target.value = '';
    const load = () => { if (confirmReplace()) {
      endWrite();
      editor.setValue('# ' + ex.title + '\n# ' + ex.desc + '\n# Spróbuj: ' + ex.task + '\n\n' + PyApp.exampleCode(lesson, i));
      editor.onChange && editor.onChange();
      try { localStorage.setItem(KEY, editor.getValue()); } catch (err) { /* brak miejsca */ }
    } };
    if (PyApp.askTeacherPin) PyApp.askTeacherPin(load, 'Gotowy kod pokazuje całe rozwiązanie przykładu. Uczeń pisze program sam – „✍️ Pisz krok po kroku”.'); else load();
  });
  function confirmReplace() {
    const v = editor.getValue().trim();
    return !v || v === START.trim() || confirm('Zastąpić obecny kod w edytorze?');
  }

  // przeniesienie kodu z klocków / ściągawki / ćwiczeń
  PyApp.openInEditor = (code) => {
    if (!confirmReplace()) return;
    endWrite();
    editor.setValue(code);
    try { localStorage.setItem(KEY, code); } catch (e) { /* brak miejsca */ }
    PyApp.showView('editor'); showTab('console'); cons.clear();
    editor.focus();
  };

  // ---------- Pisz krok po kroku: instrukcja linijka po linijce ----------
  // Uczeń pisze sam. Najpierw dostaje opis słowny, potem (na żądanie) szablon linijki, a na końcu całą linijkę.
  // Kod sprawdzamy na bieżąco: spacje wewnątrz linijki i rodzaj cudzysłowu nie mają znaczenia, wcięcie – ma.
  const KEEP = new Set(['for', 'in', 'range', 'if', 'elif', 'else', 'while', 'def', 'return', 'print', 'input', 'int', 'str', 'float',
    'and', 'or', 'not', 'import', 'True', 'False', 'None', 'break', 'continue', 'len', 'sum', 'min', 'max', 'abs', 'sorted', 'round',
    'random', 'randint', 'turtle', 'append', 'sort', 'ord', 'chr', 'bin', 'hex', 'forward', 'backward', 'left', 'right', 'penup', 'pendown',
    'color', 'fillcolor', 'bgcolor', 'begin_fill', 'end_fill', 'pensize', 'speed', 'circle', 'dot', 'goto', 'setheading', 'hideturtle', 'home']);

  function norm(line) {
    line = line.replace(/\t/g, '    ').replace(/\s+$/, '');
    const ind = line.match(/^ */)[0].length;
    let out = '', q = null;
    for (const ch of line.slice(ind)) {
      if (q) { if (ch === q) { out += '"'; q = null; } else out += ch; continue; }
      if (ch === '"' || ch === "'") { q = ch; out += '"'; continue; }
      if (ch === '#') break;
      if (!/\s/.test(ch)) out += ch;
    }
    return { ind, c: out };
  }
  // szablon linijki: słowa kluczowe i nawiasy zostają, resztę zastępuje ▢
  function template(code) {
    return code.replace(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, '"▢"').replace(/\b\d+(\.\d+)?\b/g, '▢')
      .replace(/[A-Za-z_ąćęłńóśźżĄĆĘŁŃÓŚŹŻ][\w.ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]*/g, (w) => w.split('.').every((p) => KEEP.has(p)) ? w : '▢');
  }

  function startWrite(i, force) {
    const lesson = PyApp.lesson(), ex = lesson.examples[i];
    let lines = [];
    try { lines = PyApp.exampleLines(lesson, i); } catch (e) { console.error(e); }
    const steps = lines.filter((l) => !l.blank && !/^\s*#/.test(l.code)).map((l) => {
      const n = norm(l.code); return { code: l.code.replace(/\s+$/, ''), explain: l.explain, ind: n.ind, c: n.c };
    });
    if (!steps.length) return;
    PyApp.showView('editor');
    const v = editor.getValue().trim();
    const written = v.split('\n').some((l) => l.trim() && !l.trim().startsWith('#'));
    if (written && v !== START.trim() && !force && !confirm('Zacząć pisać „' + ex.title + '” od zera? Obecny kod w edytorze zniknie.\n(Jeśli chcesz go zachować, najpierw kliknij „Zapisz .py”.)')) return;
    wcoach = { exIndex: i, steps, done: 0, hint: 0, finished: false };
    editor.setValue('# ' + ex.title + ' – napisz program linijka po linijce\n');
    try { localStorage.setItem(KEY, editor.getValue()); } catch (e) { /* brak miejsca */ }
    cons.clear(); showTab('console');
    $('wcoach').hidden = false; $('wcoachEmpty').hidden = true; showSide('guide');
    $('wcoachTitle').textContent = ex.title;
    wcheck();
    const ta = editor.textarea; ta.focus(); ta.selectionStart = ta.selectionEnd = ta.value.length;
  }
  function endWrite() { wcoach = null; $('wcoach').hidden = true; $('wcoachEmpty').hidden = false; }
  PyApp.startWrite = startWrite;
  $('edWrite').addEventListener('click', () => {
    startWrite(PyApp.activeExample >= 0 ? PyApp.activeExample : 0);
  });

  function wcheck() {
    if (!wcoach) return;
    const steps = wcoach.steps;
    const mine = editor.getValue().split('\n').map((t, idx) => Object.assign(norm(t), { nr: idx + 1, raw: t }))
      .filter((m) => m.c !== '');
    let k = 0; while (k < steps.length && k < mine.length && mine[k].c === steps[k].c && mine[k].ind === steps[k].ind) k++;
    let fb = null;
    if (k < mine.length) {
      const m = mine[k], t = steps[k], last = k === mine.length - 1;
      if (!t) fb = `Linijka ${m.nr} jest już niepotrzebna – program jest gotowy bez niej.`;
      else if (m.c === t.c) fb = `Linijka ${m.nr} jest dobra, ale ma złe wcięcie: ` + (t.ind ? `potrzeba ${t.ind} spacji (wciśnij Tab ${t.ind / 4 > 1 ? t.ind / 4 + ' razy' : ''}).` : 'ma być bez wcięcia, przy lewej krawędzi (Shift+Tab).');
      else if (last && t.c.startsWith(m.c) && m.ind === t.ind) fb = null; // uczeń jeszcze pisze tę linijkę
      else {
        const tips = [];
        if (m.ind !== t.ind) tips.push(t.ind ? `wcięcie: ${t.ind} spacji` : 'bez wcięcia');
        if (t.c.endsWith(':') && !m.c.endsWith(':')) tips.push('brakuje dwukropka <code>:</code> na końcu');
        const cnt = (x, ch) => x.split(ch).length - 1;
        if (cnt(m.c, '(') !== cnt(m.c, ')')) tips.push('sprawdź nawiasy – każdy <code>(</code> musi mieć swój <code>)</code>');
        if (cnt(m.c, '"') % 2) tips.push('brakuje cudzysłowu zamykającego tekst');
        fb = `Linijka ${m.nr} jeszcze nie pasuje` + (tips.length ? ': ' + tips.join('; ') + '.' : '. Porównaj ją z podpowiedzią.');
        editor.mark(m.nr, 'err');
      }
    }
    if (k > wcoach.done) wcoach.hint = 0;
    const advanced = k > wcoach.done; wcoach.done = k;
    wrender(k, fb, advanced);
  }

  function wrender(k, fb, advanced) {
    const steps = wcoach.steps, n = steps.length, finished = k >= n && !fb;
    $('wcoachBar').style.width = Math.round((Math.min(k, n) / n) * 100) + '%';
    $('wcoachStep').textContent = finished ? 'Gotowe ✓' : 'Linijka ' + (Math.min(k, n - 1) + 1) + ' z ' + n;
    $('wcoach').classList.toggle('done', finished);
    if (finished) {
      $('wcoachBody').innerHTML = '<p class="coach-text"><b>🎉 Program napisany samodzielnie!</b> Kliknij <b>▶ Uruchom</b> (albo Ctrl+Enter) i sprawdź, czy działa.</p>' +
        '<div class="coach-actions"><button type="button" class="btn small" id="wcoachAgain">Napisz jeszcze raz</button></div>';
      $('wcoachAgain').addEventListener('click', () => startWrite(wcoach.exIndex, true));
      if (!wcoach.finished) wcoach.finished = true;
      return;
    }
    const s = steps[Math.min(k, n - 1)];
    const prevInd = k > 0 ? steps[k - 1].ind : 0;
    const indTxt = s.ind ? (s.ind > prevInd ? `Pisz <b>z wcięciem</b> (${s.ind} spacji – Enter po dwukropku zrobi je sam).` : `Pisz z wcięciem ${s.ind} spacji.`) :
      (prevInd ? 'Pisz <b>bez wcięcia</b> – przy lewej krawędzi (Shift+Tab cofa wcięcie).' : '');
    const h = wcoach.hint;
    $('wcoachBody').innerHTML =
      (advanced && !fb ? '<p class="coach-ok">✓ Dobrze! Następna linijka:</p>' : '') +
      `<p class="coach-text">${esc(s.explain || 'Napisz kolejną linijkę programu.')}</p>` +
      (indTxt ? `<p class="coach-parts">${indTxt}</p>` : '') +
      (h >= 1 ? `<p class="coach-sub">Szablon – w miejsce ▢ wpisz właściwe wartości:</p><pre class="coach-code">${esc(template(s.code.trim()))}</pre>` : '') +
      (h >= 2 ? `<p class="coach-sub">Cała linijka:</p><pre class="coach-code">${PyUtil.highlight(s.code.trim())}</pre>` : '') +
      (fb ? `<p class="coach-fb warn">${fb}</p>` : '') +
      (h < 2 ? `<div class="coach-actions"><button type="button" class="btn small" id="wcoachHint">${h === 0 ? '💡 Podpowiedź' : '👀 Pokaż całą linijkę'}</button></div>` : '');
    const hb = $('wcoachHint');
    if (hb) hb.addEventListener('click', () => { wcoach.hint = h + 1; wrender(wcoach.done, fb, false); editor.focus(); });
  }
  $('wcoachClose').addEventListener('click', endWrite);

  // ---------- plik ----------
  $('edNew').addEventListener('click', () => { if (confirmReplace()) { endWrite(); editor.setValue(''); editor.focus(); } });
  $('edSave').addEventListener('click', () => PyApp.download('program.py', editor.getValue(), 'text/x-python'));
  $('edOpen').addEventListener('click', () => $('edFile').click());
  $('edFile').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    editor.setValue((await f.text()).replace(/\t/g, '    ').replace(/\r/g, ''));
    try { localStorage.setItem(KEY, editor.getValue()); } catch (err) { /* brak miejsca */ }
    e.target.value = '';
  });

  // =========================================================
  //  TERMINAL >>> (jak Shell w IDLE)
  // =========================================================
  const rout = $('replOut'), rin = $('replIn');
  const history = []; let hpos = 0; let buffer = []; let busy = false;
  function rwrite(text, cls) {
    const s = document.createElement('span'); if (cls) s.className = cls; s.textContent = text;
    rout.appendChild(s); rout.scrollTop = rout.scrollHeight;
  }
  function banner() {
    rout.textContent = '';
    rwrite('Python (Skulpt) – terminal interaktywny, jak Shell w IDLE.\nWpisz np. 2 + 3 albo x = 5, potem x * 2. Wpisz pomoc, aby zobaczyć podpowiedzi.\n', 'info');
  }
  banner();
  rin.addEventListener('keydown', async (e) => {
    if (e.key === 'ArrowUp') { e.preventDefault(); if (hpos > 0) { hpos--; rin.value = history[hpos]; } return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); if (hpos < history.length - 1) { hpos++; rin.value = history[hpos]; } else { hpos = history.length; rin.value = ''; } return; }
    if (e.key === 'Tab') { e.preventDefault(); rin.value += '    '; return; }
    if (e.key !== 'Enter' || busy) return;
    const line = rin.value; rin.value = '';
    rwrite((buffer.length ? '... ' : '>>> ') + line + '\n', 'echo');
    if (line.trim()) { history.push(line); }
    hpos = history.length;
    if (!buffer.length && line.trim() === 'pomoc') {
      rwrite('Przykłady:\n  2 ** 10        potęgowanie\n  17 % 5         reszta z dzielenia\n  17 // 5        dzielenie całkowite\n  t = [3, 1, 2]  lista\n  sorted(t)      posortowana kopia\n  len("Python")  długość tekstu\n  type(3.5)      typ wartości\nZmienne są pamiętane do restartu terminala.\n', 'info');
      return;
    }
    // blok wielolinijkowy: po dwukropku zbieramy linie do pustej linii
    if (buffer.length || /:\s*(#.*)?$/.test(line)) {
      if (line.trim() !== '') {
        buffer.push(line);
        const ind = (line.match(/^\s*/)[0].length) + (/:\s*$/.test(line) ? 4 : 0);
        rin.value = ' '.repeat(ind);
        $('replPs').textContent = '...';
        return;
      }
    }
    const src = buffer.length ? buffer.join('\n') : line;
    buffer = []; $('replPs').textContent = '>>>';
    if (!src.trim()) return;
    busy = true;
    const r = await PyRunner.repl.exec(src, (t) => rwrite(t));
    busy = false;
    if (!r.ok && r.error) {
      rwrite(PyUtil.plError(r.error) + '\n', 'err');
      const h = PyUtil.hintFor(r.error); if (h) rwrite('💡 ' + h + '\n', 'hint');
    }
    rin.focus();
  });
  $('replReset').addEventListener('click', () => { PyRunner.repl.reset(); buffer = []; $('replPs').textContent = '>>>'; banner(); rwrite('=== RESTART – zmienne wyczyszczone ===\n', 'info'); rin.focus(); });
  $('repl').addEventListener('click', (e) => { if (!window.getSelection().toString() && e.target.tagName !== 'INPUT') rin.focus(); });
})();
