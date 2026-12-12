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
  try { saved = localStorage.getItem(KEY); } catch (e) { /* brak dostępu */ }
  const editor = PyEditor($('edHost'), {
    value: saved || START,
    onChange: (v) => { try { localStorage.setItem(KEY, v); } catch (e) { /* brak miejsca */ } }
  });
  const cons = PyConsole($('edConsole'));

  // ---------- zakładki ----------
  function showTab(name) {
    document.querySelectorAll('#view-editor .tab').forEach((t) => { const on = t.dataset.etab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    document.querySelectorAll('#view-editor .epanel').forEach((p) => p.classList.toggle('active', p.id === 'epanel-' + name));
    if (name === 'repl') $('replIn').focus();
  }
  document.querySelectorAll('#view-editor .tab').forEach((t) => t.addEventListener('click', () => showTab(t.dataset.etab)));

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
    sel.innerHTML = `<option value="">📂 Wczytaj przykład z lekcji ${PyApp.lessonNo(lesson)}…</option>` +
      lesson.examples.map((ex, i) => `<option value="${i}">${i + 1}. ${esc(ex.title)}</option>`).join('');
  }
  PyApp.on('lesson', fillExamples);
  $('edExamples').addEventListener('change', (e) => {
    if (e.target.value === '') return;
    const lesson = PyApp.lesson(); const i = +e.target.value; const ex = lesson.examples[i];
    if (confirmReplace()) {
      editor.setValue('# ' + ex.title + '\n# ' + ex.desc + '\n# Spróbuj: ' + ex.task + '\n\n' + PyApp.exampleCode(lesson, i));
      editor.onChange && editor.onChange();
      try { localStorage.setItem(KEY, editor.getValue()); } catch (err) { /* brak miejsca */ }
    }
    e.target.value = '';
  });
  function confirmReplace() {
    const v = editor.getValue().trim();
    return !v || v === START.trim() || confirm('Zastąpić obecny kod w edytorze?');
  }

  // przeniesienie kodu z klocków / ściągawki / ćwiczeń
  PyApp.openInEditor = (code) => {
    if (!confirmReplace()) return;
    editor.setValue(code);
    try { localStorage.setItem(KEY, code); } catch (e) { /* brak miejsca */ }
    PyApp.showView('editor'); showTab('console'); cons.clear();
    editor.focus();
  };

  // ---------- plik ----------
  $('edNew').addEventListener('click', () => { if (confirmReplace()) { editor.setValue(''); editor.focus(); } });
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
