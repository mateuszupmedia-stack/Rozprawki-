/* =========================================================
   PY Blocks – tryb ĆWICZENIA: quiz, co wypisze program,
   uzupełnij luki, popraw błąd, ułóż w kolejności, napisz program.
   Sprawdzanie automatyczne, postęp zapisany w przeglądarce.
   ========================================================= */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = PyUtil.esc;
  const KEY = 'pyklocki.progress';
  const SOLUTION_AFTER = 3; // po ilu nieudanych próbach uczeń może zobaczyć rozwiązanie

  const TYPES = {
    quiz: { icon: '❓', name: 'Quiz' },
    predict: { icon: '🔮', name: 'Co wypisze program?' },
    fill: { icon: '✏️', name: 'Uzupełnij luki' },
    fix: { icon: '🐞', name: 'Popraw błąd' },
    parsons: { icon: '🧱', name: 'Ułóż w kolejności' },
    write: { icon: '💻', name: 'Napisz program' }
  };
  PyExercises.forEach((ex) => { ex.id = ex.id || ex.lesson + '-' + PyExercises.filter((e) => e.lesson === ex.lesson).indexOf(ex); });
  window.PyExerciseTypes = TYPES;

  let progress = {};
  try { progress = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { progress = {}; }
  const saveProgress = () => { try { localStorage.setItem(KEY, JSON.stringify(progress)); } catch (e) { /* brak miejsca */ } };
  const st = (ex) => (progress[ex.id] = progress[ex.id] || { done: false, tries: 0 });

  let current = null;
  const forLesson = (nr) => PyExercises.filter((e) => e.lesson === nr);

  // ---------- lista ćwiczeń ----------
  function renderList() {
    const lesson = PyApp.lesson(); const list = forLesson(lesson.nr);
    $('exLessonTitle').textContent = PyApp.lessonLabel(lesson);
    const done = list.filter((e) => progress[e.id] && progress[e.id].done).length;
    $('exProgressBar').style.width = (list.length ? done / list.length * 100 : 0) + '%';
    $('exProgressText').textContent = `Wykonane: ${done} z ${list.length}`;
    $('exList').innerHTML = list.map((ex) => {
      const s = progress[ex.id] || {};
      return `<li><button type="button" class="ex-item ${s.done ? 'done' : ''} ${current === ex ? 'active' : ''}" data-id="${ex.id}">
        <span class="ex-ico" aria-hidden="true">${TYPES[ex.type].icon}</span>
        <span><span class="ex-item-title">${esc(ex.title)}</span><span class="ex-item-type">${TYPES[ex.type].name}</span></span>
        <span class="ex-check" aria-label="${s.done ? 'wykonane' : 'do zrobienia'}">${s.done ? '✓' : ''}</span></button></li>`;
    }).join('');
    const inCourse = PyExercises.filter((e) => PyApp.inCourse(e.lesson));
    const all = inCourse.length, allDone = inCourse.filter((e) => progress[e.id] && progress[e.id].done).length;
    $('exTotal').innerHTML = `${PyUtil.esc(PyApp.course().short)} – wszystkie tematy: <b>${allDone}</b> / ${all} ćwiczeń<br><button type="button" class="linklike" id="exReset">wyczyść mój postęp</button>`;
    $('exReset').addEventListener('click', () => { if (confirm('Usunąć zapisany postęp we wszystkich ćwiczeniach?')) { progress = {}; saveProgress(); renderList(); if (current) open(current); } });
  }
  $('exList').addEventListener('click', (e) => { const b = e.target.closest('.ex-item'); if (b) open(PyExercises.find((x) => x.id === b.dataset.id)); });

  function markDone(ex) {
    const s = st(ex); if (!s.done) { s.done = true; saveProgress(); }
    renderList();
    const box = $('exMain').querySelector('.ex-feedback-next'); if (box) box.hidden = false;
  }
  function fail(ex) { const s = st(ex); s.tries++; saveProgress(); updateSolutionBtn(ex); }
  function canSeeSolution(ex) { return PyApp.isTeacher || st(ex).tries >= SOLUTION_AFTER || st(ex).done; }
  function updateSolutionBtn(ex) {
    const b = $('exMain').querySelector('.btn-solution'); if (!b) return;
    const left = SOLUTION_AFTER - st(ex).tries;
    b.disabled = !canSeeSolution(ex);
    b.title = b.disabled ? `Rozwiązanie odblokuje się po ${left} ${left === 1 ? 'nieudanej próbie' : 'nieudanych próbach'}` : '';
  }
  function feedback(html, ok) {
    const f = $('exMain').querySelector('.ex-feedback');
    f.className = 'ex-feedback ' + (ok ? 'ok' : 'bad'); f.innerHTML = html; f.hidden = false;
  }
  const nextEx = (ex) => { const list = forLesson(ex.lesson); return list[list.indexOf(ex) + 1]; };

  // wynik wzorcowy dla testów
  async function expectedOutputs(code, ex) {
    const tests = ex.tests || [[]]; const out = [];
    for (const t of tests) out.push(await PyRunner.runWithInputs(code + (ex.harness || ''), t));
    return out;
  }
  const inputsText = (t) => t && t.length ? t.join(', ') : '—';

  // ---------- otwieranie ćwiczenia ----------
  function open(ex) {
    current = ex; renderList();
    const main = $('exMain'); const T = TYPES[ex.type];
    const nx = nextEx(ex);
    main.innerHTML = `
      <div class="ex-head"><span class="ex-badge">${T.icon} ${T.name}</span><h2>${esc(ex.title)}</h2></div>
      <p class="ex-prompt">${esc(ex.prompt || ex.question || '').replace(/\n/g, '<br>')}</p>
      <div class="ex-body"></div>
      <div class="ex-feedback" hidden></div>
      <div class="ex-feedback-next" ${st(ex).done ? '' : 'hidden'}>${nx ? '<button type="button" class="btn accent" id="exNext">Następne ćwiczenie →</button>' : '<p>🎉 To było ostatnie ćwiczenie w tym temacie.</p>'}</div>`;
    if (nx) main.querySelector('#exNext').addEventListener('click', () => open(nx));
    const body = main.querySelector('.ex-body');
    ({ quiz, predict, fill, fix: codeTask, write: codeTask, parsons })[ex.type](ex, body);
    updateSolutionBtn(ex);
    main.scrollTop = 0;
  }

  // ---------- QUIZ ----------
  function quiz(ex, body) {
    $('exMain').querySelector('.ex-prompt').innerHTML = esc(ex.question).replace(/\n/g, '<br>').replace(/<br>(.+)/, '<br><code class="q-code">$1</code>');
    body.innerHTML = `<div class="quiz">${ex.options.map((o, i) => `<button type="button" class="quiz-opt" data-i="${i}"><b>${'ABCD'[i]}</b> <code>${esc(o)}</code></button>`).join('')}</div>`;
    body.addEventListener('click', (e) => {
      const b = e.target.closest('.quiz-opt'); if (!b || b.disabled) return;
      const i = +b.dataset.i;
      if (i === ex.correct) {
        b.classList.add('ok'); body.querySelectorAll('.quiz-opt').forEach((x) => { x.disabled = true; });
        feedback('✅ Dobrze! ' + esc(ex.explain || ''), true); markDone(ex);
      } else {
        b.classList.add('bad'); b.disabled = true; fail(ex);
        feedback('❌ Nie tym razem – spróbuj jeszcze raz.' + (st(ex).tries >= 2 ? ' <br>💡 ' + esc(ex.explain || '') : ''), false);
      }
    });
  }

  // ---------- CO WYPISZE PROGRAM ----------
  function predict(ex, body) {
    body.innerHTML = `<pre class="code-view">${PyUtil.highlightBlock(ex.code)}</pre>
      ${ex.tests && ex.tests[0] && ex.tests[0].length ? `<p class="hint-inline">Dane wejściowe: ${esc(inputsText(ex.tests[0]))}</p>` : ''}
      <label class="lbl" for="predAns">Twoja odpowiedź – dokładnie to, co pojawi się na ekranie (każda linia osobno):</label>
      <textarea id="predAns" class="answer" rows="5" spellcheck="false"></textarea>
      <div class="ex-actions"><button type="button" class="btn run" id="predCheck">Sprawdź</button>
      <button type="button" class="btn ghost" id="predTrace">🔍 Pokaż krok po kroku</button></div>
      <div id="predExtra"></div>`;
    $('predCheck').addEventListener('click', async () => {
      const r = await PyRunner.runWithInputs(ex.code, (ex.tests && ex.tests[0]) || []);
      const ok = PyUtil.sameOutput($('predAns').value, r.out, 'loose');
      if (ok) { feedback('✅ Dokładnie tak! ' + esc(ex.explain || ''), true); markDone(ex); }
      else { fail(ex); feedback(`❌ Program wypisze coś innego.${st(ex).tries >= 2 ? `<pre class="out-view">${esc(r.out)}</pre>💡 ${esc(ex.explain || '')}` : ' Prześledź program linia po linii (przycisk „Pokaż krok po kroku”) i spróbuj ponownie.'}`, false); }
    });
    $('predTrace').addEventListener('click', async () => {
      const r = await PyRunner.run({ code: ex.code, trace: true, input: () => '', limitMs: 4000 });
      PyTrace.render($('predExtra'), r.steps, ex.code.split('\n'), null, r.ok ? null : r.error);
      if (!st(ex).done) { st(ex).tries = Math.max(st(ex).tries, 2); saveProgress(); }
    });
  }

  // ---------- UZUPEŁNIJ LUKI ----------
  function fill(ex, body) {
    const parts = ex.code.split(/\[\[([^[\]]+?)\]\]/);
    const answers = [];
    let html = '';
    parts.forEach((p, i) => {
      if (i % 2 === 0) html += PyUtil.highlightBlock(p);
      else {
        const opts = p.split('|'); answers.push(opts);
        const w = Math.max(...opts.map((o) => o.length)) + 2;
        html += `<input class="gap" data-g="${answers.length - 1}" style="width:${w + 1}ch" aria-label="Luka ${answers.length}" spellcheck="false" autocomplete="off">`;
      }
    });
    body.innerHTML = `<pre class="code-view fill-view">${html}</pre>
      <div class="ex-actions"><button type="button" class="btn run" id="fillCheck">Sprawdź</button>
      <button type="button" class="btn ghost btn-solution" id="fillSol">Pokaż rozwiązanie</button></div><div id="fillOut"></div>`;
    const norm = (s) => s.replace(/\s+/g, '');
    const fullCode = () => parts.map((p, i) => i % 2 ? body.querySelector(`[data-g="${(i - 1) / 2}"]`).value : p).join('');
    body.querySelectorAll('.gap').forEach((g) => g.addEventListener('keydown', (e) => { if (e.key === 'Enter') $('fillCheck').click(); }));
    $('fillCheck').addEventListener('click', async () => {
      let good = 0;
      body.querySelectorAll('.gap').forEach((g) => {
        const ok = answers[+g.dataset.g].some((a) => norm(a) === norm(g.value));
        g.classList.toggle('ok', ok); g.classList.toggle('bad', !ok); if (ok) good++;
      });
      if (good === answers.length) {
        const r = await PyRunner.runWithInputs(fullCode(), (ex.tests && ex.tests[0]) || []);
        $('fillOut').innerHTML = `<p class="lbl">Wynik programu${ex.tests && ex.tests[0] && ex.tests[0].length ? ' (dane: ' + esc(inputsText(ex.tests[0])) + ')' : ''}:</p><pre class="out-view">${esc(r.out || r.error || '')}</pre>`;
        feedback('✅ Wszystkie luki poprawnie! ' + esc(ex.explain || ''), true); markDone(ex);
      } else { fail(ex); feedback(`❌ Poprawnie: ${good} z ${answers.length}. Czerwone pola wymagają poprawy.`, false); }
    });
    $('fillSol').addEventListener('click', () => body.querySelectorAll('.gap').forEach((g) => { g.value = answers[+g.dataset.g][0]; g.classList.remove('bad'); }));
  }

  // ---------- POPRAW BŁĄD / NAPISZ PROGRAM ----------
  function codeTask(ex, body) {
    const isFix = ex.type === 'fix';
    body.innerHTML = `
      <div class="ex-code"><div class="ex-editor" id="exEd"></div>
        <div class="ex-actions">
          <button type="button" class="btn run" id="ctCheck">✔ Sprawdź</button>
          <button type="button" class="btn ghost" id="ctRun">▶ Uruchom</button>
          <button type="button" class="btn ghost" id="ctStop" disabled>■ Stop</button>
          <button type="button" class="btn ghost" id="ctReset">↺ Od nowa</button>
          ${ex.hint ? '<button type="button" class="btn ghost" id="ctHint">💡 Podpowiedź</button>' : ''}
          <button type="button" class="btn ghost btn-solution" id="ctSol">Pokaż rozwiązanie</button>
        </div>
        <p class="ex-hint" id="ctHintText" hidden>💡 ${esc(ex.hint || '')}</p>
      </div>
      <div class="ex-results" id="ctResults"></div>
      <pre class="console-out small-console" id="ctConsole" hidden></pre>
      ${ex.harness ? `<p class="hint-inline">Sprawdzarka dopisze na końcu: <code>${esc(ex.harness.trim()).replace(/\n/g, '; ')}</code></p>` : ''}`;
    const draftKey = 'pyklocki.draft.' + ex.id;
    let draft = null; try { draft = localStorage.getItem(draftKey); } catch (e) { /* brak dostępu */ }
    const start = isFix ? ex.code : (ex.starter || '');
    const ed = PyEditor($('exEd'), { value: draft || start, onChange: (v) => { try { localStorage.setItem(draftKey, v); } catch (e) { /* brak miejsca */ } } });
    const cons = PyConsole($('ctConsole'));
    $('ctRun').addEventListener('click', async () => {
      if (cons.running) return;
      $('ctConsole').hidden = false; ed.clearMarks();
      $('ctRun').disabled = true; $('ctStop').disabled = false;
      const r = await cons.runCode(ed.getValue() + (ex.harness || ''));
      $('ctRun').disabled = false; $('ctStop').disabled = true;
      if (r && !r.ok && r.errorLine) ed.mark(r.errorLine, 'err');
    });
    $('ctStop').addEventListener('click', () => cons.stop());
    $('ctReset').addEventListener('click', () => { if (confirm('Przywrócić kod startowy?')) { ed.setValue(start); try { localStorage.removeItem(draftKey); } catch (e) { /* brak */ } } });
    if (ex.hint) $('ctHint').addEventListener('click', () => { $('ctHintText').hidden = false; });
    $('ctSol').addEventListener('click', () => {
      $('ctResults').innerHTML = `<p class="lbl">Przykładowe rozwiązanie:</p><pre class="code-view">${PyUtil.highlightBlock(ex.solution)}</pre>
        <button type="button" class="btn small ghost" id="ctUseSol">Wstaw do edytora</button>`;
      $('ctUseSol').addEventListener('click', () => ed.setValue(ex.solution));
    });
    $('ctCheck').addEventListener('click', async () => {
      $('ctCheck').disabled = true; $('ctResults').innerHTML = '<p class="hint-inline">Sprawdzam…</p>'; ed.clearMarks();
      const code = ed.getValue();
      const expected = await expectedOutputs(ex.solution, ex);
      const tests = ex.tests || [[]]; const rows = []; let passed = 0;
      for (let i = 0; i < tests.length; i++) {
        const got = await PyRunner.runWithInputs(code + (ex.harness || ''), tests[i]);
        const ok = !got.error && PyUtil.sameOutput(got.out, expected[i].out, ex.check || 'exact');
        if (ok) passed++;
        if (got.error && got.errorLine) ed.mark(got.errorLine, 'err');
        rows.push(`<tr class="${ok ? 'ok' : 'bad'}"><td>${ok ? '✓' : '✗'} Test ${i + 1}</td><td>${esc(inputsText(tests[i]))}</td>
          <td><pre>${esc(PyUtil.normOut(expected[i].out))}</pre></td>
          <td><pre>${got.error ? '<span class="err">' + esc(PyUtil.plError(got.error)) + '</span>' : esc(PyUtil.normOut(got.out))}</pre></td></tr>`);
      }
      $('ctResults').innerHTML = `<table class="tests"><thead><tr><th>Test</th><th>Dane wejściowe</th><th>Oczekiwany wynik</th><th>Twój wynik</th></tr></thead><tbody>${rows.join('')}</tbody></table>
        ${ex.check === 'numbers' ? '<p class="hint-inline">W tym zadaniu liczą się liczby – opisy tekstowe mogą być inne.</p>' : ex.check === 'loose' ? '<p class="hint-inline">Wielkość liter i nadmiarowe spacje nie mają znaczenia.</p>' : ''}`;
      $('ctCheck').disabled = false;
      if (passed === tests.length) { feedback('✅ Wszystkie testy zaliczone! ' + esc(ex.explain || ''), true); markDone(ex); }
      else {
        fail(ex);
        const err = rows.join('').includes('class="err"');
        feedback(`❌ Zaliczone testy: ${passed} z ${tests.length}.` + (err ? ' Program zgłasza błąd – zobacz komunikat w tabeli. 💡 ' + esc(PyUtil.hintFor(rows.join(''))) : ' Porównaj swój wynik z oczekiwanym.'), false);
      }
    });
  }

  // ---------- UŁÓŻ W KOLEJNOŚCI ----------
  function parsons(ex, body) {
    const correct = ex.code.split('\n').filter((l) => l.trim() !== '');
    let order = correct.map((_, i) => i);
    do { for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; } }
    while (order.every((v, i) => v === i) && order.length > 1);
    body.innerHTML = `<p class="hint-inline">Przeciągnij linie myszą albo użyj strzałek ▲▼. Wcięcia są już ustawione.</p>
      <ol class="parsons" id="parsList"></ol>
      <div class="ex-actions"><button type="button" class="btn run" id="parsCheck">Sprawdź</button>
      <button type="button" class="btn ghost btn-solution" id="parsSol">Pokaż rozwiązanie</button></div><div id="parsOut"></div>`;
    const list = $('parsList'); let dragIdx = null;
    function draw() {
      list.innerHTML = order.map((k, pos) => `<li draggable="true" data-pos="${pos}"><span class="grip" aria-hidden="true">⋮⋮</span><code>${PyUtil.highlight(correct[k])}</code>
        <span class="mv"><button type="button" data-mv="-1" aria-label="w górę">▲</button><button type="button" data-mv="1" aria-label="w dół">▼</button></span></li>`).join('');
    }
    draw();
    list.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mv]'); if (!b) return;
      const pos = +b.closest('li').dataset.pos, to = pos + +b.dataset.mv;
      if (to < 0 || to >= order.length) return;
      [order[pos], order[to]] = [order[to], order[pos]]; draw();
      list.querySelector(`li[data-pos="${to}"] [data-mv="${b.dataset.mv}"]`).focus();
    });
    list.addEventListener('dragstart', (e) => { const li = e.target.closest('li'); dragIdx = +li.dataset.pos; li.classList.add('dragging'); e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', ''); });
    list.addEventListener('dragover', (e) => { e.preventDefault(); const li = e.target.closest('li'); list.querySelectorAll('li').forEach((x) => x.classList.toggle('over', x === li)); });
    list.addEventListener('drop', (e) => {
      e.preventDefault(); const li = e.target.closest('li'); if (!li || dragIdx === null) return;
      const to = +li.dataset.pos; const [m] = order.splice(dragIdx, 1); order.splice(to, 0, m); dragIdx = null; draw();
    });
    list.addEventListener('dragend', () => { dragIdx = null; list.querySelectorAll('li').forEach((x) => x.classList.remove('over', 'dragging')); });
    $('parsCheck').addEventListener('click', async () => {
      const exact = order.every((v, i) => v === i);
      let ok = exact;
      const code = order.map((k) => correct[k]).join('\n');
      if (!exact) { // inna kolejność może dawać ten sam, poprawny wynik
        const exp = await expectedOutputs(ex.code, ex); ok = true;
        const tests = ex.tests || [[]];
        for (let i = 0; i < tests.length; i++) {
          const got = await PyRunner.runWithInputs(code, tests[i]);
          if (got.error || exp[i].error || !PyUtil.sameOutput(got.out, exp[i].out)) { ok = false; break; }
        }
        if (ok && !(exp[0].out || '').trim()) ok = false;
      }
      list.querySelectorAll('li').forEach((li, pos) => li.classList.toggle('ok', order[pos] === pos));
      if (ok) {
        const r = await PyRunner.runWithInputs(code, (ex.tests && ex.tests[0]) || []);
        $('parsOut').innerHTML = `<p class="lbl">Wynik programu:</p><pre class="out-view">${esc(r.out)}</pre>`;
        feedback('✅ Program ułożony poprawnie! ' + esc(ex.explain || ''), true); markDone(ex);
      } else { fail(ex); feedback('❌ Jeszcze nie. Zielone linie są już na swoim miejscu. Zastanów się, co musi się wydarzyć najpierw.', false); }
    });
    $('parsSol').addEventListener('click', () => { order = correct.map((_, i) => i); draw(); });
  }

  // ---------- integracja ----------
  PyApp.on('lesson', (lesson) => { const list = forLesson(lesson.nr); current = null; renderList(); if (list.length && PyApp.view() === 'exercises') open(list[0]); else showIntro(); });
  PyApp.on('view', (name) => { if (name === 'exercises') { renderList(); if (!current) { const list = forLesson(PyApp.lesson().nr); if (list.length) open(list[0]); } } });
  function showIntro() {
    const lesson = PyApp.lesson(); const list = forLesson(lesson.nr);
    $('exMain').innerHTML = list.length ? '<p class="empty">Wybierz ćwiczenie z listy po lewej.</p>' : '<p class="empty">Brak ćwiczeń dla tego tematu.</p>';
  }
})();
