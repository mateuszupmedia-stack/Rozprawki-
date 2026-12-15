/* =========================================================
   PY Blocks – powłoka aplikacji (zakładki, wybór lekcji,
   tryb dużego tekstu) oraz tryb KLOCKI.
   ========================================================= */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = PyUtil.esc;
  const C = PyBlocks.colours;
  const STORAGE_KEY = 'pyklocki.v1';

  // =========================================================
  //  POWŁOKA: lekcja, zakładki, A+
  // =========================================================
  const listeners = { lesson: [], view: [] };
  let currentLesson = PyLessons[0];
  let currentView = 'path';

  // ---------- Kursy (wybór klasy) ----------
  const COURSES = window.PyCourses || [{ id: 'all', short: 'Wszystkie', name: 'Wszystkie lekcje', numbering: 'nr', lessons: PyLessons.map((l) => ({ nr: l.nr })) }];
  let currentCourse = COURSES[0];
  try { currentCourse = COURSES.find((c) => c.id === localStorage.getItem('pyklocki.course')) || COURSES[0]; } catch (e) { /* brak dostępu */ }
  const byNr = (nr) => PyLessons.find((l) => l.nr === +nr);
  const courseLessons = (c) => (c || currentCourse).lessons.map((x) => byNr(x.nr)).filter(Boolean);
  const inCourse = (nr, c) => (c || currentCourse).lessons.some((x) => x.nr === +nr);

  const PyApp = window.PyApp = {
    lesson: () => currentLesson,
    view: () => currentView,
    on(ev, fn) { listeners[ev].push(fn); },
    courses: COURSES,
    course: () => currentCourse,
    courseLessons: () => courseLessons(),
    inCourse: (nr) => inCourse(nr),
    // numer wyświetlany: w SP – numer lekcji, w LO – kolejny temat w kursie
    lessonNo(l) {
      if (currentCourse.numbering !== 'index') return String(l.nr);
      const i = currentCourse.lessons.findIndex((x) => x.nr === l.nr);
      return i < 0 ? String(l.nr) : String(i + 1);
    },
    lessonLabel(l) { return PyApp.lessonNo(l) + '. ' + l.title; },
    lessonGroup(l) { const x = currentCourse.lessons.find((y) => y.nr === l.nr); return (x && x.group) || l.group; },
    nextLesson(l) { const list = courseLessons(); const i = list.indexOf(l); return i >= 0 ? list[i + 1] || null : null; },
    setCourse(id) {
      currentCourse = COURSES.find((c) => c.id === id) || COURSES[0];
      try { localStorage.setItem('pyklocki.course', currentCourse.id); } catch (e) { /* brak dostępu */ }
      $('courseSelect').value = currentCourse.id;
      fillLessonSelect();
      PyApp.setLesson(inCourse(currentLesson.nr) ? currentLesson.nr : courseLessons()[0].nr);
    },
    // opts.keepBlocks – nie podmieniaj klocków (np. przy przywracaniu pracy)
    setLesson(nr, opts) {
      currentLesson = (inCourse(nr) && byNr(nr)) || courseLessons()[0] || PyLessons[0];
      $('lessonSelect').value = currentLesson.nr;
      try { localStorage.setItem('pyklocki.lesson', currentLesson.nr); } catch (e) { /* brak dostępu */ }
      listeners.lesson.forEach((fn) => fn(currentLesson, opts || {}));
    },
    showView(name) {
      currentView = name;
      document.querySelectorAll('.view-tab').forEach((t) => t.classList.toggle('active', t.dataset.view === name));
      document.querySelectorAll('.view').forEach((v) => { const on = v.id === 'view-' + name; v.hidden = !on; v.classList.toggle('active', on); });
      listeners.view.forEach((fn) => fn(name));
    },
    // kod Pythona wygenerowany z przykładu (bez pokazywania klocków)
    exampleCode(lesson, i) {
      const tmp = new Blockly.Workspace();
      const blocks = JSON.parse(JSON.stringify(lesson.examples[i].blocks)).map((b, k) => Object.assign(b, { x: 0, y: k * 1000 }));
      Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, tmp);
      const code = PyBlocks.analyze(tmp).code; tmp.dispose(); return code;
    },
    // linijki przykładu z wyjaśnieniami (do instrukcji „Pisz krok po kroku”)
    exampleLines(lesson, i) {
      const tmp = new Blockly.Workspace();
      const blocks = JSON.parse(JSON.stringify(lesson.examples[i].blocks)).map((b, k) => Object.assign(b, { x: 0, y: k * 1000 }));
      Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, tmp);
      const lines = PyBlocks.analyze(tmp).lines.map((l) => ({ code: l.code, explain: l.explain || '', blank: !!l.blank }));
      tmp.dispose(); return lines;
    }
  };

  function fillLessonSelect() {
    const sel = $('lessonSelect'); const groups = {};
    sel.innerHTML = '';
    courseLessons().forEach((l) => {
      const g = PyApp.lessonGroup(l);
      if (!groups[g]) { groups[g] = document.createElement('optgroup'); groups[g].label = g; sel.appendChild(groups[g]); }
      const o = document.createElement('option'); o.value = l.nr; o.textContent = PyApp.lessonLabel(l); groups[g].appendChild(o);
    });
  }
  (function initSelects() {
    const cs = $('courseSelect');
    COURSES.forEach((c) => { const o = document.createElement('option'); o.value = c.id; o.textContent = c.short; o.title = c.name; cs.appendChild(o); });
    cs.value = currentCourse.id;
    cs.addEventListener('change', () => PyApp.setCourse(cs.value));
    fillLessonSelect();
    $('lessonSelect').addEventListener('change', () => PyApp.setLesson($('lessonSelect').value));
  })();

  // Ekran powitalny „Wybierz klasę” – przy pierwszym uruchomieniu (lub przyciskiem 🏫)
  function courseChooser() {
    const dlg = $('courseDialog');
    $('courseCards').innerHTML = COURSES.map((c) => '<button type="button" class="course-card' + (c.id === currentCourse.id ? ' cur' : '') + '" data-course="' + c.id + '">' +
      '<span class="cc-icon" aria-hidden="true">' + (c.icon || '📚') + '</span><b>' + esc(c.name) + '</b><span class="cc-desc">' + esc(c.desc || '') + '</span>' +
      '<span class="cc-count">' + courseLessons(c).length + ' tematów</span></button>').join('');
    $('courseCards').querySelectorAll('.course-card').forEach((b) => b.addEventListener('click', () => { dlg.close(); PyApp.setCourse(b.dataset.course); }));
    if (!dlg.open) dlg.showModal();
  }
  PyApp.chooseCourse = courseChooser;

  // „🧹 Wyczyść” – nowy uczeń przy komputerze: usuwa rozwiązania, szkice i postęp.
  // Zostają ustawienia komputera: wybrana klasa, temat, tryb nauczyciela, duży tekst.
  const KEEP = ['pyklocki.course', 'pyklocki.lesson', 'pyklocki.teacher', 'pyklocki.zoom'];
  $('btnClearAll').addEventListener('click', () => {
    if (!confirm('Nowy uczeń?\n\nZostaną usunięte z tego komputera: wszystkie rozwiązania, klocki, kod w edytorze i postęp w lekcjach oraz ćwiczeniach.\n\nWybrana klasa i temat zostaną.')) return;
    clearAll();
  });
  function clearAll() {
    try {
      Object.keys(localStorage).filter((k) => k.startsWith('pyklocki.') && !KEEP.includes(k)).forEach((k) => localStorage.removeItem(k));
      sessionStorage.clear();
    } catch (e) { /* brak dostępu */ }
    PyApp.clearing = true; // nic już nie zapisujemy przed przeładowaniem
    location.href = location.pathname + location.search; // świeży start (bez #widoku)
  }

  // Automatyczne czyszczenie po 1 h od uruchomienia (następna lekcja = następny uczeń).
  // Przy starcie: sesja starsza niż 1 h → czysto. W trakcie: pasek z odliczaniem 60 s i „Pracuję dalej”.
  // Komputer nauczyciela (?nauczyciel) nie jest czyszczony.
  const SESSION_MS = 60 * 60 * 1000;
  const STARTED = 'pyklocki.started';
  function autoClear() {
    if (PyApp.isTeacher) return;
    let started = 0;
    try { started = +localStorage.getItem(STARTED) || 0; } catch (e) { return; }
    const hasWork = () => Object.keys(localStorage).some((k) => k.startsWith('pyklocki.') && !KEEP.includes(k) && k !== STARTED);
    if (started && Date.now() - started > SESSION_MS && hasWork()) { clearAll(); return; }
    if (!started || Date.now() - started > SESSION_MS) { started = Date.now(); try { localStorage.setItem(STARTED, started); } catch (e) { /* brak */ } }
    let bar = null, tick = null;
    function warn() {
      if (bar) return;
      let left = 60;
      bar = document.createElement('div'); bar.className = 'session-bar'; bar.setAttribute('role', 'alert');
      bar.innerHTML = '<span>⏱ Minęła godzina pracy. Za <b>60</b> s rozwiązania zostaną wyczyszczone dla następnego ucznia.</span><button type="button" class="btn small accent">Pracuję dalej</button><button type="button" class="btn small ghost">Wyczyść teraz</button>';
      document.body.appendChild(bar);
      const [keep, now] = bar.querySelectorAll('button');
      keep.addEventListener('click', () => { clearInterval(tick); bar.remove(); bar = null; started = Date.now(); try { localStorage.setItem(STARTED, started); } catch (e) { /* brak */ } });
      now.addEventListener('click', clearAll);
      tick = setInterval(() => { left--; const b = bar && bar.querySelector('b'); if (b) b.textContent = left; if (left <= 0) { clearInterval(tick); clearAll(); } }, 1000);
    }
    setInterval(() => { if (!PyApp.clearing && Date.now() - started > SESSION_MS) warn(); }, 15000);
  }
  // zamknięcie okna (Esc) też zapamiętuje bieżącą klasę – okno nie wróci przy każdym uruchomieniu
  $('courseDialog').addEventListener('close', () => { try { if (!localStorage.getItem('pyklocki.course')) localStorage.setItem('pyklocki.course', currentCourse.id); } catch (e) { /* brak dostępu */ } });
  $('btnCourse').addEventListener('click', courseChooser);

  document.querySelectorAll('.view-tab').forEach((t) => t.addEventListener('click', () => PyApp.showView(t.dataset.view)));

  // Panel nauczyciela – pokazuje się po wejściu z adresem ...index.html?nauczyciel
  // (zapamiętywany na danym komputerze; ...index.html?uczen ukrywa go z powrotem)
  (function teacherGate() {
    const params = new URLSearchParams(location.search);
    let on = params.has('nauczyciel');
    try {
      if (params.has('nauczyciel')) localStorage.setItem('pyklocki.teacher', '1');
      if (params.has('uczen')) localStorage.removeItem('pyklocki.teacher');
      on = localStorage.getItem('pyklocki.teacher') === '1';
    } catch (e) { /* brak dostępu – tylko parametr w adresie */ }
    if (on) document.querySelectorAll('.teacher-only').forEach((el) => { el.hidden = false; });
    PyApp.isTeacher = on;
    document.body.classList.toggle('is-teacher', on);
  })();
  autoClear();

  // =========================================================
  //  TRYB KLOCKI
  // =========================================================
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
      { kind: 'category', name: 'Teksty', colour: C.val, contents: [
        L('Tekst'), K('py_text'),
        L('Długość tekstu, kod znaku (ord), znak o kodzie (chr)'), K('py_func', { VALUE: get('napis') }, { FUNC: 'len' }), K('py_func', { VALUE: txt('a') }, { FUNC: 'ord' }), K('py_func', { VALUE: num(97) }, { FUNC: 'chr' }),
        L('Znak o indeksie'), K('py_list_get', { INDEX: num(0) }, { LIST: 'napis' }),
        L('Dla każdego znaku w tekście'), K('py_for_each', { LIST: get('napis') }, { VAR: 'znak' }),
        L('Łączenie tekstów'), K('py_arith', { A: get('wynik'), B: get('znak') }, { OP: '+' }),
        L('Porównanie tekstów'), K('py_compare', { A: get('a'), B: get('b') }, { OP: '<' })
      ] },
      { kind: 'category', name: 'Żółw', colour: C.turtle, contents: [
        L('Ruch i obrót'), K('py_t_move', { VALUE: num(100) }), K('py_t_turn', { VALUE: num(90) }),
        L('Pisak, wypełnianie'), K('py_t_pen'), K('py_t_pen', {}, { PEN: 'pendown' }), K('py_t_pen', {}, { PEN: 'begin_fill' }), K('py_t_pen', {}, { PEN: 'end_fill' }),
        L('Kolory: "red", "blue", "green", "orange", "purple"…'), K('py_t_color', { VALUE: txt('red') }), K('py_t_color', { VALUE: txt('yellow') }, { WHAT: 'fillcolor' }),
        L('Okrąg, grubość, szybkość, kierunek'), K('py_t_set', { VALUE: num(50) }, { WHAT: 'circle' }), K('py_t_set', { VALUE: num(3) }, { WHAT: 'pensize' }), K('py_t_set', { VALUE: num(0) }, { WHAT: 'speed' }),
        L('Idź do punktu (x, y)'), K('py_t_goto', { X: num(0), Y: num(0) })
      ] },
      { kind: 'sep' },
      { kind: 'category', name: 'Własny kod', colour: C.adv, contents: [
        L('Instrukcja wpisana ręcznie'), K('py_raw'), L('Wyrażenie wpisane ręcznie'), K('py_raw_expr')
      ] }
    ]
  };

  PyApp.toolbox = toolbox;
  const ws = Blockly.inject('blocklyDiv', {
    toolbox,
    renderer: 'zelos',
    media: 'vendor/media/',
    sounds: false,
    trashcan: true,
    zoom: { controls: true, wheel: true, startScale: 0.8, maxScale: 2, minScale: 0.4, scaleSpeed: 1.15 },
    grid: { spacing: 24, length: 2, colour: '#e3e8ef', snap: true },
    move: { scrollbars: true, drag: true, wheel: false },
    theme: PyApp.blocklyTheme = Blockly.Theme.defineTheme('pyklocki', {
      base: Blockly.Themes.Classic,
      componentStyles: { workspaceBackgroundColour: '#f8fafc', toolboxBackgroundColour: '#ffffff', toolboxForegroundColour: '#1f2937', flyoutBackgroundColour: '#eef2f7', flyoutForegroundColour: '#334155', flyoutOpacity: 0.97, scrollbarColour: '#cbd5e1' },
      fontStyle: { family: 'ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif', size: 11 }
    })
  });

  // duży tekst (rzutnik)
  // Wielkość widoku (− 75% +): szeroki monitor domyślnie 75%, mniejsze ekrany łagodniej.
  // Plansza Blockly ma własną skalę – zoom CSS na niej psułby przeciąganie klocków.
  const ZOOMS = [0.5, 0.6, 0.67, 0.75, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
  const defaultZoom = () => { const w = window.innerWidth; return w >= 1700 ? 0.75 : w >= 1440 ? 0.8 : w >= 1200 ? 0.9 : 1; };
  let zoomSaved = null;
  try { zoomSaved = parseFloat(localStorage.getItem('pyklocki.zoom')) || null; } catch (e) { /* brak dostępu */ }
  let zoom = zoomSaved || defaultZoom();
  function applyZoom(z, remember) {
    zoom = z;
    document.documentElement.style.setProperty('--z', z);
    $('zoomVal').textContent = Math.round(z * 100) + '%';
    $('zoomOut').disabled = z <= ZOOMS[0]; $('zoomIn').disabled = z >= ZOOMS[ZOOMS.length - 1];
    ws.setScale(0.8 * z);
    if (remember !== undefined) { try { if (remember) localStorage.setItem('pyklocki.zoom', z); else localStorage.removeItem('pyklocki.zoom'); } catch (e) { /* brak dostępu */ } zoomSaved = remember ? z : null; }
    // lista kategorii zmienia szerokość – plansza musi się przeliczyć
    setTimeout(() => { try { const tb = ws.getToolbox(); if (tb) tb.position(); } catch (e) { /* starsza wersja */ } Blockly.svgResize(ws); ws.resize(); if (ws.getTopBlocks(false).length) ws.scrollCenter(); }, 60);
  }
  $('zoomIn').addEventListener('click', () => applyZoom(ZOOMS.find((v) => v > zoom + 0.001) || zoom, true));
  $('zoomOut').addEventListener('click', () => applyZoom([...ZOOMS].reverse().find((v) => v < zoom - 0.001) || zoom, true));
  $('zoomVal').addEventListener('click', () => applyZoom(defaultZoom(), false));
  window.addEventListener('resize', () => { if (!zoomSaved && defaultZoom() !== zoom) applyZoom(defaultZoom()); });
  applyZoom(zoom);

  let lastAnalysis = { code: '', lines: [] };
  let snapshot = '';
  const takeSnapshot = () => { snapshot = JSON.stringify(Blockly.serialization.workspaces.save(ws)); };
  const isDirty = () => JSON.stringify(Blockly.serialization.workspaces.save(ws)) !== snapshot;
  const consoleApi = PyConsole($('consoleOut'));

  // ---------- Panel lekcji ----------
  function showLesson(lesson, loadFirst) {
    $('lessonNr').textContent = PyApp.lessonNo(lesson);
    $('lessonGroup').textContent = PyApp.lessonGroup(lesson);
    $('lessonTitle').textContent = lesson.title;
    $('lessonGoal').textContent = lesson.goal;
    $('lessonTheory').innerHTML = lesson.theory.map((t) => '<li>' + t + '</li>').join('');
    activeExample = -1; fillExamples(lesson);
    $('taskBox').hidden = true;
    if (loadFirst) startBuild(0, true);
  }
  PyApp.on('lesson', (l, opts) => { showLesson(l, !opts.keepBlocks); showTab('lesson'); });

  // Lista przykładów: menu „📚 Przykłady” nad planszą.
  // „Zbuduj krok po kroku” – dla wszystkich; „gotowe klocki” – tylko nauczyciel (PIN).
  let activeExample = -1;
  function fillExamples(lesson) {
    const sel = $('wsExamples'); lesson = lesson || PyApp.lesson();
    const cur = lesson.examples[activeExample];
    sel.innerHTML = `<option value="">📚 ${cur ? 'Przykład ' + (activeExample + 1) + ': ' + esc(cur.title) : 'Przykłady (' + lesson.examples.length + ')'}</option>` +
      '<optgroup label="🧩 Zbuduj krok po kroku">' + lesson.examples.map((ex, i) => `<option value="b${i}">${i + 1}. ${esc(ex.title)}</option>`).join('') + '</optgroup>' +
      `<optgroup label="${PyApp.isTeacher ? '📂 Gotowe klocki' : '🔒 Gotowe klocki – nauczyciel (PIN)'}">` + lesson.examples.map((ex, i) => `<option value="r${i}">${i + 1}. ${esc(ex.title)}</option>`).join('') + '</optgroup>';
    sel.value = '';
  }
  function setActiveExample(i) { activeExample = i; PyApp.activeExample = i; fillExamples(); }
  $('wsExamples').addEventListener('change', (e) => {
    const v = e.target.value; e.target.value = ''; if (!v) return;
    const i = +v.slice(1);
    if (v[0] === 'b') { startBuild(i); showTab('guide'); } else withPin(() => { loadExample(i); showTab('code'); });
  });
  $('btnStartGuide').addEventListener('click', () => { if (!coach) startBuild(activeExample >= 0 ? activeExample : 0); showTab('guide'); });
  $('btnGoExercises').addEventListener('click', () => PyApp.showView('exercises'));

  function loadExample(i, silent) {
    const ex = PyApp.lesson().examples[i];
    if (!silent && isDirty() && ws.getAllBlocks(false).length && !confirm('Wczytać przykład „' + ex.title + '”? Obecne klocki zostaną zastąpione.\n(Jeśli chcesz je zachować, najpierw kliknij „Zapisz”.)')) return;
    endBuild();
    ws.clear();
    const blocks = JSON.parse(JSON.stringify(ex.blocks));
    blocks.forEach((b, k) => { b.x = 20; b.y = 20 + k * 40; });
    Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, ws);
    ws.cleanUp();
    ws.scrollCenter();
    takeSnapshot();
    setActiveExample(i);
    $('taskText').textContent = ex.task; $('taskBox').hidden = false;
    consoleApi.clear();
    $('blocksTrace').innerHTML = '';
    update();
  }

  // gotowe rozwiązania tylko po PIN-ie nauczyciela (PIN obsługuje js/path.js)
  function withPin(fn) { if (PyApp.askTeacherPin) PyApp.askTeacherPin(fn, 'Gotowe klocki pokazują całe rozwiązanie przykładu. Uczeń buduje program sam – z instrukcją krok po kroku.'); else fn(); }

  // ---------- Zbuduj krok po kroku (instrukcje: jaki klocek, skąd, gdzie) ----------
  // Uczeń zaczyna od pustej planszy. Plan powstaje z klocków przykładu: jedna linijka kodu = jeden krok.
  // Postęp sprawdzamy, porównując kod ucznia z kodem przykładu linijka po linijce.
  let coach = null; // { exIndex, steps, done, shown }
  const CAT = {};
  toolbox.contents.forEach((c) => (c.contents || []).forEach((it) => { if (it.type && !CAT[it.type]) CAT[it.type] = c.name; }));
  const isNote = (b) => b && b.type === 'py_comment';
  const codeLines = (a, w) => a.lines.filter((l) => !l.blank && l.blockId && !isNote(w.getBlockById(l.blockId))).map((l) => l.code.replace(/\s+$/, ''));

  function buildPlan(ex) {
    const tmp = new Blockly.Workspace();
    const blocks = JSON.parse(JSON.stringify(ex.blocks)).map((b, k) => Object.assign(b, { x: 0, y: k * 1000 }));
    Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks } }, tmp);
    const a = PyBlocks.analyze(tmp);
    const first = {}; a.lines.forEach((l) => { if (l.blockId && !(l.blockId in first)) first[l.blockId] = l.code.trim(); });
    const label = (b) => first[b.id] || b.toString();
    const steps = [];
    a.lines.forEach((ln) => {
      if (ln.blank || !ln.blockId) return;
      const b = tmp.getBlockById(ln.blockId);
      if (!b || isNote(b)) return;
      // gdzie położyć klocek
      const seq = (x, y) => !!x && x.getNextBlock() === y;
      let prev = b.getPreviousBlock(), where;
      if (!seq(prev, b)) prev = null;
      while (prev && isNote(prev)) prev = seq(prev.getPreviousBlock(), prev) ? prev.getPreviousBlock() : null;
      if (prev) {
        where = `Podłącz go <b>pod</b> klocek <code>${esc(label(prev))}</code>.`;
      } else if (b.getSurroundParent()) {
        const par = b.getSurroundParent();
        let top = b; while (seq(top.getPreviousBlock(), top)) top = top.getPreviousBlock();
        const inp = par.inputList.find((i) => i.connection && i.connection.targetBlock() === top);
        const part = inp && inp.name === 'ELSE' ? ' – w część <code>else:</code>' : inp && inp.name === 'DO2' ? ' – w część <code>elif</code>' : '';
        where = `Włóż go <b>do środka</b> klocka <code>${esc(label(par))}</code>${part}.`;
      } else {
        where = steps.length ? 'Połóż go <b>osobno</b> na planszy, pod wcześniejszymi klockami (nie podłączaj).' : 'Połóż go na pustej planszy.';
      }
      // klocki do wstawienia w okienka
      const parts = [];
      const walk = (x) => x.getChildren(true).forEach((c) => { if (c.outputConnection) { parts.push(`<code>${esc(c.toString())}</code> <small>(${esc(CAT[c.type] || 'Wartości')})</small>`); walk(c); } });
      walk(b);
      steps.push({ code: ln.code.replace(/\s+$/, ''), cat: CAT[b.type] || 'Własny kod', where, parts: parts.slice(0, 6), explain: ln.explain || '' });
    });
    tmp.dispose();
    return steps;
  }

  function startBuild(i, silent) {
    const ex = PyApp.lesson().examples[i];
    if (!silent && isDirty() && ws.getAllBlocks(false).length && !confirm('Zbudować przykład „' + ex.title + '” od zera? Obecne klocki znikną.\n(Jeśli chcesz je zachować, najpierw kliknij „Zapisz”.)')) return;
    let steps = [];
    try { steps = buildPlan(ex); } catch (e) { console.error(e); }
    if (!steps.length) { loadExample(i, true); return; }
    ws.clear(); takeSnapshot();
    coach = { exIndex: i, steps, done: 0, finished: false };
    setActiveExample(i);
    $('taskText').textContent = ex.task; $('taskBox').hidden = true;
    consoleApi.clear(); $('blocksTrace').innerHTML = '';
    $('coach').hidden = false; $('coachEmpty').hidden = true;
    $('coachTitle').textContent = ex.title;
    coachRender(0, null);
    update();
  }
  function endBuild() { coach = null; $('coach').hidden = true; $('coachEmpty').hidden = false; }

  function coachCheck(a) {
    const target = coach.steps.map((s) => s.code);
    const mine = codeLines(a, ws);
    let k = 0; while (k < target.length && k < mine.length && mine[k] === target[k]) k++;
    let fb = null;
    if (k < mine.length) {
      const have = mine[k], want = target[k];
      if (want === undefined) fb = { kind: 'warn', html: `Ten klocek jest niepotrzebny: <code>${esc(have.trim())}</code> – przeciągnij go do kosza.` };
      else if (have.trim() === want.trim()) fb = { kind: 'warn', html: 'Klocek jest dobry, ale w złym miejscu. ' + coach.steps[k].where };
      else if (mine.slice(k + 1).some((x) => x.trim() === want.trim())) fb = { kind: 'warn', html: `Klocki są dobre, ale w złej kolejności. Python czyta planszę <b>od góry do dołu</b> – przesuń grupę z klockiem <code>${esc(want.trim())}</code> <b>wyżej</b> niż <code>${esc(have.trim())}</code>.` };
      else fb = { kind: 'warn', html: `Prawie! Masz: <code>${esc(have.trim())}</code><br>Ma być: <code>${esc(want.trim())}</code>` };
    }
    const prev = coach.done; coach.done = k;
    coachRender(k, fb, k > prev);
  }

  function coachRender(k, fb, advanced) {
    const n = coach.steps.length, finished = k >= n && !fb;
    $('coachBar').style.width = Math.round((Math.min(k, n) / n) * 100) + '%';
    $('coachStep').textContent = finished ? 'Gotowe ✓' : 'Krok ' + (Math.min(k, n - 1) + 1) + ' z ' + n;
    $('coach').classList.toggle('done', finished);
    if (finished) {
      const next = PyApp.lesson().examples[coach.exIndex + 1];
      $('coachBody').innerHTML = '<p class="coach-text"><b>🎉 Program zbudowany!</b> Kliknij <b>▶ Uruchom</b> nad terminalem i sprawdź, co robi.</p>' +
        `<div class="coach-task"><b>Spróbuj samodzielnie:</b> ${esc(PyApp.lesson().examples[coach.exIndex].task || '')}</div>` +
        '<div class="coach-actions"><button type="button" class="btn small" id="coachWrite">✍️ Napisz to samo w Pythonie</button>' +
        (next ? `<button type="button" class="btn small accent" id="coachNext">Zbuduj następny: ${esc(next.title)}</button>` : '') + '</div>';
      $('taskBox').hidden = false;
      const exi = coach.exIndex;
      $('coachWrite').addEventListener('click', () => PyApp.startWrite && PyApp.startWrite(exi));
      if (next) $('coachNext').addEventListener('click', () => startBuild(exi + 1, true));
      if (!coach.finished) { coach.finished = true; PyApp.celebrate && PyApp.celebrate(); }
      return;
    }
    const s = coach.steps[Math.min(k, n - 1)];
    $('coachBody').innerHTML =
      (advanced && !fb ? '<p class="coach-ok">✓ Dobrze! Następny klocek:</p>' : '') +
      `<p class="coach-text">Weź klocek z kategorii <button type="button" class="coach-cat" id="coachCat" title="Otwórz tę kategorię">${esc(s.cat)}</button>. ${s.where}</p>` +
      (s.parts.length ? `<p class="coach-parts">W jego okienka wstaw: ${s.parts.join(', ')}</p>` : '') +
      `<p class="coach-sub">Ustaw pola tak, żeby kod wyglądał tak:</p><pre class="coach-code">${PyUtil.highlight(s.code.trim())}</pre>` +
      (s.explain ? `<p class="coach-why">${esc(s.explain)}</p>` : '') +
      (fb ? `<p class="coach-fb ${fb.kind}">${fb.html}</p>` : '');
    $('coachCat').addEventListener('click', () => openCategory(s.cat));
  }

  function openCategory(name) {
    try {
      const tb = ws.getToolbox();
      const item = tb.getToolboxItems().find((it) => it.getName && it.getName() === name);
      if (item) tb.setSelectedItem(item);
    } catch (e) { /* starsza wersja Blockly */ }
  }

  $('coachClose').addEventListener('click', endBuild);
  $('coachReady').addEventListener('click', () => { if (coach) { const i = coach.exIndex; withPin(() => loadExample(i, true)); } });
  if (!PyApp.isTeacher) $('coachReady').textContent = '🔒 Pokaż gotowe klocki (nauczyciel)';
  PyApp.startBuild = startBuild;
  PyApp.loadExample = (i) => loadExample(i, true); // gotowe klocki bez pytań (testy, tryb nauczyciela)

  // ---------- Kod + wyjaśnienia ----------
  function renderCode(a) {
    const box = $('codeLines');
    if (!a.lines.length) { box.innerHTML = '<p class="empty">Przeciągnij klocki z lewej strony – tutaj pojawi się kod w Pythonie i wyjaśnienie każdej linijki.</p>'; return; }
    box.innerHTML = a.lines.map((ln, idx) => {
      const nr = idx + 1;
      if (ln.blank) return `<div class="row blank"><span class="ln">${nr}</span><code></code></div>`;
      const ind = ln.code.match(/^\s*/)[0].length;
      const tips = ln.tips && ln.tips.length ? `<div class="tips">${ln.tips.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : '';
      const ex = ln.explain || tips ? `<div class="explain" style="margin-left:${ind}ch">${esc(ln.explain || '')}${tips}</div>` : '';
      return `<div class="row" data-id="${ln.blockId || ''}" data-line="${nr}"><span class="ln">${nr}</span><div class="cell"><code>${PyUtil.highlight(ln.code)}</code>${ex}</div></div>`;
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
  const flowSeq = (nodes) => nodes.map((nd) => `<div class="fc-step">${flowNode(nd)}</div>`).join('');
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
        if (coach) coachCheck(lastAnalysis);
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

  // klocek ↔ linijka
  function stmtAncestor(b) { while (b && b.outputConnection && b.getParent()) b = b.getParent(); return b; }
  function markSelected() {
    const sel = Blockly.getSelected && Blockly.getSelected();
    const b = sel && sel.type ? stmtAncestor(sel) : null;
    document.querySelectorAll('#view-blocks [data-id]').forEach((el) => el.classList.toggle('selected', !!b && el.dataset.id === b.id));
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

  // ---------- Zakładki panelu ----------
  function showTab(name) {
    if (!document.querySelector(`#view-blocks .tab[data-tab="${name}"]`)) name = 'lesson';
    document.querySelectorAll('#view-blocks .tab').forEach((t) => { const on = t.dataset.tab === name; t.classList.toggle('active', on); t.setAttribute('aria-selected', on); });
    document.querySelectorAll('#view-blocks .panel').forEach((p) => p.classList.toggle('active', p.id === 'panel-' + name));
    $('codeTools').hidden = name !== 'code';
    if (name === 'flow') renderFlow();
  }
  document.querySelectorAll('#view-blocks .tab').forEach((tab) => tab.addEventListener('click', () => showTab(tab.dataset.tab)));
  $('toggleExplain').addEventListener('change', (e) => document.body.classList.toggle('no-explain', !e.target.checked));
  $('toggleTips').addEventListener('change', (e) => document.body.classList.toggle('no-tips', !e.target.checked));
  function flash(btn, text) { const old = btn.textContent; btn.textContent = text; setTimeout(() => { btn.textContent = old; }, 1400); }
  PyApp.flash = flash;
  $('btnCopy').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(lastAnalysis.code); flash($('btnCopy'), 'Skopiowano ✓'); } catch (e) { flash($('btnCopy'), 'Nie udało się'); }
  });

  // ---------- Uruchamianie i śledzenie ----------
  function markErrorLine(nr) {
    const r = document.querySelector(`#codeLines .row[data-line="${nr}"]`);
    if (r) { r.classList.add('error'); r.scrollIntoView({ block: 'center' }); setTimeout(() => r.classList.remove('error'), 4000); }
  }
  async function runBlocks(trace) {
    if (consoleApi.running) return;
    lastAnalysis = PyBlocks.analyze(ws);
    $('btnRun').disabled = $('btnTrace').disabled = true; $('btnStop').disabled = false;
    const r = await consoleApi.runCode(lastAnalysis.code, trace ? { trace: true } : null);
    $('btnRun').disabled = $('btnTrace').disabled = false; $('btnStop').disabled = true;
    if (!r) return;
    if (!r.ok && r.errorLine) markErrorLine(r.errorLine);
    if (trace) {
      showTab('trace');
      PyTrace.render($('blocksTrace'), r.steps, lastAnalysis.code.split('\n'), (line) => {
        const row = lastAnalysis.lines[line - 1];
        document.querySelectorAll('#codeLines .row').forEach((el) => el.classList.toggle('selected', +el.dataset.line === line));
        if (row && row.blockId) { const b = ws.getBlockById(row.blockId); if (b) { b.select(); ws.centerOnBlock(b.id); } }
      }, r.ok ? null : r.error);
    }
  }
  $('btnRun').addEventListener('click', () => runBlocks(false));
  $('btnTrace').addEventListener('click', () => runBlocks(true));
  $('btnStop').addEventListener('click', () => consoleApi.stop());
  $('btnClear').addEventListener('click', () => consoleApi.clear());
  document.addEventListener('keydown', (e) => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && PyApp.view() === 'blocks') runBlocks(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && PyApp.view() === 'blocks' && consoleApi.running) consoleApi.stop(); });

  // ---------- Zapis / wczytywanie ----------
  function save() {
    if (PyApp.clearing) return;
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ lesson: PyApp.lesson().nr, ws: Blockly.serialization.workspaces.save(ws) })); } catch (e) { /* brak miejsca */ }
  }
  function download(name, content, type) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([content], { type })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  PyApp.download = download;
  $('btnSave').addEventListener('click', () => download('projekt-pyblocks.json', JSON.stringify({ app: 'PY Blocks', lesson: PyApp.lesson().nr, ws: Blockly.serialization.workspaces.save(ws) }, null, 1), 'application/json'));
  $('btnDownloadPy').addEventListener('click', () => download('program.py', PyBlocks.analyze(ws).code, 'text/x-python'));
  $('btnToEditor').addEventListener('click', () => { if (PyApp.openInEditor) PyApp.openInEditor(PyBlocks.analyze(ws).code); });
  $('btnOpen').addEventListener('click', () => $('fileInput').click());
  $('fileInput').addEventListener('change', async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const data = JSON.parse(await f.text());
      endBuild(); Blockly.serialization.workspaces.load(data.ws || data, ws); takeSnapshot(); update();
    } catch (err) { alert('Nie udało się wczytać pliku. Czy to na pewno projekt PY Blocks (.json)?'); }
    e.target.value = '';
  });
  $('btnNew').addEventListener('click', () => {
    if (ws.getAllBlocks(false).length && !confirm('Wyczyścić obszar roboczy? Niezapisane klocki znikną.')) return;
    endBuild(); ws.clear(); $('taskBox').hidden = true; setActiveExample(-1); takeSnapshot(); update();
  });

  // obszar klocków powstaje w ukrytym widoku – przy pierwszym pokazaniu przeliczamy rozmiar i centrujemy
  let blocksShown = false;
  PyApp.on('view', (name) => {
    if (name !== 'blocks') return;
    setTimeout(() => { Blockly.svgResize(ws); if (!blocksShown) { blocksShown = true; ws.scrollCenter(); } }, 0);
  });
  window.addEventListener('resize', () => Blockly.svgResize(ws));

  // ---------- Start (po załadowaniu wszystkich modułów) ----------
  window.addEventListener('DOMContentLoaded', () => {
    let saved = null, savedLesson = null;
    try { saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); savedLesson = localStorage.getItem('pyklocki.lesson'); } catch (e) { /* brak dostępu */ }
    let restored = false;
    if (saved && saved.ws && saved.ws.blocks) {
      try { Blockly.serialization.workspaces.load(saved.ws, ws); restored = ws.getAllBlocks(false).length > 0; } catch (e) { ws.clear(); }
    }
    PyApp.setLesson(savedLesson || (saved && saved.lesson) || courseLessons()[0].nr, { keepBlocks: restored });
    let chosen = null;
    try { chosen = localStorage.getItem('pyklocki.course'); } catch (e) { /* brak dostępu */ }
    if (!chosen && COURSES.length > 1) courseChooser();
    if (restored) update(); // snapshot pusty → przywrócona praca traktowana jako zmieniona
    const hashView = location.hash.replace('#', '');
    if (['blocks', 'editor', 'exercises', 'cheat'].includes(hashView) || (hashView === 'teacher' && PyApp.isTeacher)) PyApp.showView(hashView);
  });
})();
