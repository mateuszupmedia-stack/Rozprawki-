/* =========================================================
   PyKlocki – logika aplikacji: obszar klocków, panele,
   uruchamianie Pythona (Skulpt), zapis i wczytywanie.
   ========================================================= */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const C = PyBlocks.colours;
  const STORAGE_KEY = 'pyklocki.v1';

  // ---------- Przybornik (toolbox) ----------
  const sh = (type, fields) => ({ shadow: { type, fields } });
  const num = (x) => sh('py_num', { NUM: x });
  const txt = (s) => sh('py_text', { TEXT: s });
  const get = (name) => ({ block: { type: 'py_get', fields: { VAR: name } } });
  const L = (text) => ({ kind: 'label', text });
  const K = (type, inputs, fields) => ({ kind: 'block', type, inputs, fields });

  const toolbox = {
    kind: 'categoryToolbox',
    contents: [
      { kind: 'category', name: 'Wypisywanie', colour: C.out, contents: [
        L('Wypisz na ekranie'), K('py_print', { VALUE: txt('Witaj, świecie!') }),
        L('Wypisz kilka rzeczy w linii'), K('py_print2', { A: txt('Wynik:'), B: num(0) }), K('py_print3', { A: txt('a'), B: txt('b'), C: txt('c') }),
        L('Komentarz (notatka)'), K('py_comment')
      ] },
      { kind: 'category', name: 'Wartości', colour: C.val, contents: [
        L('Liczba'), K('py_num'), L('Tekst'), K('py_text'), L('Prawda / fałsz'), K('py_bool')
      ] },
      { kind: 'category', name: 'Zmienne', colour: C.vars, contents: [
        L('Zapisz wartość w zmiennej'), K('py_set', { VALUE: num(0) }),
        L('Zmień wartość (np. zwiększ o 1)'), K('py_change', { VALUE: num(1) }),
        L('Odczytaj zmienną'), K('py_get')
      ] },
      { kind: 'category', name: 'Wejście', colour: C.inp, contents: [
        L('Wczytaj tekst z klawiatury'), K('py_input'),
        L('Wczytaj liczbę całkowitą'), K('py_input_int'),
        L('Zamiana typów'), K('py_int', { VALUE: txt('5') }), K('py_str', { VALUE: num(5) })
      ] },
      { kind: 'category', name: 'Matematyka', colour: C.math, contents: [
        L('Działania: + - * / // % **'), K('py_arith', { A: num(1), B: num(1) }, { OP: '+' }),
        L('Reszta z dzielenia'), K('py_arith', { A: num(7), B: num(2) }, { OP: '%' }),
        L('Dzielenie całkowite'), K('py_arith', { A: num(7), B: num(2) }, { OP: '//' }),
        L('Liczba losowa'), K('py_randint', { A: num(1), B: num(10) })
      ] },
      { kind: 'category', name: 'Warunki', colour: C.cond, contents: [
        L('Jeżeli…'), K('py_if'), L('Jeżeli… w przeciwnym razie'), K('py_if_else'), L('Jeżeli… a jeśli… w przeciwnym razie'), K('py_if_elif_else'),
        L('Porównania'), K('py_compare', { A: num(0), B: num(0) }, { OP: '==' }),
        L('Łączenie warunków'), K('py_logic'), K('py_not'), K('py_bool')
      ] },
      { kind: 'category', name: 'Pętle', colour: C.loop, contents: [
        L('Powtórz N razy'), K('py_for_range', { N: num(5) }),
        L('Od A do B−1'), K('py_for_range2', { FROM: num(1), TO: num(11) }),
        L('Od A do B−1 z krokiem'), K('py_for_range3', { FROM: num(0), TO: num(10), STEP: num(2) }),
        L('Dla każdego elementu listy'), K('py_for_each', { LIST: get('lista') }),
        L('Dopóki warunek prawdziwy'), K('py_while'),
        L('Przerwij pętlę'), K('py_break')
      ] },
      { kind: 'category', name: 'Funkcje', colour: C.func, contents: [
        L('Zdefiniuj funkcję'), K('py_def'), L('Zwróć wynik'), K('py_return'),
        L('Wywołaj funkcję'), K('py_call'), L('Wynik funkcji (do zmiennej / print)'), K('py_call_expr')
      ] },
      { kind: 'category', name: 'Listy', colour: C.list, contents: [
        L('Nowa lista'), K('py_list'), K('py_list_empty'), K('py_list_zeros', { N: num(10) }),
        L('Element o indeksie'), K('py_list_get', { INDEX: num(0) }),
        L('Zmień element'), K('py_list_set', { INDEX: num(0), VALUE: num(0) }), K('py_list_change', { INDEX: num(0), VALUE: num(1) }),
        L('Dodaj na koniec'), K('py_list_append', { VALUE: num(0) }),
        L('Sortuj / zamień elementy'), K('py_list_sort'), K('py_list_swap', { I: num(0), J: num(1) }),
        L('len, sum, min, max…'), K('py_func', { VALUE: get('lista') }),
        L('Czy element jest w liście?'), K('py_in', { A: num(5), B: get('lista') })
      ] },
      { kind: 'sep' },
      { kind: 'category', name: 'Własny kod', colour: C.adv, contents: [
        L('Instrukcja wpisana ręcznie'), K('py_raw'), L('Wyrażenie wpisane ręcznie'), K('py_raw_expr')
      ] }
    ]
  };

  // ---------- Obszar roboczy ----------
  const ws = Blockly.inject('blocklyDiv', {
    toolbox,
    renderer: 'zelos',
    media: 'vendor/media/',
    sounds: false,
    trashcan: true,
    zoom: { controls: true, wheel: true, startScale: 0.8, maxScale: 2, minScale: 0.4, scaleSpeed: 1.15 },
    grid: { spacing: 24, length: 2, colour: '#e3e8ef', snap: true },
    move: { scrollbars: true, drag: true, wheel: false },
    theme: Blockly.Theme.defineTheme('pyklocki', {
      base: Blockly.Themes.Classic,
      componentStyles: { workspaceBackgroundColour: '#f8fafc', toolboxBackgroundColour: '#ffffff', toolboxForegroundColour: '#1f2937', flyoutBackgroundColour: '#eef2f7', flyoutForegroundColour: '#334155', flyoutOpacity: 0.97, scrollbarColour: '#cbd5e1' },
      fontStyle: { family: 'ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif', size: 11 }
    })
  });

  // ---------- Stan ----------
  let currentLesson = PyLessons[0];
  let lastAnalysis = { code: '', lines: [] };
  let snapshot = ''; // stan klocków zaraz po wczytaniu przykładu
  const takeSnapshot = () => { snapshot = JSON.stringify(Blockly.serialization.workspaces.save(ws)); };
  const isDirty = () => JSON.stringify(Blockly.serialization.workspaces.save(ws)) !== snapshot;
  let loading = false;

  // ---------- Panel lekcji ----------
  function fillLessonSelect() {
    const sel = $('lessonSelect'); const groups = {};
    PyLessons.forEach((l) => {
      if (!groups[l.group]) { groups[l.group] = document.createElement('optgroup'); groups[l.group].label = l.group; sel.appendChild(groups[l.group]); }
      const o = document.createElement('option'); o.value = l.nr; o.textContent = l.nr + '. ' + l.title; groups[l.group].appendChild(o);
    });
    sel.addEventListener('change', () => showLesson(+sel.value, true));
  }

  function showLesson(nr, loadFirst) {
    currentLesson = PyLessons.find((l) => l.nr === nr) || PyLessons[0];
    $('lessonSelect').value = currentLesson.nr;
    $('lessonNr').textContent = currentLesson.nr;
    $('lessonGroup').textContent = currentLesson.group;
    $('lessonTitle').textContent = currentLesson.title;
    $('lessonGoal').textContent = currentLesson.goal;
    $('lessonTheory').innerHTML = currentLesson.theory.map((t) => '<li>' + t + '</li>').join('');
    const ol = $('examplesList'); ol.innerHTML = '';
    currentLesson.examples.forEach((ex, i) => {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'example';
      btn.innerHTML = `<span class="ex-title">${esc(ex.title)}</span><span class="ex-desc">${esc(ex.desc)}</span>`;
      btn.addEventListener('click', () => loadExample(i));
      li.appendChild(btn); ol.appendChild(li);
    });
    $('taskBox').hidden = true;
    if (loadFirst) loadExample(0, true);
  }

  function loadExample(i, silent) {
    const ex = currentLesson.examples[i];
    if (!silent && isDirty() && ws.getAllBlocks(false).length && !confirm('Wczytać przykład „' + ex.title + '”? Obecne klocki zostaną zastąpione.\n(Jeśli chcesz je zachować, najpierw kliknij „Zapisz”.)')) return;
    loading = true;
    ws.clear();
    const blocks = JSON.parse(JSON.stringify(ex.blocks));
    let y = 20;
    blocks.forEach((b) => { b.x = 20; b.y = y; y += 40; });
    Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, ws);
    ws.cleanUp();
    ws.scrollCenter();
    loading = false; takeSnapshot();
    document.querySelectorAll('.example').forEach((el, k) => el.classList.toggle('active', k === i));
    $('taskText').textContent = ex.task; $('taskBox').hidden = false;
    $('consoleOut').textContent = '';
    update();
  }

  // ---------- Kod + wyjaśnienia ----------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KW = new Set(['if', 'elif', 'else', 'for', 'while', 'in', 'def', 'return', 'break', 'continue', 'and', 'or', 'not', 'import', 'from', 'pass', 'True', 'False', 'None']);
  const BI = new Set(['print', 'input', 'int', 'str', 'float', 'len', 'range', 'sum', 'min', 'max', 'abs', 'sorted', 'round', 'list']);
  function highlight(line) {
    const re = /(#.*$)|(f?"(?:[^"\\]|\\.)*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g;
    let out = '', m;
    while ((m = re.exec(line))) {
      if (m[1]) out += `<span class="tk-com">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-num">${m[3]}</span>`;
      else if (m[4]) out += KW.has(m[4]) ? `<span class="tk-kw">${m[4]}</span>` : BI.has(m[4]) ? `<span class="tk-bi">${m[4]}</span>` : esc(m[4]);
      else out += esc(m[0]);
    }
    return out;
  }

  function renderCode(a) {
    const box = $('codeLines');
    if (!a.lines.length) { box.innerHTML = '<p class="empty">Przeciągnij klocki z lewej strony – tutaj pojawi się kod w Pythonie i wyjaśnienie każdej linijki.</p>'; return; }
    let nr = 0;
    box.innerHTML = a.lines.map((ln) => {
      nr++;
      if (ln.blank) return `<div class="row blank"><span class="ln">${nr}</span><code></code></div>`;
      const ind = ln.code.match(/^\s*/)[0].length;
      const tips = ln.tips && ln.tips.length ? `<div class="tips">${ln.tips.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : '';
      const ex = ln.explain ? `<div class="explain" style="margin-left:${ind}ch">${esc(ln.explain)}${tips}</div>` : (tips ? `<div class="explain" style="margin-left:${ind}ch">${tips}</div>` : '');
      return `<div class="row" data-id="${ln.blockId || ''}"><span class="ln">${nr}</span><div class="cell"><code>${highlight(ln.code)}</code>${ex}</div></div>`;
    }).join('');
  }

  function renderSteps(a) {
    const ol = $('stepsList');
    const items = a.lines.filter((l) => !l.blank && !/^\s*#/.test(l.code));
    if (!items.length) { ol.innerHTML = '<li class="empty">Brak kroków – ułóż program z klocków.</li>'; return; }
    ol.innerHTML = items.map((l) => {
      const lvl = Math.floor(l.code.match(/^\s*/)[0].length / 4);
      return `<li style="margin-left:${lvl * 1.4}rem" data-id="${l.blockId || ''}"><span class="step-text">${esc(l.explain || l.code.trim())}</span><code>${esc(l.code.trim())}</code></li>`;
    }).join('');
  }

  // ---------- Schemat blokowy ----------
  function flowSeq(nodes) {
    return nodes.map((nd) => `<div class="fc-step">${flowNode(nd)}</div>`).join('');
  }
  function flowNode(nd) {
    switch (nd.kind) {
      case 'io': return `<div class="fc-node io"><span>${esc(nd.text)}</span></div>`;
      case 'sub': return `<div class="fc-node sub"><span>${esc(nd.text)}</span></div>`;
      case 'if': return `<div class="fc-if"><div class="fc-node dec"><span>${esc(nd.text)}</span></div>
        <div class="fc-branches"><div class="fc-branch"><span class="fc-lbl yes">TAK</span>${flowSeq(nd.yes) || '<div class="fc-empty"></div>'}</div>
        <div class="fc-branch"><span class="fc-lbl no">NIE</span>${flowSeq(nd.no) || '<div class="fc-empty"></div>'}</div></div></div>`;
      case 'loop': return `<div class="fc-loop"><div class="fc-node dec"><span>${esc(nd.text)}</span></div>
        <div class="fc-loop-body"><span class="fc-lbl yes">TAK – wykonaj i wróć ↺</span>${flowSeq(nd.body) || '<div class="fc-empty"></div>'}</div>
        <span class="fc-lbl no exit">NIE – wyjdź z pętli ↓</span></div>`;
      default: return `<div class="fc-node proc"><span>${esc(nd.text)}</span></div>`;
    }
  }
  function renderFlow() {
    const charts = PyBlocks.flowchart(ws);
    $('flowchart').innerHTML = charts.length ? charts.map((c) => `<figure class="fc"><figcaption>${esc(c.title)}</figcaption>
      <div class="fc-node term"><span>${esc(c.start)}</span></div>${flowSeq(c.nodes)}<div class="fc-step"><div class="fc-node term"><span>STOP</span></div></div></figure>`).join('')
      : '<p class="empty">Schemat pojawi się, gdy ułożysz program.</p>';
  }

  // ---------- Odświeżanie ----------
  let timer = null;
  function update() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        lastAnalysis = PyBlocks.analyze(ws);
        renderCode(lastAnalysis); renderSteps(lastAnalysis);
        if ($('panel-flow').classList.contains('active')) renderFlow();
        markSelected();
      } catch (e) { console.error(e); }
      save();
    }, 120);
  }

  ws.addChangeListener((e) => {
    if (e.type === Blockly.Events.SELECTED) { markSelected(); return; }
    if (e.isUiEvent) return;
    update();
  });

  // Powiązanie: klocek ↔ linijka kodu
  function stmtAncestor(b) { while (b && b.outputConnection && b.getParent()) b = b.getParent(); return b; }
  function markSelected() {
    const sel = Blockly.getSelected && Blockly.getSelected();
    const b = sel && sel.type ? stmtAncestor(sel) : null;
    document.querySelectorAll('[data-id]').forEach((el) => el.classList.toggle('selected', !!b && el.dataset.id === b.id));
    const first = b && document.querySelector('#codeLines .row.selected');
    if (first) first.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }
  function bindRowEvents(container) {
    container.addEventListener('mouseover', (e) => { const r = e.target.closest('[data-id]'); ws.highlightBlock(r && r.dataset.id ? r.dataset.id : null); });
    container.addEventListener('mouseleave', () => ws.highlightBlock(null));
    container.addEventListener('click', (e) => {
      const r = e.target.closest('[data-id]'); if (!r || !r.dataset.id) return;
      const b = ws.getBlockById(r.dataset.id); if (!b) return;
      b.select(); ws.centerOnBlock(b.id);
    });
  }
  bindRowEvents($('codeLines')); bindRowEvents($('stepsList'));

  // ---------- Zakładki i przełączniki ----------
  document.querySelectorAll('.tab').forEach((tab) => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => { t.classList.toggle('active', t === tab); t.setAttribute('aria-selected', t === tab); });
    document.querySelectorAll('.panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + tab.dataset.tab));
    if (tab.dataset.tab === 'flow') renderFlow();
  }));
  $('toggleExplain').addEventListener('change', (e) => document.body.classList.toggle('no-explain', !e.target.checked));
  $('toggleTips').addEventListener('change', (e) => document.body.classList.toggle('no-tips', !e.target.checked));
  $('btnCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lastAnalysis.code); flash($('btnCopy'), 'Skopiowano ✓'); }
    catch (e) { flash($('btnCopy'), 'Nie udało się'); }
  });
  function flash(btn, text) { const old = btn.textContent; btn.textContent = text; setTimeout(() => { btn.textContent = old; }, 1400); }

  // ---------- Konsola i uruchamianie (Skulpt) ----------
  const out = $('consoleOut');
  let running = false, stopRequested = false;
  function write(text, cls) {
    const span = document.createElement('span'); if (cls) span.className = cls; span.textContent = text;
    out.appendChild(span); out.scrollTop = out.scrollHeight;
  }
  function askInput(prompt) {
    return new Promise((resolve, reject) => {
      if (prompt) write(prompt, 'prompt');
      const field = document.createElement('input');
      field.type = 'text'; field.className = 'console-input'; field.setAttribute('aria-label', 'Odpowiedź dla programu');
      out.appendChild(field); field.focus();
      const finish = () => {
        const val = field.value; field.remove(); write(val + '\n', 'typed');
        document.removeEventListener('pyklocki-stop', onStop); resolve(val);
      };
      const onStop = () => { field.remove(); reject(new Error('stop')); };
      document.addEventListener('pyklocki-stop', onStop);
      field.addEventListener('keydown', (e) => { if (e.key === 'Enter') finish(); });
    });
  }

  const HINTS = [
    [/NameError/, 'Python nie zna tej nazwy. Sprawdź, czy zmienna/funkcja została wcześniej utworzona i czy nazwa jest napisana identycznie (wielkość liter ma znaczenie).'],
    [/ZeroDivisionError/, 'Dzielenie przez zero jest niedozwolone. Sprawdź, czy dzielnik nie jest równy 0.'],
    [/TypeError.*(str|concatenate|unsupported operand)/, 'Mieszasz tekst i liczby. Wartość z input() to tekst – użyj int(...), aby zamienić ją na liczbę, albo str(...), aby liczbę zamienić na tekst.'],
    [/TypeError/, 'Niewłaściwy typ danych lub zła liczba argumentów funkcji.'],
    [/IndexError/, 'Indeks spoza listy. Pamiętaj: indeksy liczymy od 0, a ostatni ma numer len(lista) - 1.'],
    [/ValueError/, 'Nie da się zamienić tej wartości – np. int("abc"). Wpisz liczbę całkowitą.'],
    [/IndentationError/, 'Błąd wcięć – sprawdź, czy klocki są poprawnie włożone do środka bloków.'],
    [/SyntaxError/, 'Błąd składni – sprawdź klocki „Własny kod” i puste pola.'],
    [/TimeLimitError|time limit/i, 'Program działał za długo – może pętla nigdy się nie kończy? Sprawdź warunek pętli while.']
  ];

  async function run() {
    if (running) return;
    const code = lastAnalysis.code = PyBlocks.analyze(ws).code;
    out.textContent = '';
    if (!code.trim()) { write('Brak programu – ułóż klocki.\n', 'info'); return; }
    running = true; stopRequested = false;
    $('btnRun').disabled = true; $('btnStop').disabled = false;
    write('▶ Start programu\n', 'info');
    Sk.configure({
      output: (t) => write(t),
      read: (x) => { if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[x] === undefined) throw new Error("Brak pliku: '" + x + "'"); return Sk.builtinFiles.files[x]; },
      inputfun: askInput,
      inputfunTakesPrompt: true,
      __future__: Sk.python3,
      execLimit: null,
      yieldLimit: 100,
      killableWhile: true,
      killableFor: true
    });
    try {
      await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, code, true), {
        '*': () => { if (stopRequested) throw new Error('stop'); }
      });
      write('■ Koniec programu\n', 'info');
    } catch (err) {
      const msg = String(err && err.toString ? err.toString() : err);
      if (stopRequested || /\bstop\b/.test(msg)) write('\n■ Zatrzymano program.\n', 'info');
      else {
        write('\n✖ Błąd: ' + msg.replace(/ on line (\d+)/, ' (linia $1)') + '\n', 'err');
        const hint = HINTS.find(([re]) => re.test(msg));
        if (hint) write('💡 ' + hint[1] + '\n', 'hint');
        const m = msg.match(/on line (\d+)/); if (m) markErrorLine(+m[1]);
      }
    } finally {
      running = false; $('btnRun').disabled = false; $('btnStop').disabled = true;
    }
  }
  function markErrorLine(nr) {
    const rows = document.querySelectorAll('#codeLines .row'); const r = rows[nr - 1];
    if (r) { r.classList.add('error'); r.scrollIntoView({ block: 'center' }); setTimeout(() => r.classList.remove('error'), 4000); }
  }
  $('btnRun').addEventListener('click', run);
  $('btnStop').addEventListener('click', () => { stopRequested = true; document.dispatchEvent(new Event('pyklocki-stop')); });
  $('btnClear').addEventListener('click', () => { out.textContent = ''; });
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run(); });

  // ---------- Zapis / wczytywanie ----------
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ lesson: currentLesson.nr, ws: Blockly.serialization.workspaces.save(ws) })); } catch (e) { /* brak miejsca lub tryb prywatny */ }
  }
  function download(name, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('btnSave').addEventListener('click', () => download('projekt-pyklocki.json', JSON.stringify({ app: 'PyKlocki', lesson: currentLesson.nr, ws: Blockly.serialization.workspaces.save(ws) }, null, 1), 'application/json'));
  $('btnDownloadPy').addEventListener('click', () => download('program.py', PyBlocks.analyze(ws).code, 'text/x-python'));
  $('btnOpen').addEventListener('click', () => $('fileInput').click());
  $('fileInput').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      if (data.lesson) showLesson(data.lesson, false);
      loading = true; Blockly.serialization.workspaces.load(data.ws || data, ws); loading = false; takeSnapshot(); update();
    } catch (err) { loading = false; alert('Nie udało się wczytać pliku. Czy to na pewno projekt PyKlocki (.json)?'); }
    e.target.value = '';
  });
  $('btnNew').addEventListener('click', () => {
    if (ws.getAllBlocks(false).length && !confirm('Wyczyścić obszar roboczy? Niezapisane klocki znikną.')) return;
    ws.clear(); $('taskBox').hidden = true; document.querySelectorAll('.example').forEach((el) => el.classList.remove('active')); update();
  });

  // ---------- Start ----------
  fillLessonSelect();
  let restored = false;
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (saved && saved.ws) {
      showLesson(saved.lesson, false);
      loading = true; Blockly.serialization.workspaces.load(saved.ws, ws); loading = false;
      restored = ws.getAllBlocks(false).length > 0; update();
    }
  } catch (e) { loading = false; }
  if (!restored) showLesson(PyLessons[0].nr, true);
  window.addEventListener('resize', () => Blockly.svgResize(ws));
})();
