/* =========================================================
   PY Blocks – temat dodatkowy: grafika żółwia (moduł turtle).
   Pętle, kąty i funkcje „widać” na rysunku – dobry temat
   motywacyjny dla klas 4–8 i powtórka pętli w liceum.
   ========================================================= */
(function () {
  'use strict';
  const { B, P, n, t, v, ar, lget, list, inpInt, set, forN, def, call } = window.PyDSL;
  // klocki żółwia
  const fd = (x) => B('py_t_move', { DIR: 'forward' }, { VALUE: x });
  const lt = (x) => B('py_t_turn', { DIR: 'left' }, { VALUE: x });
  const rt = (x) => B('py_t_turn', { DIR: 'right' }, { VALUE: x });
  const pen = (p) => B('py_t_pen', { PEN: p });
  const col = (what, x) => B('py_t_color', { WHAT: what }, { VALUE: x });
  const tset = (what, x) => B('py_t_set', { WHAT: what }, { VALUE: x });
  const go = (x, y) => B('py_t_goto', {}, { X: x, Y: y });

  window.PyLessons.push({
    nr: 23, title: 'Grafika żółwia – pętle, które widać', group: 'Dodatkowo: grafika żółwia',
    goal: 'Żółw chodzi po ekranie i zostawia ślad. Rysując kwadraty, gwiazdy i spirale, zobaczysz, jak działają pętle, kąty i funkcje.',
    theory: [
      '<code>import turtle</code> – włączamy grafikę żółwia. Środek płótna to punkt (0, 0), żółw na starcie patrzy w prawo.',
      '<code>turtle.forward(100)</code> – idź 100 kroków; <code>turtle.left(90)</code> / <code>turtle.right(90)</code> – obróć się o 90°.',
      'Wielokąt foremny o n bokach: powtórz n razy „idź, obróć się o <b>360 / n</b>”. Kwadrat: 4 × 90°, trójkąt: 3 × 120°.',
      '<code>penup()</code> – podnieś pisak (idzie bez rysowania), <code>pendown()</code> – opuść; <code>goto(x, y)</code> – idź do punktu.',
      'Kolory: <code>color("red")</code>; wypełnienie: <code>fillcolor("yellow")</code>, <code>begin_fill()</code> … <code>end_fill()</code>. Szybkość: <code>speed(0)</code>.'
    ],
    examples: [
      { title: 'Pierwsze kroki żółwia', desc: 'Żółw idzie, obraca się w lewo i znów idzie. Obserwuj, w którą stronę patrzy na końcu.', task: 'Dopisz instrukcje tak, aby żółw narysował cały kwadrat (bez pętli).',
        blocks: P([fd(n(100)), lt(n(90)), fd(n(100))]) },
      { title: 'Kwadrat z pętlą', desc: 'Zamiast pisać 4 razy to samo – pętla. Kwadrat to 4 razy: idź 100, obróć się o 90°.', task: 'Zmień program tak, aby narysował trójkąt równoboczny. O ile stopni trzeba się obrócić?',
        blocks: P([col('color', t('blue')), tset('pensize', n(3)), forN('i', n(4), [fd(n(100)), lt(n(90))])]) },
      { title: 'Dowolny wielokąt', desc: 'Liczbę boków podaje użytkownik. Kąt obrotu liczy się sam: 360 / n.', task: 'Co się stanie dla n = 36? A dla n = 2? Sprawdź i wyjaśnij.',
        blocks: P([set('n', inpInt('Ile boków? ')), forN('i', v('n'), [fd(n(80)), lt(ar(n(360), '/', v('n')))])]) },
      { title: 'Gwiazda z wypełnieniem', desc: 'Obrót o 144° sprawia, że żółw „przeskakuje” przez środek – powstaje gwiazda pięcioramienna.', task: 'Spróbuj gwiazdy siedmioramiennej: 7 powtórzeń i kąt 180 − 180 / 7 ≈ 154.',
        blocks: P([col('color', t('orange')), col('fillcolor', t('yellow')), pen('begin_fill'), forN('i', n(5), [fd(n(150)), rt(n(144))]), pen('end_fill')]) },
      { title: 'Kwiat z okręgów', desc: 'Okrąg, mały obrót, znów okrąg… 12 razy po 30° to pełny obrót (360°).', task: 'Narysuj kwiat z 36 okręgów obróconych co 10°.',
        blocks: P([tset('speed', n(0)), col('color', t('purple')), forN('i', n(12), [tset('circle', n(60)), lt(n(30))])]) },
      { title: 'Kolorowa spirala', desc: 'Z każdym obrotem bok jest dłuższy (i * 3), a kolor bierzemy z listy – i % 6 daje kolejno 0, 1, 2, 3, 4, 5, 0, 1…', task: 'Zmień kąt 91 na 121 albo 60. Jak zmienia się kształt?',
        blocks: P([tset('speed', n(0)), set('kolory', list('"red", "orange", "gold", "green", "blue", "purple"')), forN('i', n(60), [col('color', lget('kolory', ar(v('i'), '%', n(6)))), fd(ar(v('i'), '*', n(3))), lt(n(91))])]) },
      { title: 'Funkcja kwadrat(bok)', desc: 'Raz zdefiniowaną funkcję wywołujemy wiele razy – z różnymi bokami i w różnych miejscach.', task: 'Napisz funkcję trojkat(bok) i narysuj nią trzy trójkąty obok siebie.',
        blocks: P([def('kwadrat', 'bok', [forN('i', n(4), [fd(v('bok')), lt(n(90))])])], [tset('speed', n(0)), call('kwadrat', '40'), call('kwadrat', '80'), call('kwadrat', '120'), pen('penup'), go(n(-150), n(-100)), pen('pendown'), col('color', t('red')), call('kwadrat', '50')]) }
    ]
  });

  // wynik żółwia do sprawdzania: pozycja i kierunek na końcu programu
  const POS = '\nprint(round(turtle.xcor()), round(turtle.ycor()), round(turtle.heading()) % 360)';
  [
    { lesson: 23, type: 'quiz', title: 'Kąt trójkąta', question: 'O ile stopni musi obracać się żółw, aby narysować trójkąt równoboczny (3 boki)?', options: ['60', '90', '120', '180'], correct: 2, explain: 'Żółw musi obrócić się łącznie o 360°. 360 / 3 = 120. (60° to kąt wewnętrzny trójkąta – żółw obraca się o kąt zewnętrzny).' },
    { lesson: 23, type: 'quiz', title: 'Podnieś pisak', question: 'Co zrobi żółw po instrukcji turtle.penup() i turtle.forward(50)?', options: ['Narysuje linię długości 50', 'Przejdzie 50 kroków bez rysowania', 'Obróci się o 50°', 'Program zgłosi błąd'], correct: 1, explain: 'penup podnosi pisak – żółw się przesuwa, ale nie zostawia śladu. Rysowanie wraca po pendown().' },
    { lesson: 23, type: 'quiz', title: 'Ile razy?', question: 'Ile razy trzeba powtórzyć „forward(50); left(60)”, aby narysować zamknięty sześciokąt?', options: ['4', '5', '6', '60'], correct: 2, explain: '6 · 60° = 360° – żółw wraca do punktu startu i do kierunku początkowego.' },
    { lesson: 23, type: 'fill', title: 'Uzupełnij kwadrat', prompt: 'Uzupełnij luki, aby żółw narysował kwadrat o boku 100.', code: 'import turtle\nfor i in range([[4]]):\n    turtle.[[forward]](100)\n    turtle.left([[90]])' },
    { lesson: 23, type: 'parsons', title: 'Ułóż sześciokąt', prompt: 'Ułóż linie tak, aby powstał sześciokąt foremny o boku 70 w kolorze zielonym.', code: 'import turtle\nturtle.color("green")\nfor i in range(6):\n    turtle.forward(70)\n    turtle.left(60)\nprint("gotowe")' },
    { lesson: 23, type: 'fix', title: 'Trójkąt się nie zamyka', prompt: 'Żółw miał narysować trójkąt równoboczny i wrócić na start, ale kształt się nie zamyka. Popraw program. (Pod spodem sprawdzarka wypisze, gdzie żółw skończył: x, y i kierunek).',
      code: 'import turtle\nfor i in range(3):\n    turtle.forward(100)\n    turtle.left(60)', solution: 'import turtle\nfor i in range(3):\n    turtle.forward(100)\n    turtle.left(120)', harness: POS,
      hint: 'Żółw musi łącznie obrócić się o 360°. Ile to stopni na każdy z 3 obrotów?', explain: '360 / 3 = 120. Przy 60° żółw obraca się łącznie tylko o 180°.' },
    { lesson: 23, type: 'write', title: 'Schody', prompt: 'Narysuj 4 schodki: każdy schodek to 30 kroków w górę i 30 kroków w prawo. Żółw startuje w (0, 0) patrząc w prawo i ma skończyć na górze schodów, patrząc w prawo. Użyj pętli. (Sprawdzarka wypisze pozycję i kierunek żółwia na końcu).',
      starter: 'import turtle\n', solution: 'import turtle\nfor i in range(4):\n    turtle.left(90)\n    turtle.forward(30)\n    turtle.right(90)\n    turtle.forward(30)', harness: POS,
      hint: 'W pętli: obróć się w lewo (do góry), idź 30, obróć się w prawo, idź 30. Na końcu żółw powinien być w punkcie (120, 120).' }
  ].forEach((e) => window.PyExercises.push(e));

  window.PyTeacher[23] = {
    plan: ['5 min – pokaz na rzutniku: forward / left, uczniowie zgadują, co narysuje żółw.', '10 min – kwadrat: najpierw „na piechotę” (8 linii), potem pętla. Pytanie: co się powtarza?', '10 min – wielokąty: reguła 360 / n (przykład 3), gwiazda (przykład 4).', '15 min – ćwiczenia i twórczo: kwiat, spirala, własny rysunek.', '5 min – pokaz prac na rzutniku; pytanie: gdzie w Twoim programie jest pętla?'],
    errors: ['Obrót o kąt wewnętrzny (60° w trójkącie) zamiast zewnętrznego (120°).', 'Brak wcięcia – obrót wykonuje się raz, po pętli.', 'Pomylenie left i right – rysunek w lustrzanym odbiciu.', 'Zapomniane pendown() po penup() – „nic się nie rysuje”.', 'Nazwy kolorów po polsku ("czerwony") – turtle zna tylko angielskie.'],
    questions: [['Dlaczego przy kwadracie obracamy się o 90°, a przy trójkącie o 120°?', 'Żółw musi obrócić się łącznie o 360°: 360 / 4 = 90, 360 / 3 = 120.'], ['Co się stanie, gdy zwiększymy liczbę boków do 100?', 'Wielokąt będzie wyglądał jak okrąg – tak komputer „rysuje” okręgi.'], ['Po co funkcja kwadrat(bok)?', 'Żeby nie powtarzać kodu i rysować kwadraty dowolnej wielkości jednym wywołaniem.']],
    tasks: [
      'import turtle\nturtle.forward(100)\nturtle.left(90)\nturtle.forward(100)\nturtle.left(90)\nturtle.forward(100)\nturtle.left(90)\nturtle.forward(100)\nturtle.left(90)',
      'import turtle\nturtle.color("blue")\nturtle.pensize(3)\nfor i in range(3):\n    turtle.forward(100)\n    turtle.left(120)',
      '# n = 36 – prawie okrąg (wielokąt o 36 bokach)\n# n = 2 – linia tam i z powrotem: obrót o 180°\nimport turtle\nn = 36\nfor i in range(n):\n    turtle.forward(15)\n    turtle.left(360 / n)',
      'import turtle\nturtle.speed(0)\nturtle.color("orange")\nturtle.fillcolor("yellow")\nturtle.begin_fill()\nfor i in range(7):\n    turtle.forward(150)\n    turtle.right(180 - 180 / 7)\nturtle.end_fill()',
      'import turtle\nturtle.speed(0)\nturtle.color("purple")\nfor i in range(36):\n    turtle.circle(60)\n    turtle.left(10)',
      '# kąt 121 – spirala trójkątna, 60 – sześciokątna\nimport turtle\nturtle.speed(0)\nkolory = ["red", "orange", "gold", "green", "blue", "purple"]\nfor i in range(60):\n    turtle.color(kolory[i % 6])\n    turtle.forward(i * 3)\n    turtle.left(121)',
      'import turtle\ndef trojkat(bok):\n    for i in range(3):\n        turtle.forward(bok)\n        turtle.left(120)\n\nturtle.speed(0)\nfor k in range(3):\n    trojkat(60)\n    turtle.penup()\n    turtle.forward(80)\n    turtle.pendown()'
    ]
  };

  // temat dodatkowy w kursach: SP kl. 8 i LO kl. II (powtórka pętli i funkcji)
  (window.PyCourses || []).forEach((c) => {
    if (c.id === 'sp8') c.lessons.push({ nr: 23, group: 'Dodatkowo: grafika żółwia' });
    if (c.id === 'lo2') c.lessons.push({ nr: 23, group: 'Dodatkowo: grafika żółwia' });
  });
})();
