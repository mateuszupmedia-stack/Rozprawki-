/* =========================================================
   PY Blocks – wspólne narzędzia:
   - PyUtil: escapowanie, kolorowanie składni, podpowiedzi błędów
   - PyRunner: uruchamianie Pythona (Skulpt), testy, śledzenie, REPL
   - PyConsole: konsola z obsługą input()
   ========================================================= */
(function () {
  'use strict';

  // ---------------- PyUtil ----------------
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const KW = new Set(['if', 'elif', 'else', 'for', 'while', 'in', 'def', 'return', 'break', 'continue', 'and', 'or', 'not', 'import', 'from', 'as', 'pass', 'True', 'False', 'None', 'is', 'try', 'except', 'lambda', 'global']);
  const BI = new Set(['print', 'input', 'int', 'str', 'float', 'len', 'range', 'sum', 'min', 'max', 'abs', 'sorted', 'round', 'list', 'type', 'bool', 'enumerate', 'reversed']);
  function highlight(line) {
    const re = /(#.*$)|([fF]?"(?:[^"\\]|\\.)*"?|[fF]?'(?:[^'\\]|\\.)*'?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]\w*)|(\s+)|(.)/g;
    let out = '', m;
    while ((m = re.exec(line))) {
      if (m[1]) out += `<span class="tk-com">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-num">${m[3]}</span>`;
      else if (m[4]) out += KW.has(m[4]) ? `<span class="tk-kw">${m[4]}</span>` : BI.has(m[4]) ? `<span class="tk-bi">${m[4]}</span>` : esc(m[4]);
      else out += esc(m[0]);
      if (m[0] === '') re.lastIndex++;
    }
    return out;
  }
  const highlightBlock = (code) => code.split('\n').map(highlight).join('\n');

  const HINTS = [
    [/NameError/, 'Python nie zna tej nazwy. Sprawdź, czy zmienna/funkcja została wcześniej utworzona i czy nazwa jest napisana identycznie (wielkość liter ma znaczenie). Tekst trzeba ująć w cudzysłów.'],
    [/ZeroDivisionError/, 'Dzielenie przez zero jest niedozwolone. Sprawdź, czy dzielnik nie jest równy 0.'],
    [/TypeError.*(str|concatenate|unsupported operand)/, 'Mieszasz tekst i liczby. Wartość z input() to tekst – użyj int(...), aby zamienić ją na liczbę, albo str(...), aby liczbę zamienić na tekst.'],
    [/TypeError/, 'Niewłaściwy typ danych lub zła liczba argumentów funkcji.'],
    [/IndexError/, 'Indeks spoza listy. Pamiętaj: indeksy liczymy od 0, a ostatni ma numer len(lista) - 1.'],
    [/ValueError/, 'Nie da się zamienić tej wartości – np. int("abc"). Wpisz liczbę całkowitą.'],
    [/IndentationError|expected an indented block|unindent/i, 'Błąd wcięć. Po linii z dwukropkiem (if, for, while, def) kolejne linie muszą być wcięte o 4 spacje.'],
    [/SyntaxError/, 'Błąd składni – Python nie rozumie zapisu. Sprawdź: dwukropek na końcu if/for/while/def, pary nawiasów i cudzysłowów, == zamiast = w warunku.'],
    [/TimeLimitError|time limit/i, 'Program działał za długo – może pętla nigdy się nie kończy? Sprawdź warunek pętli while.'],
    [/więcej danych/, 'Program wczytuje (input) więcej razy, niż przewiduje zadanie.']
  ];
  const hintFor = (msg) => { const h = HINTS.find(([re]) => re.test(msg)); return h ? h[1] : ''; };
  const plError = (msg) => String(msg).replace(/ on line (\d+)/, ' (linia $1)');

  // porównywanie wyników
  const normOut = (s) => String(s).replace(/\r/g, '').split('\n').map((l) => l.replace(/\s+$/, '')).join('\n').replace(/\n+$/, '').replace(/^\n+/, '');
  const numbersOf = (s) => (String(s).match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  function sameOutput(a, b, mode) {
    if (mode === 'numbers') { const x = numbersOf(a), y = numbersOf(b); return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) < 1e-9); }
    if (mode === 'loose') return normOut(a).replace(/\s+/g, ' ').toLowerCase() === normOut(b).replace(/\s+/g, ' ').toLowerCase();
    return normOut(a) === normOut(b);
  }

  window.PyUtil = { esc, highlight, highlightBlock, hintFor, plError, normOut, sameOutput };

  // ---------------- PyRunner ----------------
  let queue = Promise.resolve();
  const read = (x) => { if (Sk.builtinFiles === undefined || Sk.builtinFiles.files[x] === undefined) throw new Error("Brak modułu: '" + x + "'"); return Sk.builtinFiles.files[x]; };
  const SKIP_TYPES = new Set(['function', 'module', 'type', 'builtin_function_or_method', 'method']);

  function pyRepr(v) {
    try { const r = Sk.builtin.repr(v); return r.v !== undefined ? r.v : String(r); } catch (e) { return '?'; }
  }
  function frameVars(fr) {
    const out = {};
    const isModule = fr.$loc && Object.prototype.hasOwnProperty.call(fr.$loc, '__name__');
    const src = isModule ? fr.$gbl : fr.$tmps;
    if (!src) return out;
    Object.keys(src).forEach((k) => {
      if (k.startsWith('$') || k.startsWith('__')) return;
      const v = src[k]; if (v === undefined || v === null) return;
      const tn = v.tp$name || (v.ob$type && v.ob$type.prototype && v.ob$type.prototype.tp$name);
      if (SKIP_TYPES.has(tn)) return;
      out[k] = pyRepr(v);
    });
    return out;
  }

  /**
   * Uruchamia kod Pythona.
   * opts: code, output(text), input(prompt) -> string|Promise, limitMs, trace (bool), maxSteps, shouldStop()
   * zwraca: { ok, error, errorLine, steps, stopped }
   */
  // ---------------- Grafika żółwia (turtle) ----------------
  // Program z „import turtle” rysuje w pływającym okienku w prawym dolnym rogu.
  const TURTLE_RE = /^\s*(import\s+turtle\b|from\s+turtle\s+import\b)/m;
  const PyTurtle = window.PyTurtle = {
    uses: (code) => TURTLE_RE.test(code || ''),
    panel() {
      let p = document.getElementById('turtlePanel');
      if (!p) {
        p = document.createElement('section');
        p.id = 'turtlePanel'; p.className = 'turtle-panel'; p.setAttribute('aria-label', 'Rysunek żółwia');
        p.innerHTML = '<header><span>🐢 Rysunek żółwia</span><button type="button" class="btn small ghost" data-t="big" title="Powiększ / pomniejsz">⤢</button><button type="button" class="btn small ghost" data-t="close" title="Zamknij">✕</button></header><div class="turtle-canvas" id="turtleCanvas"></div>';
        p.addEventListener('click', (e) => {
          const b = e.target.closest('[data-t]'); if (!b) return;
          if (b.dataset.t === 'close') p.hidden = true; else p.classList.toggle('big');
        });
        document.body.appendChild(p);
      }
      p.hidden = false;
      return document.getElementById('turtleCanvas');
    },
    hide() { const p = document.getElementById('turtlePanel'); if (p) p.hidden = true; },
    // ukryte płótno do sprawdzania zadań (bez animacji)
    offscreen() {
      let d = document.getElementById('turtleOff');
      if (!d) { d = document.createElement('div'); d.id = 'turtleOff'; d.style.cssText = 'position:absolute;left:-9999px;top:0;width:400px;height:400px;overflow:hidden'; document.body.appendChild(d); }
      return d;
    }
  };

  function run(opts) {
    const job = queue.then(() => runNow(opts));
    queue = job.catch(() => {});
    return job;
  }
  async function runNow(o) {
    const steps = []; let prev = null; let outBuf = ''; let stopped = false; let tooLong = false;
    const maxSteps = o.maxSteps || 1500;
    Sk.configure({
      output: (t) => { outBuf += t; if (o.output) o.output(t); },
      read, __future__: Sk.python3,
      inputfun: (p) => o.input ? o.input(p) : '',
      inputfunTakesPrompt: true,
      execLimit: o.limitMs || Number.POSITIVE_INFINITY,
      yieldLimit: 40,
      killableWhile: true, killableFor: true,
      debugging: !!o.trace,
      breakpoints: () => !!o.trace
    });
    Sk.execLimit = o.limitMs || Number.POSITIVE_INFINITY;
    Sk.lastYield = Date.now();
    const turtle = PyTurtle.uses(o.code);
    if (turtle) Sk.TurtleGraphics = o.quiet ? { target: PyTurtle.offscreen(), width: 400, height: 400, animate: false } : { target: PyTurtle.panel(), width: 400, height: 400 };
    const checkStop = () => { if (o.shouldStop && o.shouldStop()) { stopped = true; throw new Error('stop'); } };
    const handlers = {
      // Co ~40 ms oddajemy sterowanie przeglądarce (setTimeout = prawdziwa przerwa),
      // dzięki temu strona nie zamarza, a przycisk Stop zawsze reaguje.
      'Sk.yield': (susp) => {
        checkStop();
        return new Promise((res) => setTimeout(res, 0)).then(() => { checkStop(); Sk.lastYield = Date.now(); return susp.resume(); });
      },
      '*': () => { checkStop(); }
    };
    if (o.trace) {
      handlers['Sk.debug'] = (susp) => {
        checkStop();
        let fr = null, depth = -1;
        for (let s = susp; s; s = s.child) if (s.$lineno !== undefined) { fr = s; depth++; }
        if (!fr) return null;
        if (prev) steps.push({ line: prev.line, depth: prev.depth, vars: frameVars(fr), out: outBuf });
        outBuf = '';
        prev = { line: fr.$lineno, depth };
        if (steps.length >= maxSteps) { tooLong = true; throw new Error('steplimit'); }
        return null;
      };
    }
    let mod = null;
    try {
      mod = await Sk.misceval.asyncToPromise(() => Sk.importMainWithBody('<stdin>', false, o.code, true), handlers);
      if (o.trace && prev) steps.push({ line: prev.line, depth: prev.depth, vars: frameVars({ $loc: { __name__: 1 }, $gbl: mod.$d }), out: outBuf });
      return { ok: true, steps, module: mod };
    } catch (err) {
      const msg = String(err && err.toString ? err.toString() : err);
      if (stopped || /^Error: stop$|\bstop\b/.test(msg) && (o.shouldStop && o.shouldStop())) return { ok: false, stopped: true, steps };
      if (tooLong) return { ok: false, error: 'Przerwano śledzenie po ' + maxSteps + ' krokach (za długi program albo pętla bez końca).', steps };
      const m = msg.match(/on line (\d+)/);
      if (o.trace && prev) steps.push({ line: prev.line, depth: prev.depth, vars: {}, out: outBuf, error: true });
      return { ok: false, error: msg, errorLine: m ? +m[1] : null, steps };
    } finally {
      Sk.execLimit = Number.POSITIVE_INFINITY;
      if (turtle && stopped && Sk.TurtleGraphics && Sk.TurtleGraphics.stop) { try { Sk.TurtleGraphics.stop(); } catch (e) { /* już zatrzymany */ } }
    }
  }

  // Uruchom z gotową listą danych wejściowych (testy, sprawdzanie zadań)
  async function runWithInputs(code, inputs, limitMs) {
    let out = ''; const data = (inputs || []).slice();
    const r = await run({
      code, limitMs: limitMs || 4000, quiet: true,
      output: (t) => { out += t; },
      input: () => { if (!data.length) throw new Sk.builtin.RuntimeError('Program poprosił o więcej danych, niż przewiduje test.'); return String(data.shift()); }
    });
    return { out, error: r.ok ? null : (r.error || 'Zatrzymano'), errorLine: r.errorLine };
  }

  // ---------- REPL (terminal >>>) ----------
  const replEnv = {};
  async function replExec(src, output) {
    let code = src;
    let isExpr = false;
    try { Sk.compile('__r = (\n' + src + '\n)', '<stdin>', 'exec', true); isExpr = !/^\s*$/.test(src); } catch (e) { isExpr = false; }
    if (isExpr) code = '__r = (\n' + src + '\n)\nif __r is not None:\n    print(repr(__r))';
    const saved = {};
    Object.keys(replEnv).forEach((k) => { saved[k] = Sk.builtins[k]; Sk.builtins[k] = replEnv[k]; });
    let r;
    try {
      r = await run({ code, output, input: (p) => window.prompt(p || 'Podaj wartość:') || '', limitMs: 8000 });
    } finally {
      Object.keys(saved).forEach((k) => { if (saved[k] === undefined) delete Sk.builtins[k]; else Sk.builtins[k] = saved[k]; });
    }
    if (r.ok && r.module) Object.keys(r.module.$d).forEach((k) => { if (!k.startsWith('__')) replEnv[k] = r.module.$d[k]; });
    if (!r.ok && r.error) r.error = r.error.replace(/ on line (\d+)/, (m0, n) => isExpr ? '' : ' (linia ' + n + ')');
    return r;
  }
  function replReset() { Object.keys(replEnv).forEach((k) => delete replEnv[k]); }
  function replVars() { const o = {}; Object.keys(replEnv).forEach((k) => { const v = replEnv[k]; if (!SKIP_TYPES.has(v.tp$name)) o[k] = pyRepr(v); }); return o; }

  window.PyRunner = { run, runWithInputs, repl: { exec: replExec, reset: replReset, vars: replVars } };

  // ---------------- PyConsole ----------------
  // Konsola tekstowa z polem input() – używana w trybie klocków i edytora
  function PyConsole(pre) {
    let stopFlag = false; let running = false;
    // Wyjście programu zbieramy i dopisujemy raz na klatkę obrazu – nawet pętla
    // wypisująca tysiące linii nie zablokuje strony. Pokazujemy ostatnie MAX_NODES wpisów.
    // Konsola trzyma najwyżej MAX_CHARS znaków – starsze linie są usuwane.
    let pending = ''; let frame = 0; let total = 0; const MAX_CHARS = 60000, MAX_NODES = 800;
    const append = (text, cls) => {
      if (text.length > MAX_CHARS) text = text.slice(-MAX_CHARS);
      const span = document.createElement('span'); if (cls) span.className = cls; span.textContent = text;
      pre.appendChild(span); total += text.length;
      while ((total > MAX_CHARS || pre.childNodes.length > MAX_NODES) && pre.firstChild !== span) {
        const first = pre.firstChild, len = first.textContent.length, over = total - MAX_CHARS;
        if (pre.childNodes.length <= MAX_NODES && len > over) {
          first.textContent = '…' + first.textContent.slice(over + 1); total -= over; break;  // tylko przycinamy najstarszy wpis
        }
        total -= len; pre.removeChild(first);
      }
      pre.scrollTop = pre.scrollHeight;
    };
    const flush = () => { frame = 0; if (pending) { const t = pending; pending = ''; append(t); } };
    const api = {
      write(text, cls) {
        if (!cls) { pending += text; if (!frame) frame = requestAnimationFrame(flush); return; }
        flush(); append(text, cls);
      },
      clear() { pending = ''; total = 0; pre.textContent = ''; },
      askInput(prompt) {
        return new Promise((resolve, reject) => {
          flush();
          if (prompt) api.write(prompt, 'prompt');
          const field = document.createElement('input');
          field.type = 'text'; field.className = 'console-input'; field.setAttribute('aria-label', 'Odpowiedź dla programu');
          pre.appendChild(field); field.focus();
          const timer = setInterval(() => { if (stopFlag) { clearInterval(timer); field.remove(); reject(new Error('stop')); } }, 150);
          field.addEventListener('keydown', (e) => {
            if (e.key !== 'Enter') return;
            clearInterval(timer); const val = field.value; field.remove(); api.write(val + '\n', 'typed'); resolve(val);
          });
        });
      },
      get running() { return running; },
      stop() { stopFlag = true; },
      // uruchamia kod i wypisuje wynik w konsoli; zwraca wynik run()
      async runCode(code, extra) {
        if (running) return null;
        api.clear();
        if (!code.trim()) { api.write('Brak programu.\n', 'info'); return null; }
        running = true; stopFlag = false;
        api.write('▶ Start programu\n', 'info');
        const r = await run(Object.assign({ code, output: (t) => api.write(t), input: api.askInput, shouldStop: () => stopFlag }, extra || {}));
        running = false; flush();
        if (r.ok) api.write('■ Koniec programu\n', 'info');
        else if (r.stopped) api.write('\n■ Zatrzymano program.\n', 'info');
        else {
          api.write('\n✖ Błąd: ' + plError(r.error) + '\n', 'err');
          const h = hintFor(r.error); if (h) api.write('💡 ' + h + '\n', 'hint');
        }
        return r;
      }
    };
    return api;
  }
  window.PyConsole = PyConsole;

  // ---------------- Tabela śledzenia ----------------
  /**
   * Rysuje tabelę śledzenia zmiennych.
   * steps: z PyRunner.run({trace:true}); codeLines: tablica linii kodu
   * onSelect(line): wywoływane po kliknięciu kroku
   */
  function renderTrace(container, steps, codeLines, onSelect, errorText) {
    if (!steps || !steps.length) { container.innerHTML = '<p class="empty">Brak kroków do pokazania.' + (errorText ? ' ' + esc(errorText) : '') + '</p>'; return; }
    const names = [];
    steps.forEach((s) => Object.keys(s.vars).forEach((k) => { if (!names.includes(k)) names.push(k); }));
    let prevVals = {};
    const rows = steps.map((s, i) => {
      const cells = names.map((k) => {
        const val = s.vars[k]; const changed = val !== undefined && val !== prevVals[k];
        return `<td class="${changed ? 'chg' : ''}">${val === undefined ? '' : esc(val)}</td>`;
      }).join('');
      prevVals = Object.assign({}, prevVals, s.vars);
      const src = (codeLines[s.line - 1] || '').trim();
      return `<tr data-line="${s.line}" data-step="${i}" class="${s.error ? 'err' : ''}"><td class="num">${i + 1}</td><td class="num">${s.line}</td><td class="src"><code>${highlight(src)}</code></td>${cells}<td class="outc">${esc(s.out.replace(/\n$/, '')).replace(/\n/g, '<br>')}</td></tr>`;
    }).join('');
    container.innerHTML = `
      <div class="trace-bar">
        <button type="button" class="btn small ghost" data-act="first" title="Na początek">⏮</button>
        <button type="button" class="btn small ghost" data-act="prev" title="Poprzedni krok">◀</button>
        <span class="trace-pos">krok <b>0</b> / ${steps.length}</span>
        <button type="button" class="btn small ghost" data-act="next" title="Następny krok">▶</button>
        <button type="button" class="btn small ghost" data-act="play" title="Odtwarzaj">⏵ odtwarzaj</button>
        <span class="trace-note">Zmienione wartości są <span class="chg-demo">podświetlone</span>. Wartości – stan PO wykonaniu linii.</span>
      </div>
      ${errorText ? `<p class="trace-err">✖ ${esc(plError(errorText))}</p>` : ''}
      <div class="trace-scroll"><table class="trace"><thead><tr><th>Krok</th><th>Linia</th><th>Instrukcja</th>${names.map((n) => `<th class="var">${esc(n)}</th>`).join('')}<th>Wypisano</th></tr></thead><tbody>${rows}</tbody></table></div>`;
    let pos = -1, timer = null;
    const trs = container.querySelectorAll('tbody tr');
    const go = (i) => {
      pos = Math.max(0, Math.min(steps.length - 1, i));
      trs.forEach((tr, k) => { tr.classList.toggle('cur', k === pos); tr.classList.toggle('future', k > pos); });
      container.querySelector('.trace-pos b').textContent = pos + 1;
      trs[pos].scrollIntoView({ block: 'nearest' });
      if (onSelect) onSelect(steps[pos].line);
    };
    container.querySelector('.trace-bar').addEventListener('click', (e) => {
      const act = e.target.closest('[data-act]'); if (!act) return;
      const a = act.dataset.act;
      if (a !== 'play' && timer) { clearInterval(timer); timer = null; container.querySelector('[data-act=play]').textContent = '⏵ odtwarzaj'; }
      if (a === 'first') go(0);
      if (a === 'prev') go(pos - 1);
      if (a === 'next') go(pos + 1);
      if (a === 'play') {
        if (timer) { clearInterval(timer); timer = null; act.textContent = '⏵ odtwarzaj'; return; }
        if (pos >= steps.length - 1) pos = -1;
        act.textContent = '⏸ pauza';
        timer = setInterval(() => { if (pos >= steps.length - 1) { clearInterval(timer); timer = null; act.textContent = '⏵ odtwarzaj'; return; } go(pos + 1); }, 700);
      }
    });
    container.querySelector('tbody').addEventListener('click', (e) => { const tr = e.target.closest('tr'); if (tr) go(+tr.dataset.step); });
  }
  window.PyTrace = { render: renderTrace };
})();
