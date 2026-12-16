/* =========================================================
   PY Blocks – ŚCIĄGAWKA (Python – nagłówek wg wybranej klasy) i PANEL NAUCZYCIELA
   (plan lekcji, typowe błędy, pytania, klucz odpowiedzi).
   ========================================================= */
(function () {
  'use strict';

  const $ = (id) => document.getElementById(id);
  const esc = PyUtil.esc;
  const codeBox = (code, run) => `<div class="snip"><pre class="code-view">${PyUtil.highlightBlock(code)}</pre>${run === false ? '' : `<button type="button" class="btn small ghost open-ed" data-code="${esc(code)}">⌨️ Otwórz w edytorze</button>`}</div>`;

  // =========================================================
  //  ŚCIĄGAWKA
  // =========================================================
  const CHEAT = [
    ['Wypisywanie i komentarze', [
      ['Wypisanie tekstu i liczb. Przecinek wstawia spację.', 'print("Wynik:", 2 + 3)'],
      ['Komentarz – notatka, którą Python pomija.', '# to jest komentarz'],
      ['Wypisanie w jednej linii bez przechodzenia do nowej.', 'print("A", end=" ")\nprint("B")']
    ]],
    ['Zmienne i wczytywanie', [
      ['Przypisanie: zapisz wartość w zmiennej.', 'wiek = 14\nimie = "Ola"'],
      ['input() zawsze daje TEKST. Do liczenia użyj int().', 'imie = input("Imię: ")\nwiek = int(input("Wiek: "))\nprint(imie, "za rok:", wiek + 1)'],
      ['Skróty: x += 1 to x = x + 1.', 'x = 10\nx += 5   # 15\nx -= 3   # 12\nx *= 2   # 24\nprint(x)']
    ]],
    ['Typy danych', [
      ['int – liczba całkowita, float – liczba dziesiętna (z kropką), str – tekst w cudzysłowie, bool – prawda/fałsz.', 'wiek = 14          # int\nwzrost = 1.65      # float (kropka, nie przecinek!)\nimie = "Ola"       # str\nzdal = True        # bool (True / False)\nt = [1, 2, 3]      # list\nprint(wiek, wzrost, imie, zdal, t)'],
      ['type() – sprawdź, jakiego typu jest wartość.', 'print(type(14))      # <class \'int\'>\nprint(type(1.65))    # <class \'float\'>\nprint(type("Ola"))   # <class \'str\'>\nprint(type(3 > 2))   # <class \'bool\'>'],
      ['Zamiana typów: int(), float(), str(). int() obcina część po kropce.', 'print(int("12") + 1)     # 13\nprint(float("2.5") * 2)  # 5.0\nprint(int(7.9))          # 7\nprint("Mam " + str(14) + " lat")'],
      ['Dzielenie / zawsze daje float. round() zaokrągla.', 'print(6 / 2)              # 3.0\nprint(round(3.14159, 2))  # 3.14\nprint(round(2.7))         # 3'],
      ['Ten sam znak, inny typ: "5" to tekst, 5 to liczba.', 'print("5" + "5")   # 55 (sklejanie tekstu)\nprint(5 + 5)       # 10 (dodawanie)\nprint("ha" * 3)    # hahaha']
    ]],
    ['Działania', [
      ['+ - * / dodawanie, odejmowanie, mnożenie, dzielenie (wynik z przecinkiem).', 'print(7 / 2)    # 3.5'],
      ['// dzielenie całkowite, % reszta z dzielenia, ** potęga.', 'print(7 // 2)   # 3\nprint(7 % 2)    # 1\nprint(2 ** 5)   # 32'],
      ['Ostatnia cyfra liczby i liczba bez ostatniej cyfry.', 'n = 1234\nprint(n % 10)   # 4\nprint(n // 10)  # 123']
    ]],
    ['Instrukcja warunkowa', [
      ['Po if/elif/else zawsze dwukropek, a w środku wcięcie 4 spacje.', 'x = int(input("Liczba: "))\nif x > 0:\n    print("dodatnia")\nelif x < 0:\n    print("ujemna")\nelse:\n    print("zero")'],
      ['Porównania: == równe, != różne, < > <= >=. Łączenie: and, or, not.', 'wiek = 15\nif wiek >= 13 and wiek <= 19:\n    print("nastolatek")'],
      ['Podzielność: reszta z dzielenia równa 0.', 'n = 12\nif n % 3 == 0:\n    print("podzielna przez 3")']
    ]],
    ['Pętle', [
      ['for i in range(n) – powtórz n razy (i = 0 … n-1).', 'for i in range(3):\n    print("Powtórzenie", i)'],
      ['range(a, b) – od a do b-1; range(a, b, krok).', 'for i in range(1, 11):\n    print(i)\nfor i in range(10, 0, -2):\n    print(i)'],
      ['Akumulator – suma liczb od 1 do 100.', 'suma = 0\nfor i in range(1, 101):\n    suma += i\nprint(suma)'],
      ['while – powtarzaj, dopóki warunek jest prawdziwy.', 'n = 5\nwhile n > 0:\n    print(n)\n    n -= 1'],
      ['break – przerwij pętlę.', 'for i in range(100):\n    if i * i > 50:\n        break\nprint(i)']
    ]],
    ['Funkcje', [
      ['def – definicja funkcji; return – oddanie wyniku.', 'def pole(a, b):\n    return a * b\n\nwynik = pole(3, 4)\nprint(wynik)'],
      ['Funkcja bez wyniku – tylko coś robi.', 'def linia(n):\n    print("-" * n)\n\nlinia(20)']
    ]],
    ['Listy', [
      ['Tworzenie listy, indeksy od 0, liczba elementów.', 't = [5, 3, 8]\nprint(t[0])      # 5\nprint(len(t))    # 3\nprint(t[len(t) - 1])  # ostatni'],
      ['Dodawanie, zmiana, sortowanie.', 't = [5, 3, 8]\nt.append(1)\nt[0] = 10\nt.sort()\nprint(t)'],
      ['Przejście po elementach i po indeksach.', 't = [5, 3, 8]\nfor x in t:\n    print(x)\nfor i in range(len(t)):\n    print(i, t[i])'],
      ['Gotowe funkcje: sum, min, max, sorted, in.', 't = [5, 3, 8]\nprint(sum(t), min(t), max(t))\nprint(sorted(t))\nprint(8 in t)'],
      ['Lista n zer (liczniki).', 'licznik = [0] * 7\nlicznik[5] += 1\nprint(licznik)']
    ]],
    ['Losowanie', [
      ['Moduł random – losowa liczba całkowita z przedziału.', 'import random\nkostka = random.randint(1, 6)\nprint(kostka)']
    ]]
  ];
  const ERRORS = [
    ['NameError: name \'x\' is not defined', 'Python nie zna nazwy x.', 'Sprawdź pisownię, utwórz zmienną wcześniej, tekst ujmij w cudzysłów.'],
    ['SyntaxError: bad input', 'Błąd zapisu – Python nie rozumie linii.', 'Dwukropek po if/for/while/def, pary nawiasów i cudzysłowów, == w warunku.'],
    ['IndentationError / expected an indented block', 'Złe wcięcie.', 'Po linii z dwukropkiem wcinaj 4 spacjami (klawisz Tab).'],
    ['TypeError: cannot concatenate \'str\' and \'int\'', 'Łączysz tekst z liczbą.', 'Użyj int(input(...)) albo str(liczba).'],
    ['ValueError: invalid literal for int()', 'int() dostał tekst, który nie jest liczbą.', 'Wpisz liczbę całkowitą (bez spacji i przecinka).'],
    ['IndexError: list index out of range', 'Indeks spoza listy.', 'Indeksy od 0 do len(lista) - 1.'],
    ['ZeroDivisionError', 'Dzielenie przez zero.', 'Sprawdź dzielnik; w pętli zacznij od 1, a nie od 0.'],
    ['Program „wisi” / TimeLimitError', 'Pętla bez końca.', 'Sprawdź, czy w pętli while zmienia się zmienna z warunku.']
  ];

  function renderCheat() {
    $('cheatDoc').innerHTML = `
      <header class="doc-head"><h1>📘 Ściągawka – Python (${esc(PyApp.course().short)})</h1>
      <p>Najważniejsze polecenia z przykładami. Każdy przykład możesz otworzyć w edytorze i uruchomić.</p>
      <nav class="doc-toc">${CHEAT.map((s, i) => `<a href="#cs-${i}">${esc(s[0])}</a>`).join('')}<a href="#cs-err">Typowe błędy</a><a href="#cs-idle">IDLE</a></nav></header>
      ${CHEAT.map((s, i) => `<section class="doc-sec" id="cs-${i}"><h2>${esc(s[0])}</h2>${s[1].map(([d, c]) => `<div class="cheat-item"><p>${esc(d)}</p>${codeBox(c)}</div>`).join('')}</section>`).join('')}
      <section class="doc-sec" id="cs-err"><h2>Typowe błędy i jak je poprawić</h2>
        <table class="err-table"><thead><tr><th>Komunikat</th><th>Co to znaczy</th><th>Jak poprawić</th></tr></thead>
        <tbody>${ERRORS.map((e) => `<tr><td><code>${esc(e[0])}</code></td><td>${esc(e[1])}</td><td>${esc(e[2])}</td></tr>`).join('')}</tbody></table></section>
      <section class="doc-sec" id="cs-idle"><h2>Praca w IDLE (Python na komputerze)</h2>
        <ul><li><b>Shell</b> (okno z <code>&gt;&gt;&gt;</code>) – szybkie próby, jak zakładka <i>Terminal</i> w edytorze PY Blocks.</li>
        <li><b>Nowy program:</b> File → New File, napisz kod, zapisz (Ctrl+S) jako <code>nazwa.py</code>.</li>
        <li><b>Uruchom:</b> F5 (Run → Run Module). Wynik pojawi się w oknie Shell.</li>
        <li>Kod z PY Blocks przeniesiesz przyciskiem <b>Pobierz .py</b> / <b>Zapisz .py</b> albo kopiując go.</li></ul></section>`;
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('.open-ed'); if (b) PyApp.openInEditor(b.dataset.code);
  });

  // =========================================================
  //  PANEL NAUCZYCIELA
  // =========================================================
  function exerciseAnswer(ex) {
    switch (ex.type) {
      case 'quiz': return `<p><b>Odpowiedź: ${'ABCD'[ex.correct]}</b> – <code>${esc(ex.options[ex.correct])}</code></p>`;
      case 'predict': return `<p><b>Wynik:</b></p><pre class="out-view" data-predict="${esc(ex.code)}">…</pre>`;
      case 'fill': return codeBox(ex.code.replace(/\[\[([^[\]]+?)\]\]/g, (m, a) => a.split('|')[0]), false) + `<p class="hint-inline">Luki: ${(ex.code.match(/\[\[([^[\]]+?)\]\]/g) || []).map((m) => '<code>' + esc(m.slice(2, -2).split('|').join(' lub ')) + '</code>').join(', ')}</p>`;
      case 'parsons': return codeBox(ex.code, false);
      default: return codeBox(ex.solution);
    }
  }

  function renderTeacher() {
    const lesson = PyApp.lesson(); const t = window.PyTeacher[lesson.nr] || {};
    const exs = PyExercises.filter((e) => e.lesson === lesson.nr);
    $('teacherDoc').innerHTML = `
      <header class="doc-head">
        <h1>🎓 Panel nauczyciela – ${esc(PyApp.lessonLabel(lesson))}</h1>
        <p class="doc-sub">${esc(PyApp.lessonGroup(lesson))} · temat zmieniasz w menu u góry</p>
        <div class="doc-actions">
          <button type="button" class="btn small ghost" id="tPrint">🖨 Drukuj klucz odpowiedzi</button>
          <a class="btn small ghost" href="?uczen">Ukryj panel na tym komputerze</a>
        </div>
        <details class="guide"><summary>Jak korzystać z PY Blocks na lekcji (instrukcja)</summary>
          <dl>${window.PyTeacherGuide.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}
          <dt>Dostęp do panelu</dt><dd>Panel otwiera adres z dopiskiem <code>?nauczyciel</code> (np. <code>index.html?nauczyciel</code>). Na tym komputerze będzie widoczny do kliknięcia „Ukryj panel”. To nie jest zabezpieczenie hasłem – nie udostępniaj uczniom tego adresu.</dd></dl>
        </details>
      </header>
      <nav class="doc-toc"><a href="#t-plan">Plan lekcji</a><a href="#t-err">Typowe błędy</a><a href="#t-q">Pytania do klasy</a><a href="#t-tasks">Rozwiązania „Spróbuj samodzielnie”</a><a href="#t-ex">Klucz do ćwiczeń</a></nav>
      <div class="t-grid">
        <section class="doc-sec" id="t-plan"><h2>Plan lekcji (45 min)</h2><ol>${(t.plan || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ol>
          <p class="hint-inline"><b>Cel:</b> ${esc(lesson.goal)}</p></section>
        <section class="doc-sec" id="t-err"><h2>Typowe błędy uczniów</h2><ul class="t-err">${(t.errors || []).map((p) => `<li>${esc(p)}</li>`).join('')}</ul></section>
      </div>
      <section class="doc-sec" id="t-q"><h2>Pytania do klasy</h2>${(t.questions || []).map(([q, a]) => `<details class="qa"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>
      <section class="doc-sec" id="t-tasks"><h2>Rozwiązania zadań „Spróbuj samodzielnie”</h2>
        ${lesson.examples.map((ex, i) => `<article class="t-task"><h3>${i + 1}. ${esc(ex.title)}</h3>
          <p class="t-q"><b>Zadanie:</b> ${esc(ex.task)}</p>
          ${t.tasks && t.tasks[i] ? codeBox(t.tasks[i]) : '<p class="hint-inline">Brak rozwiązania.</p>'}
          <details class="t-base"><summary>Kod przykładu (punkt wyjścia)</summary>${codeBox(PyApp.exampleCode(lesson, i))}</details></article>`).join('')}
      </section>
      <section class="doc-sec" id="t-ex"><h2>Klucz do ćwiczeń (${exs.length})</h2>
        ${exs.map((ex, i) => `<article class="t-task"><h3>${i + 1}. ${PyExerciseTypes[ex.type].icon} ${esc(ex.title)} <small>${PyExerciseTypes[ex.type].name}</small></h3>
          <p class="t-q">${esc(ex.prompt || ex.question).replace(/\n/g, '<br>')}</p>
          ${ex.type === 'fix' ? `<details class="t-base"><summary>Kod z błędem (wersja ucznia)</summary>${codeBox(ex.code, false)}</details>` : ''}
          ${ex.type === 'predict' ? codeBox(ex.code, false) : ''}
          ${exerciseAnswer(ex)}
          ${ex.explain ? `<p class="hint-inline">💬 ${esc(ex.explain)}</p>` : ''}</article>`).join('')}
      </section>`;
    $('tPrint').addEventListener('click', () => { $('teacherDoc').querySelectorAll('details.qa').forEach((d) => { d.open = true; }); window.print(); });
    // wyniki „co wypisze program” liczone na żywo
    (async () => {
      for (const pre of $('teacherDoc').querySelectorAll('[data-predict]')) {
        const r = await PyRunner.runWithInputs(pre.dataset.predict, []);
        pre.textContent = r.out || r.error;
      }
    })();
  }

  renderCheat();
  // nagłówek zależy od wybranej klasy (zmiana klasy wywołuje zdarzenie lesson)
  PyApp.on('lesson', () => { renderCheat(); if (PyApp.view() === 'teacher') renderTeacher(); });
  PyApp.on('view', (name) => { if (name === 'teacher') renderTeacher(); });
})();
