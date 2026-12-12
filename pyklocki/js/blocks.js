/* =========================================================
   PY Blocks – definicje klocków, generator Pythona,
   wyjaśnienia linijek i dane do schematu blokowego.
   ========================================================= */
(function () {
  'use strict';

  const gen = python.pythonGenerator;
  const Order = python.Order;
  gen.INDENT = '    '; // 4 spacje – standard w Pythonie (PEP 8)

  // ---------- Kolory kategorii ----------
  const C = {
    out: '#4C97FF', val: '#59C059', vars: '#FF8C1A', inp: '#5CB1D6',
    math: '#9966FF', logic: '#0FBD8C', cond: '#E6A100', loop: '#E0567A',
    func: '#CF63CF', list: '#E8735A', adv: '#7A869A', turtle: '#2E9E6B'
  };

  // ---------- Walidator nazw (zmienne, funkcje, listy) ----------
  const PL = { 'ą': 'a', 'ć': 'c', 'ę': 'e', 'ł': 'l', 'ń': 'n', 'ó': 'o', 'ś': 's', 'ź': 'z', 'ż': 'z',
    'Ą': 'A', 'Ć': 'C', 'Ę': 'E', 'Ł': 'L', 'Ń': 'N', 'Ó': 'O', 'Ś': 'S', 'Ź': 'Z', 'Ż': 'Z' };
  function cleanName(t) {
    let s = String(t).replace(/[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/g, (ch) => PL[ch]).replace(/\s+/g, '_').replace(/[^A-Za-z0-9_]/g, '');
    if (/^[0-9]/.test(s)) s = '_' + s;
    return s || null;
  }
  function cleanParams(t) {
    return String(t).split(',').map((p) => cleanName(p.trim()) || '').filter(Boolean).join(', ');
  }
  Blockly.Extensions.register('py_names', function () {
    ['VAR', 'NAME', 'LIST'].forEach((f) => { const fld = this.getField(f); if (fld) fld.setValidator(cleanName); });
    const p = this.getField('PARAMS'); if (p) p.setValidator(cleanParams);
  });

  const V = (name) => ({ type: 'input_value', name });
  const F = (name, text) => ({ type: 'field_input', name, text });
  const S = (name) => ({ type: 'input_statement', name });
  const DD = (name, opts) => ({ type: 'field_dropdown', name, options: opts.map((o) => Array.isArray(o) ? o : [o, o]) });
  const stmt = { previousStatement: null, nextStatement: null };

  // ---------- Definicje klocków ----------
  Blockly.common.defineBlocksWithJsonArray([
    // Wypisywanie
    { type: 'py_print', message0: 'print( %1 )', args0: [V('VALUE')], inputsInline: true, ...stmt, colour: C.out, tooltip: 'Wypisuje wartość na ekranie (w konsoli).' },
    { type: 'py_print2', message0: 'print( %1 , %2 )', args0: [V('A'), V('B')], inputsInline: true, ...stmt, colour: C.out, tooltip: 'Wypisuje dwie wartości w jednej linii, oddzielone spacją.' },
    { type: 'py_print3', message0: 'print( %1 , %2 , %3 )', args0: [V('A'), V('B'), V('C')], inputsInline: true, ...stmt, colour: C.out, tooltip: 'Wypisuje trzy wartości w jednej linii, oddzielone spacjami.' },
    { type: 'py_comment', message0: '# %1', args0: [F('TEXT', 'komentarz')], ...stmt, colour: '#9AA5B1', tooltip: 'Komentarz – notatka dla człowieka. Python go pomija.' },

    // Wartości
    { type: 'py_num', message0: '%1', args0: [{ type: 'field_number', name: 'NUM', value: 0 }], output: null, colour: C.val, tooltip: 'Liczba.' },
    { type: 'py_text', message0: '" %1 "', args0: [F('TEXT', 'tekst')], output: null, colour: C.val, tooltip: 'Tekst (napis). W Pythonie zapisujemy go w cudzysłowie.' },
    { type: 'py_bool', message0: '%1', args0: [DD('BOOL', ['True', 'False'])], output: null, colour: C.logic, tooltip: 'Wartość logiczna: True (prawda) lub False (fałsz).' },

    // Zmienne
    { type: 'py_set', message0: '%1 = %2', args0: [F('VAR', 'a'), V('VALUE')], inputsInline: true, ...stmt, colour: C.vars, extensions: ['py_names'], tooltip: 'Przypisanie: zapisuje wartość w zmiennej.' },
    { type: 'py_change', message0: '%1 %2 %3', args0: [F('VAR', 'a'), DD('OP', ['+=', '-=', '*=', '/=', '//=', '%=']), V('VALUE')], inputsInline: true, ...stmt, colour: C.vars, extensions: ['py_names'], tooltip: 'Zmienia wartość zmiennej, np. a += 1 zwiększa a o 1.' },
    { type: 'py_get', message0: '%1', args0: [F('VAR', 'a')], output: null, colour: C.vars, extensions: ['py_names'], tooltip: 'Odczytuje wartość zmiennej.' },

    // Wejście i konwersje
    { type: 'py_input', message0: 'input( " %1 " )', args0: [F('PROMPT', 'Podaj tekst: ')], output: null, colour: C.inp, tooltip: 'Wczytuje tekst wpisany przez użytkownika.' },
    { type: 'py_input_int', message0: 'int( input( " %1 " ) )', args0: [F('PROMPT', 'Podaj liczbę: ')], output: null, colour: C.inp, tooltip: 'Wczytuje liczbę całkowitą wpisaną przez użytkownika.' },
    { type: 'py_int', message0: 'int( %1 )', args0: [V('VALUE')], inputsInline: true, output: null, colour: C.inp, tooltip: 'Zamienia wartość na liczbę całkowitą.' },
    { type: 'py_str', message0: 'str( %1 )', args0: [V('VALUE')], inputsInline: true, output: null, colour: C.inp, tooltip: 'Zamienia wartość na tekst.' },

    // Matematyka
    { type: 'py_arith', message0: '%1 %2 %3', args0: [V('A'), DD('OP', ['+', '-', '*', '/', '//', '%', '**']), V('B')], inputsInline: true, output: null, colour: C.math, tooltip: '+ dodawanie, - odejmowanie, * mnożenie, / dzielenie, // dzielenie całkowite, % reszta z dzielenia, ** potęga.' },
    { type: 'py_randint', message0: 'random.randint( %1 , %2 )', args0: [V('A'), V('B')], inputsInline: true, output: null, colour: C.math, tooltip: 'Losowa liczba całkowita z przedziału od A do B (włącznie).' },

    // Logika
    { type: 'py_compare', message0: '%1 %2 %3', args0: [V('A'), DD('OP', ['==', '!=', '<', '>', '<=', '>=']), V('B')], inputsInline: true, output: null, colour: C.logic, tooltip: 'Porównanie. Wynik to True albo False.' },
    { type: 'py_logic', message0: '%1 %2 %3', args0: [V('A'), DD('OP', ['and', 'or']), V('B')], inputsInline: true, output: null, colour: C.logic, tooltip: 'and – oba warunki prawdziwe; or – przynajmniej jeden prawdziwy.' },
    { type: 'py_not', message0: 'not %1', args0: [V('A')], inputsInline: true, output: null, colour: C.logic, tooltip: 'Zaprzeczenie warunku.' },

    // Warunki
    { type: 'py_if', message0: 'if %1 :', args0: [V('COND')], message1: '%1', args1: [S('DO')], ...stmt, colour: C.cond, tooltip: 'Jeżeli warunek jest prawdziwy, wykonaj instrukcje w środku.' },
    { type: 'py_if_else', message0: 'if %1 :', args0: [V('COND')], message1: '%1', args1: [S('DO')], message2: 'else :', message3: '%1', args3: [S('ELSE')], ...stmt, colour: C.cond, tooltip: 'Jeżeli warunek prawdziwy – pierwszy blok, w przeciwnym razie – drugi.' },
    { type: 'py_if_elif_else', message0: 'if %1 :', args0: [V('COND')], message1: '%1', args1: [S('DO')], message2: 'elif %1 :', args2: [V('COND2')], message3: '%1', args3: [S('DO2')], message4: 'else :', message5: '%1', args5: [S('ELSE')], ...stmt, colour: C.cond, tooltip: 'Sprawdza kolejne warunki; wykonuje blok pierwszego prawdziwego.' },

    // Pętle
    { type: 'py_for_range', message0: 'for %1 in range( %2 ) :', args0: [F('VAR', 'i'), V('N')], inputsInline: true, message1: '%1', args1: [S('DO')], ...stmt, colour: C.loop, extensions: ['py_names'], tooltip: 'Powtarza instrukcje N razy (i = 0, 1, …, N-1).' },
    { type: 'py_for_range2', message0: 'for %1 in range( %2 , %3 ) :', args0: [F('VAR', 'i'), V('FROM'), V('TO')], inputsInline: true, message1: '%1', args1: [S('DO')], ...stmt, colour: C.loop, extensions: ['py_names'], tooltip: 'i przyjmuje wartości od A do B-1.' },
    { type: 'py_for_range3', message0: 'for %1 in range( %2 , %3 , %4 ) :', args0: [F('VAR', 'i'), V('FROM'), V('TO'), V('STEP')], inputsInline: true, message1: '%1', args1: [S('DO')], ...stmt, colour: C.loop, extensions: ['py_names'], tooltip: 'i od A do B-1, co krok.' },
    { type: 'py_for_each', message0: 'for %1 in %2 :', args0: [F('VAR', 'x'), V('LIST')], inputsInline: true, message1: '%1', args1: [S('DO')], ...stmt, colour: C.loop, extensions: ['py_names'], tooltip: 'Przechodzi po kolei przez wszystkie elementy listy.' },
    { type: 'py_while', message0: 'while %1 :', args0: [V('COND')], message1: '%1', args1: [S('DO')], ...stmt, colour: C.loop, tooltip: 'Powtarza instrukcje, dopóki warunek jest prawdziwy.' },
    { type: 'py_break', message0: 'break', previousStatement: null, colour: C.loop, tooltip: 'Przerywa pętlę.' },

    // Funkcje
    { type: 'py_def', message0: 'def %1 ( %2 ) :', args0: [F('NAME', 'moja_funkcja'), F('PARAMS', 'a, b')], message1: '%1', args1: [S('DO')], colour: C.func, extensions: ['py_names'], tooltip: 'Definicja funkcji. Kod w środku wykona się po wywołaniu funkcji.' },
    { type: 'py_return', message0: 'return %1', args0: [V('VALUE')], inputsInline: true, previousStatement: null, colour: C.func, tooltip: 'Zwraca wynik funkcji i kończy jej działanie.' },
    { type: 'py_call', message0: '%1 ( %2 )', args0: [F('NAME', 'moja_funkcja'), F('ARGS', '')], ...stmt, colour: C.func, extensions: ['py_names'], tooltip: 'Wywołanie funkcji (argumenty oddziel przecinkami).' },
    { type: 'py_call_expr', message0: '%1 ( %2 )', args0: [F('NAME', 'moja_funkcja'), F('ARGS', '')], output: null, colour: C.func, extensions: ['py_names'], tooltip: 'Wynik funkcji – można go zapisać w zmiennej lub wypisać.' },

    // Listy
    { type: 'py_list', message0: '[ %1 ]', args0: [F('ITEMS', '5, 3, 8, 1')], output: null, colour: C.list, tooltip: 'Lista – elementy oddziel przecinkami.' },
    { type: 'py_list_empty', message0: '[ ]', output: null, colour: C.list, tooltip: 'Pusta lista.' },
    { type: 'py_list_zeros', message0: '[0] * %1', args0: [V('N')], inputsInline: true, output: null, colour: C.list, tooltip: 'Lista złożona z N zer.' },
    { type: 'py_list_get', message0: '%1 [ %2 ]', args0: [F('LIST', 'lista'), V('INDEX')], inputsInline: true, output: null, colour: C.list, extensions: ['py_names'], tooltip: 'Element listy o podanym indeksie (liczymy od 0).' },
    { type: 'py_list_set', message0: '%1 [ %2 ] = %3', args0: [F('LIST', 'lista'), V('INDEX'), V('VALUE')], inputsInline: true, ...stmt, colour: C.list, extensions: ['py_names'], tooltip: 'Zmienia element listy o podanym indeksie.' },
    { type: 'py_list_change', message0: '%1 [ %2 ] %3 %4', args0: [F('LIST', 'lista'), V('INDEX'), DD('OP', ['+=', '-=']), V('VALUE')], inputsInline: true, ...stmt, colour: C.list, extensions: ['py_names'], tooltip: 'Zwiększa / zmniejsza element listy.' },
    { type: 'py_list_append', message0: '%1 .append( %2 )', args0: [F('LIST', 'lista'), V('VALUE')], inputsInline: true, ...stmt, colour: C.list, extensions: ['py_names'], tooltip: 'Dodaje element na koniec listy.' },
    { type: 'py_list_sort', message0: '%1 .sort()', args0: [F('LIST', 'lista')], ...stmt, colour: C.list, extensions: ['py_names'], tooltip: 'Sortuje listę rosnąco.' },
    { type: 'py_list_swap', message0: 'zamień w %1 : [ %2 ] ⇄ [ %3 ]', args0: [F('LIST', 'lista'), V('I'), V('J')], inputsInline: true, ...stmt, colour: C.list, extensions: ['py_names'], tooltip: 'Zamienia miejscami dwa elementy listy.' },
    { type: 'py_func', message0: '%1 ( %2 )', args0: [DD('FUNC', ['len', 'sum', 'min', 'max', 'abs', 'sorted', 'round', 'ord', 'chr', 'bin', 'hex']), V('VALUE')], inputsInline: true, output: null, colour: C.list, tooltip: 'Wbudowane funkcje Pythona: len – długość, sum – suma, min, max, abs – wartość bezwzględna, sorted – posortowana kopia, round – zaokrąglenie, ord – kod znaku, chr – znak o kodzie, bin / hex – zapis dwójkowy / szesnastkowy.' },
    { type: 'py_in', message0: '%1 in %2', args0: [V('A'), V('B')], inputsInline: true, output: null, colour: C.logic, tooltip: 'Czy element występuje w liście? (True/False)' },

    // Zaawansowane
    { type: 'py_raw', message0: '%1', args0: [F('CODE', 'kod Pythona')], ...stmt, colour: C.adv, tooltip: 'Dowolna instrukcja wpisana ręcznie.' },
    { type: 'py_raw_expr', message0: '%1', args0: [F('CODE', 'wyrażenie')], output: null, colour: C.adv, tooltip: 'Dowolne wyrażenie wpisane ręcznie.' },
    // Grafika żółwia (moduł turtle)
    { type: 'py_t_move', message0: '🐢 turtle.%1 ( %2 )', args0: [DD('DIR', [['forward', 'forward'], ['backward', 'backward']]), V('VALUE')], inputsInline: true, ...stmt, colour: C.turtle, tooltip: 'Żółw idzie do przodu (forward) albo do tyłu (backward) o podaną liczbę kroków (pikseli).' },
    { type: 'py_t_turn', message0: '🐢 turtle.%1 ( %2 )', args0: [DD('DIR', [['left', 'left'], ['right', 'right']]), V('VALUE')], inputsInline: true, ...stmt, colour: C.turtle, tooltip: 'Żółw obraca się w lewo (left) albo w prawo (right) o podany kąt w stopniach.' },
    { type: 'py_t_pen', message0: '🐢 turtle.%1 ()', args0: [DD('PEN', [['penup', 'penup'], ['pendown', 'pendown'], ['begin_fill', 'begin_fill'], ['end_fill', 'end_fill'], ['hideturtle', 'hideturtle'], ['home', 'home']])], ...stmt, colour: C.turtle, tooltip: 'penup – podnieś pisak (idzie bez rysowania), pendown – opuść pisak, begin_fill / end_fill – wypełnij kolorem narysowany kształt, hideturtle – ukryj żółwia, home – wróć na środek.' },
    { type: 'py_t_color', message0: '🐢 turtle.%1 ( %2 )', args0: [DD('WHAT', [['color', 'color'], ['fillcolor', 'fillcolor'], ['bgcolor', 'bgcolor']]), V('VALUE')], inputsInline: true, ...stmt, colour: C.turtle, tooltip: 'color – kolor linii, fillcolor – kolor wypełnienia, bgcolor – kolor tła. Kolory po angielsku: "red", "blue", "green", "orange"…' },
    { type: 'py_t_set', message0: '🐢 turtle.%1 ( %2 )', args0: [DD('WHAT', [['pensize', 'pensize'], ['speed', 'speed'], ['circle', 'circle'], ['dot', 'dot'], ['setheading', 'setheading']]), V('VALUE')], inputsInline: true, ...stmt, colour: C.turtle, tooltip: 'pensize – grubość linii, speed – szybkość (1 wolno … 10 szybko, 0 najszybciej), circle – okrąg o promieniu, dot – kropka o średnicy, setheading – kierunek (0 prawo, 90 góra).' },
    { type: 'py_t_goto', message0: '🐢 turtle.goto( %1 , %2 )', args0: [V('X'), V('Y')], inputsInline: true, ...stmt, colour: C.turtle, tooltip: 'Przenosi żółwia do punktu (x, y). Środek ekranu to (0, 0).' }
  ]);

  // ---------- Generator Pythona ----------
  const q = (s) => '"' + String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
  const val = (b, name, order) => gen.valueToCode(b, name, order === undefined ? Order.NONE : order) || '0';
  const body = (b, name) => gen.statementToCode(b, name) || gen.INDENT + 'pass\n';
  const fg = gen.forBlock;
  const OP_ORDER = { '+': Order.ADDITIVE, '-': Order.ADDITIVE, '*': Order.MULTIPLICATIVE, '/': Order.MULTIPLICATIVE, '//': Order.MULTIPLICATIVE, '%': Order.MULTIPLICATIVE, '**': Order.EXPONENTIATION };

  fg.py_print = (b) => 'print(' + (gen.valueToCode(b, 'VALUE', Order.NONE) || '') + ')\n';
  fg.py_print2 = (b) => 'print(' + val(b, 'A') + ', ' + val(b, 'B') + ')\n';
  fg.py_print3 = (b) => 'print(' + val(b, 'A') + ', ' + val(b, 'B') + ', ' + val(b, 'C') + ')\n';
  fg.py_comment = (b) => '# ' + b.getFieldValue('TEXT') + '\n';
  fg.py_num = (b) => { const n = Number(b.getFieldValue('NUM')); return [String(n), n < 0 ? Order.UNARY_SIGN : Order.ATOMIC]; };
  fg.py_text = (b) => [q(b.getFieldValue('TEXT')), Order.ATOMIC];
  fg.py_bool = (b) => [b.getFieldValue('BOOL'), Order.ATOMIC];
  fg.py_set = (b) => b.getFieldValue('VAR') + ' = ' + val(b, 'VALUE') + '\n';
  fg.py_change = (b) => b.getFieldValue('VAR') + ' ' + b.getFieldValue('OP') + ' ' + val(b, 'VALUE') + '\n';
  fg.py_get = (b) => [b.getFieldValue('VAR'), Order.ATOMIC];
  fg.py_input = (b) => ['input(' + (b.getFieldValue('PROMPT') ? q(b.getFieldValue('PROMPT')) : '') + ')', Order.FUNCTION_CALL];
  fg.py_input_int = (b) => ['int(input(' + (b.getFieldValue('PROMPT') ? q(b.getFieldValue('PROMPT')) : '') + '))', Order.FUNCTION_CALL];
  fg.py_int = (b) => ['int(' + val(b, 'VALUE') + ')', Order.FUNCTION_CALL];
  fg.py_str = (b) => ['str(' + val(b, 'VALUE') + ')', Order.FUNCTION_CALL];
  fg.py_arith = (b) => {
    const op = b.getFieldValue('OP'); const o = OP_ORDER[op];
    // potęgowanie jest prawostronnie łączne – lewy argument mocniej nawiasujemy
    const left = val(b, 'A', op === '**' ? Order.UNARY_SIGN : o);
    const right = val(b, 'B', o - 0.01);
    return [left + ' ' + op + ' ' + right, o];
  };
  fg.py_randint = (b) => { gen.definitions_['import_random'] = 'import random'; return ['random.randint(' + val(b, 'A') + ', ' + val(b, 'B') + ')', Order.FUNCTION_CALL]; };
  fg.py_compare = (b) => [val(b, 'A', Order.RELATIONAL) + ' ' + b.getFieldValue('OP') + ' ' + val(b, 'B', Order.RELATIONAL - 0.01), Order.RELATIONAL];
  fg.py_logic = (b) => { const op = b.getFieldValue('OP'); const o = op === 'and' ? Order.LOGICAL_AND : Order.LOGICAL_OR; return [(gen.valueToCode(b, 'A', o) || 'False') + ' ' + op + ' ' + (gen.valueToCode(b, 'B', o) || 'False'), o]; };
  fg.py_not = (b) => ['not ' + (gen.valueToCode(b, 'A', Order.LOGICAL_NOT) || 'True'), Order.LOGICAL_NOT];
  fg.py_if = (b) => 'if ' + (gen.valueToCode(b, 'COND', Order.NONE) || 'False') + ':\n' + body(b, 'DO');
  fg.py_if_else = (b) => fg.py_if(b) + 'else:\n' + body(b, 'ELSE');
  fg.py_if_elif_else = (b) => fg.py_if(b) + 'elif ' + (gen.valueToCode(b, 'COND2', Order.NONE) || 'False') + ':\n' + body(b, 'DO2') + 'else:\n' + body(b, 'ELSE');
  fg.py_for_range = (b) => 'for ' + b.getFieldValue('VAR') + ' in range(' + val(b, 'N') + '):\n' + body(b, 'DO');
  fg.py_for_range2 = (b) => 'for ' + b.getFieldValue('VAR') + ' in range(' + val(b, 'FROM') + ', ' + val(b, 'TO') + '):\n' + body(b, 'DO');
  fg.py_for_range3 = (b) => 'for ' + b.getFieldValue('VAR') + ' in range(' + val(b, 'FROM') + ', ' + val(b, 'TO') + ', ' + (gen.valueToCode(b, 'STEP', Order.NONE) || '1') + '):\n' + body(b, 'DO');
  fg.py_for_each = (b) => 'for ' + b.getFieldValue('VAR') + ' in ' + (gen.valueToCode(b, 'LIST', Order.NONE) || '[]') + ':\n' + body(b, 'DO');
  fg.py_while = (b) => 'while ' + (gen.valueToCode(b, 'COND', Order.NONE) || 'False') + ':\n' + body(b, 'DO');
  fg.py_break = () => 'break\n';
  fg.py_def = (b) => 'def ' + b.getFieldValue('NAME') + '(' + b.getFieldValue('PARAMS') + '):\n' + body(b, 'DO') + '\n';
  fg.py_return = (b) => 'return' + (gen.valueToCode(b, 'VALUE', Order.NONE) ? ' ' + gen.valueToCode(b, 'VALUE', Order.NONE) : '') + '\n';
  fg.py_call = (b) => b.getFieldValue('NAME') + '(' + b.getFieldValue('ARGS') + ')\n';
  fg.py_call_expr = (b) => [b.getFieldValue('NAME') + '(' + b.getFieldValue('ARGS') + ')', Order.FUNCTION_CALL];
  fg.py_list = (b) => ['[' + b.getFieldValue('ITEMS').split(',').map((s) => s.trim()).filter((s) => s !== '').join(', ') + ']', Order.ATOMIC];
  fg.py_list_empty = () => ['[]', Order.ATOMIC];
  fg.py_list_zeros = (b) => ['[0] * ' + val(b, 'N', Order.MULTIPLICATIVE - 0.01), Order.MULTIPLICATIVE];
  fg.py_list_get = (b) => [b.getFieldValue('LIST') + '[' + val(b, 'INDEX') + ']', Order.MEMBER];
  fg.py_list_set = (b) => b.getFieldValue('LIST') + '[' + val(b, 'INDEX') + '] = ' + val(b, 'VALUE') + '\n';
  fg.py_list_change = (b) => b.getFieldValue('LIST') + '[' + val(b, 'INDEX') + '] ' + b.getFieldValue('OP') + ' ' + val(b, 'VALUE') + '\n';
  fg.py_list_append = (b) => b.getFieldValue('LIST') + '.append(' + val(b, 'VALUE') + ')\n';
  fg.py_list_sort = (b) => b.getFieldValue('LIST') + '.sort()\n';
  fg.py_list_swap = (b) => {
    const l = b.getFieldValue('LIST'), i = val(b, 'I'), j = val(b, 'J');
    return `${l}[${i}], ${l}[${j}] = ${l}[${j}], ${l}[${i}]\n`;
  };
  fg.py_func = (b) => [b.getFieldValue('FUNC') + '(' + (gen.valueToCode(b, 'VALUE', Order.NONE) || '') + ')', Order.FUNCTION_CALL];
  fg.py_in = (b) => [val(b, 'A', Order.RELATIONAL) + ' in ' + (gen.valueToCode(b, 'B', Order.RELATIONAL) || '[]'), Order.RELATIONAL];
  fg.py_raw = (b) => b.getFieldValue('CODE') + '\n';
  fg.py_raw_expr = (b) => [b.getFieldValue('CODE'), Order.NONE];
  const tImp = () => { gen.definitions_['import_turtle'] = 'import turtle'; };
  const tArg = (b, n, d) => gen.valueToCode(b, n, Order.NONE) || d;
  fg.py_t_move = (b) => { tImp(); return 'turtle.' + b.getFieldValue('DIR') + '(' + tArg(b, 'VALUE', '100') + ')\n'; };
  fg.py_t_turn = (b) => { tImp(); return 'turtle.' + b.getFieldValue('DIR') + '(' + tArg(b, 'VALUE', '90') + ')\n'; };
  fg.py_t_pen = (b) => { tImp(); return 'turtle.' + b.getFieldValue('PEN') + '()\n'; };
  fg.py_t_color = (b) => { tImp(); return 'turtle.' + b.getFieldValue('WHAT') + '(' + tArg(b, 'VALUE', '"black"') + ')\n'; };
  fg.py_t_set = (b) => { tImp(); return 'turtle.' + b.getFieldValue('WHAT') + '(' + tArg(b, 'VALUE', '1') + ')\n'; };
  fg.py_t_goto = (b) => { tImp(); return 'turtle.goto(' + tArg(b, 'X', '0') + ', ' + tArg(b, 'Y', '0') + ')\n'; };

  // =========================================================
  //  WYJAŚNIENIA
  // =========================================================
  const MARK = '#@@';
  const code = (b, name) => gen.valueToCode(b, name, Order.NONE) || '…';
  const child = (b, name) => b.getInputTargetBlock(name);
  const isNum = (s) => /^-?\d+$/.test(String(s).trim());
  const listVals = (from, to, step) => {
    const out = []; if (step === 0) return out;
    for (let k = from; step > 0 ? k < to : k > to; k += step) { out.push(k); if (out.length > 200) break; }
    return out;
  };
  const showVals = (arr) => arr.length === 0 ? '(żadnych – pętla nie wykona się ani razu)' : arr.length <= 12 ? arr.join(', ') : arr.slice(0, 5).join(', ') + ', …, ' + arr[arr.length - 1];
  const OPS_DESC = {
    '%': '% to reszta z dzielenia', '//': '// to dzielenie całkowite (wynik bez części ułamkowej)',
    '**': '** to potęgowanie', '/': '/ to zwykłe dzielenie (wynik może być ułamkiem)'
  };

  // Opis wartości (wyrażenia) słowami
  function describe(b) {
    if (!b) return 'pustą wartość';
    const c = (n) => code(b, n);
    switch (b.type) {
      case 'py_num': return 'liczbę ' + b.getFieldValue('NUM');
      case 'py_text': return 'tekst „' + b.getFieldValue('TEXT') + '”';
      case 'py_bool': return b.getFieldValue('BOOL') === 'True' ? 'wartość True (prawda)' : 'wartość False (fałsz)';
      case 'py_get': return 'wartość zmiennej ' + b.getFieldValue('VAR');
      case 'py_input': return 'tekst wpisany przez użytkownika';
      case 'py_input_int': return 'liczbę całkowitą wpisaną przez użytkownika';
      case 'py_int': return c('VALUE') + ' zamienione na liczbę całkowitą';
      case 'py_str': return c('VALUE') + ' zamienione na tekst';
      case 'py_arith': {
        const op = b.getFieldValue('OP'); const h = OPS_DESC[op];
        return 'wynik działania ' + gen.blockToCode(b)[0] + (h ? ' (' + h + ')' : '');
      }
      case 'py_randint': return 'losową liczbę całkowitą od ' + c('A') + ' do ' + c('B');
      case 'py_compare': case 'py_logic': case 'py_not': return 'wynik sprawdzenia: ' + cond(b) + ' (True albo False)';
      case 'py_list_get': return 'element listy ' + b.getFieldValue('LIST') + ' o indeksie ' + c('INDEX');
      case 'py_list': return 'listę ' + gen.blockToCode(b)[0];
      case 'py_list_empty': return 'pustą listę';
      case 'py_call_expr': return 'wynik zwrócony przez funkcję ' + b.getFieldValue('NAME') + '(' + b.getFieldValue('ARGS') + ')';
      case 'py_in': return 'informację, czy ' + c('A') + ' występuje w ' + c('B');
      case 'py_func': {
        const f = b.getFieldValue('FUNC'), x = c('VALUE');
        return ({ len: 'długość (liczbę elementów) ' + x, sum: 'sumę elementów ' + x, min: 'najmniejszy element ' + x, max: 'największy element ' + x,
          abs: 'wartość bezwzględną ' + x, sorted: 'posortowaną rosnąco kopię ' + x, round: x + ' zaokrąglone do całości',
          ord: 'kod znaku ' + x + ' (np. ord("a") = 97)', chr: 'znak o kodzie ' + x + ' (np. chr(97) = "a")', bin: 'zapis dwójkowy liczby ' + x, hex: 'zapis szesnastkowy liczby ' + x })[f];
      }
      default: return 'wartość ' + gen.blockToCode(b)[0];
    }
  }

  // Opis warunku słowami
  const CMP = { '==': 'jest równe', '!=': 'jest różne od', '<': 'jest mniejsze od', '>': 'jest większe od', '<=': 'jest mniejsze lub równe', '>=': 'jest większe lub równe' };
  function cond(b) {
    if (!b) return 'brak warunku (wstaw warunek!)';
    if (b.type === 'py_compare') {
      const a = child(b, 'A'), op = b.getFieldValue('OP'), right = code(b, 'B');
      if (a && a.type === 'py_arith' && a.getFieldValue('OP') === '%' && right === '0' && op === '==') return 'czy ' + code(a, 'A') + ' dzieli się przez ' + code(a, 'B') + ' bez reszty';
      if (a && a.type === 'py_arith' && a.getFieldValue('OP') === '%' && right === '0' && op === '!=') return 'czy ' + code(a, 'A') + ' NIE dzieli się przez ' + code(a, 'B') + ' bez reszty';
      return 'czy ' + code(b, 'A') + ' ' + CMP[op] + ' ' + right;
    }
    if (b.type === 'py_logic') return b.getFieldValue('OP') === 'and'
      ? '(' + cond(child(b, 'A')) + ') ORAZ (' + cond(child(b, 'B')) + ') – oba muszą być prawdziwe'
      : '(' + cond(child(b, 'A')) + ') LUB (' + cond(child(b, 'B')) + ') – wystarczy jeden';
    if (b.type === 'py_not') return 'NIEPRAWDA, że ' + cond(child(b, 'A')).replace(/^czy /, '');
    if (b.type === 'py_bool') return b.getFieldValue('BOOL') === 'True' ? 'True – zawsze prawda' : 'False – zawsze fałsz';
    if (b.type === 'py_in') return 'czy ' + code(b, 'A') + ' występuje w ' + code(b, 'B');
    return 'czy „' + gen.blockToCode(b)[0] + '” jest prawdą';
  }

  function rangeText(b, kind) {
    const v = b.getFieldValue('VAR');
    if (kind === 1) {
      const n = code(b, 'N');
      if (isNum(n)) return `Pętla for powtórzy wcięte instrukcje ${n} razy. Zmienna ${v} przyjmie kolejno wartości: ${showVals(listVals(0, +n, 1))}. Uwaga: range(${n}) liczy od 0 do ${+n - 1}.`;
      return `Pętla for powtórzy wcięte instrukcje tyle razy, ile wynosi ${n}. Zmienna ${v} przyjmuje wartości od 0 do ${n} − 1.`;
    }
    const a = code(b, 'FROM'), z = code(b, 'TO'), s = kind === 3 ? code(b, 'STEP') : '1';
    if (isNum(a) && isNum(z) && isNum(s)) {
      return `Pętla for: zmienna ${v} przyjmuje kolejno wartości ${showVals(listVals(+a, +z, +s))}` + (kind === 3 ? ` (start ${a}, krok ${s}).` : '.') + ` Koniec zakresu (${z}) nie jest wliczany.`;
    }
    return `Pętla for: zmienna ${v} przyjmuje kolejno wartości od ${a} do ${z} − 1` + (kind === 3 ? `, co ${s}` : '') + `. Koniec zakresu nie jest wliczany.`;
  }

  const refersTo = (expr, name) => new RegExp('(^|[^A-Za-z0-9_])' + name + '([^A-Za-z0-9_]|$)').test(expr.replace(/"(?:[^"\\]|\\.)*"/g, ''));

  const EXPLAIN = {
    py_print: (b) => {
      const c = child(b, 'VALUE');
      if (!c) return 'Wypisuje pustą linię (odstęp).';
      if (c.type === 'py_text') return `Wypisuje na ekranie tekst „${c.getFieldValue('TEXT')}”. Napis w cudzysłowie Python pokazuje dokładnie tak, jak go zapisano.`;
      return 'Wypisuje na ekranie ' + describe(c) + '.';
    },
    py_print2: (b) => `Wypisuje w jednej linii: ${describe(child(b, 'A'))} oraz ${describe(child(b, 'B'))}. Przecinek w print() oddziela elementy – Python wstawi między nie spację.`,
    py_print3: (b) => `Wypisuje w jednej linii trzy elementy: ${describe(child(b, 'A'))}, ${describe(child(b, 'B'))} i ${describe(child(b, 'C'))} (oddzielone spacjami).`,
    py_comment: () => 'Komentarz – wszystko po znaku # to notatka dla człowieka. Python tę linię pomija.',
    py_t_move: (b) => `Żółw idzie ${b.getFieldValue('DIR') === 'forward' ? 'do przodu' : 'do tyłu'} o ${code(b, 'VALUE') || 100} kroków (pikseli). Jeśli pisak jest opuszczony – rysuje linię.`,
    py_t_turn: (b) => `Żółw obraca się w ${b.getFieldValue('DIR') === 'left' ? 'lewo' : 'prawo'} o ${code(b, 'VALUE') || 90}°. Sam obrót niczego nie rysuje – zmienia tylko kierunek.`,
    py_t_pen: (b) => ({ penup: 'Podnosi pisak – żółw będzie się poruszał bez rysowania.', pendown: 'Opuszcza pisak – od teraz ruch żółwia zostawia ślad.', begin_fill: 'Zaczyna kształt do wypełnienia kolorem (koniec: end_fill).', end_fill: 'Kończy kształt i wypełnia go kolorem ustawionym przez fillcolor.', hideturtle: 'Ukrywa żółwia – widać tylko rysunek.', home: 'Żółw wraca na środek (0, 0) i patrzy w prawo.' })[b.getFieldValue('PEN')],
    py_t_color: (b) => ({ color: 'Ustawia kolor linii na ', fillcolor: 'Ustawia kolor wypełnienia na ', bgcolor: 'Ustawia kolor tła na ' })[b.getFieldValue('WHAT')] + (code(b, 'VALUE') || '"black"') + '.',
    py_t_set: (b) => { const x = code(b, 'VALUE') || 1; return ({ pensize: `Ustawia grubość linii na ${x}.`, speed: `Ustawia szybkość żółwia na ${x} (1 – wolno, 10 – szybko, 0 – najszybciej).`, circle: `Rysuje okrąg o promieniu ${x}. Środek okręgu leży po lewej stronie żółwia.`, dot: `Stawia kropkę o średnicy ${x}.`, setheading: `Ustawia kierunek żółwia na ${x}° (0 – w prawo, 90 – w górę, 180 – w lewo, 270 – w dół).` })[b.getFieldValue('WHAT')]; },
    py_t_goto: (b) => `Przenosi żółwia do punktu (${code(b, 'X') || 0}, ${code(b, 'Y') || 0}). Środek płótna to (0, 0); jeśli pisak jest opuszczony – rysuje linię.`,
    py_set: (b) => {
      const v = b.getFieldValue('VAR'), c = child(b, 'VALUE');
      if (!c) return `Zmienna ${v} – brakuje wartości do zapisania.`;
      switch (c.type) {
        case 'py_input': return `Wyświetla pytanie „${c.getFieldValue('PROMPT').trim()}”, czeka, aż użytkownik coś wpisze i naciśnie Enter, a odpowiedź (jako tekst) zapisuje w zmiennej ${v}.`;
        case 'py_input_int': return `Wyświetla pytanie „${c.getFieldValue('PROMPT').trim()}”, wczytuje odpowiedź, zamienia ją na liczbę całkowitą – int() – i zapisuje w zmiennej ${v}. Dzięki int() można na niej liczyć.`;
        case 'py_list': { const n = gen.blockToCode(c)[0]; const cnt = n === '[]' ? 0 : n.split(',').length; return `Tworzy listę ${v} z elementami ${n} (${cnt} el.). Pierwszy element ma indeks 0, ostatni – ${cnt - 1}.`; }
        case 'py_list_empty': return `Tworzy pustą listę ${v}. Elementy można dodawać później, np. przez ${v}.append(…).`;
        case 'py_list_zeros': return `Tworzy listę ${v} złożoną z ${code(c, 'N')} zer. Taka lista świetnie nadaje się na liczniki.`;
      }
      const expr = code(b, 'VALUE');
      if (refersTo(expr, v)) return `Oblicza ${expr}, używając obecnej wartości ${v}, i wynik zapisuje z powrotem w ${v} (stara wartość zostaje zastąpiona).`;
      return `Zapisuje w zmiennej ${v} ${describe(c)}. Jeśli zmiennej ${v} jeszcze nie było, Python ją tworzy; jeśli była – zastępuje starą wartość.`;
    },
    py_change: (b) => {
      const v = b.getFieldValue('VAR'), op = b.getFieldValue('OP'), x = code(b, 'VALUE');
      const t = { '+=': `Zwiększa ${v} o ${x}`, '-=': `Zmniejsza ${v} o ${x}`, '*=': `Mnoży ${v} przez ${x}`, '/=': `Dzieli ${v} przez ${x}`, '//=': `Dzieli całkowicie ${v} przez ${x}`, '%=': `Zapisuje w ${v} resztę z dzielenia ${v} przez ${x}` }[op];
      return `${t}. To skrót od: ${v} = ${v} ${op.slice(0, -1)} ${x}.`;
    },
    py_if: (b) => `Instrukcja warunkowa: sprawdza, ${cond(child(b, 'COND')).replace(/^czy/, 'czy')}. Jeśli TAK (True) – wykona wcięte instrukcje poniżej. Jeśli NIE – pominie je.`,
    py_if_else: (b) => `Instrukcja warunkowa: sprawdza, ${cond(child(b, 'COND'))}. Jeśli TAK – wykona pierwszy blok wciętych instrukcji, jeśli NIE – blok po else.`,
    py_if_elif_else: (b) => `Instrukcja warunkowa z kilkoma przypadkami. Najpierw sprawdza, ${cond(child(b, 'COND'))}. Jeśli TAK – wykona pierwszy blok i pominie resztę.`,
    py_for_range: (b) => rangeText(b, 1),
    py_for_range2: (b) => rangeText(b, 2),
    py_for_range3: (b) => rangeText(b, 3),
    py_for_each: (b) => `Pętla przechodzi po kolei przez wszystkie elementy ${code(b, 'LIST')}. W każdym obrocie zmienna ${b.getFieldValue('VAR')} to kolejny element.`,
    py_while: (b) => `Pętla while powtarza wcięte instrukcje, DOPÓKI ${cond(child(b, 'COND')).replace(/^czy /, '')}. Coś w środku pętli musi ten warunek kiedyś zmienić – inaczej pętla będzie się kręcić w nieskończoność.`,
    py_break: () => 'break natychmiast przerywa najbliższą pętlę – program przechodzi do instrukcji po pętli.',
    py_def: (b) => {
      const p = b.getFieldValue('PARAMS');
      return `Definiuje (tworzy) funkcję ${b.getFieldValue('NAME')} ` + (p ? `z parametrami: ${p}. Parametry to „pudełka” na wartości podane przy wywołaniu.` : 'bez parametrów.') + ' Wcięty kod wykona się dopiero wtedy, gdy ktoś funkcję wywoła.';
    },
    py_return: (b) => child(b, 'VALUE') ? `Kończy funkcję i zwraca (oddaje) ${describe(child(b, 'VALUE'))}. Wynik trafia w miejsce, gdzie funkcję wywołano.` : 'Kończy działanie funkcji bez zwracania wyniku.',
    py_call: (b) => `Wywołuje (uruchamia) funkcję ${b.getFieldValue('NAME')}` + (b.getFieldValue('ARGS') ? ` z argumentami: ${b.getFieldValue('ARGS')}.` : ' bez argumentów.') + ' Program „skacze” do kodu funkcji, a potem wraca tutaj.',
    py_list_set: (b) => `Zapisuje ${describe(child(b, 'VALUE'))} na pozycji o indeksie ${code(b, 'INDEX')} w liście ${b.getFieldValue('LIST')} (indeksy liczymy od 0).`,
    py_list_change: (b) => `${b.getFieldValue('OP') === '+=' ? 'Zwiększa' : 'Zmniejsza'} element ${b.getFieldValue('LIST')}[${code(b, 'INDEX')}] o ${code(b, 'VALUE')}.`,
    py_list_append: (b) => `Dodaje ${describe(child(b, 'VALUE'))} na koniec listy ${b.getFieldValue('LIST')}. Lista wydłuża się o 1 element.`,
    py_list_sort: (b) => `Sortuje listę ${b.getFieldValue('LIST')} rosnąco (od najmniejszego). Zmienia kolejność w samej liście.`,
    py_list_swap: (b) => `Zamienia miejscami elementy listy ${b.getFieldValue('LIST')} o indeksach ${code(b, 'I')} i ${code(b, 'J')}. W Pythonie zamiana robi się w jednej linii – bez zmiennej pomocniczej.`,
    py_raw: (b) => `Instrukcja wpisana ręcznie: ${b.getFieldValue('CODE')}`
  };

  function explainLine(line) {
    const t = line.trim();
    if (t === 'else:') return 'else – „w przeciwnym razie”: wcięte instrukcje poniżej wykonają się, gdy warunek powyżej NIE był spełniony.';
    if (t.startsWith('elif ')) return `elif – „a jeśli nie, to sprawdź…”: gdy poprzedni warunek był fałszywy, Python sprawdza warunek ${t.slice(5, -1)}.`;
    if (t === 'pass') return 'pass – pusta instrukcja. Tu jeszcze nic nie ma – włóż klocki do środka.';
    if (t === 'import random') return 'Importuje moduł random – zestaw gotowych funkcji do losowania liczb.';
    if (t === 'import turtle') return 'Importuje moduł turtle – grafikę żółwia. Żółw chodzi po płótnie i rysuje ślad.';
    return '';
  }

  // Słowniczek – krótkie podpowiedzi do symboli w linii
  const GLOSSARY = [
    [/==/, '== porównanie „czy równe” (nie mylić z = przypisaniem)'],
    [/!=/, '!= „czy różne”'],
    [/\/\//, '// dzielenie całkowite: 7 // 2 = 3'],
    [/%/, '% reszta z dzielenia: 7 % 2 = 1'],
    [/\*\*/, '** potęga: 2 ** 3 = 8'],
    [/\brange\(/, 'range() zakres liczb'],
    [/\blen\(/, 'len() liczba elementów'],
    [/\bint\(/, 'int() zamiana na liczbę całkowitą'],
    [/\bstr\(/, 'str() zamiana na tekst'],
    [/\binput\(/, 'input() wczytuje z klawiatury'],
    [/\.append\(/, 'append() dodaje na koniec listy'],
    [/[+\-*/]=/, 'x += 1 to skrót od x = x + 1'],
    [/:\s*$/, 'dwukropek otwiera blok – linie niżej muszą mieć wcięcie']
  ];
  function glossary(line) {
    const stripped = line.replace(/"(?:[^"\\]|\\.)*"/g, '""').replace(/#.*$/, '');
    return GLOSSARY.filter(([re]) => re.test(stripped)).map(([, t]) => t);
  }

  // Generuje kod + listę linii z wyjaśnieniami
  function analyze(ws) {
    gen.STATEMENT_PREFIX = MARK + '%1\n';
    let raw;
    try { raw = gen.workspaceToCode(ws); } finally { gen.STATEMENT_PREFIX = null; }
    gen.init(ws); // potrzebne do valueToCode w wyjaśnieniach
    const lines = []; const clean = []; let pending = null;
    raw.split('\n').forEach((ln) => {
      const m = ln.match(/^\s*#@@'(.*)'\s*$/);
      if (m) { pending = m[1]; return; }
      clean.push(ln);
      if (ln.trim() === '') { lines.push({ code: ln, blank: true }); return; }
      const blk = pending ? ws.getBlockById(pending) : null; pending = null;
      let ex = '';
      try { ex = blk && EXPLAIN[blk.type] ? EXPLAIN[blk.type](blk) : explainLine(ln); } catch (e) { ex = ''; }
      lines.push({ code: ln, blockId: blk ? blk.id : null, explain: ex, tips: glossary(ln) });
    });
    gen.finish('');
    // usuń puste linie na końcu
    while (clean.length && clean[clean.length - 1].trim() === '') clean.pop();
    while (lines.length && lines[lines.length - 1].blank) lines.pop();
    return { code: clean.join('\n') + '\n', lines };
  }

  // =========================================================
  //  SCHEMAT BLOKOWY – drzewo węzłów
  // =========================================================
  function flowChain(first) {
    const out = [];
    for (let b = first; b; b = b.getNextBlock()) {
      if (!b.isEnabled()) continue;
      const n = flowNode(b); if (n) out.push(n);
    }
    return out;
  }
  function flowNode(b) {
    const c = (n) => code(b, n); const kid = (n) => b.getInputTargetBlock(n);
    switch (b.type) {
      case 'py_print': return { kind: 'io', text: 'Wypisz: ' + (child(b, 'VALUE') ? c('VALUE') : '(pusta linia)') };
      case 'py_print2': return { kind: 'io', text: 'Wypisz: ' + c('A') + ', ' + c('B') };
      case 'py_print3': return { kind: 'io', text: 'Wypisz: ' + c('A') + ', ' + c('B') + ', ' + c('C') };
      case 'py_comment': return null;
      case 'py_set': {
        const k = kid('VALUE'), v = b.getFieldValue('VAR');
        if (k && (k.type === 'py_input' || k.type === 'py_input_int')) return { kind: 'io', text: 'Wczytaj ' + v };
        return { kind: 'proc', text: v + ' ← ' + c('VALUE') };
      }
      case 'py_change': return { kind: 'proc', text: b.getFieldValue('VAR') + ' ← ' + b.getFieldValue('VAR') + ' ' + b.getFieldValue('OP').slice(0, -1) + ' ' + c('VALUE') };
      case 'py_if': return { kind: 'if', text: c('COND') + ' ?', yes: flowChain(kid('DO')), no: [] };
      case 'py_if_else': return { kind: 'if', text: c('COND') + ' ?', yes: flowChain(kid('DO')), no: flowChain(kid('ELSE')) };
      case 'py_if_elif_else': return { kind: 'if', text: c('COND') + ' ?', yes: flowChain(kid('DO')), no: [{ kind: 'if', text: c('COND2') + ' ?', yes: flowChain(kid('DO2')), no: flowChain(kid('ELSE')) }] };
      case 'py_for_range': return { kind: 'loop', text: `${b.getFieldValue('VAR')} od 0 do ${c('N')} − 1`, body: flowChain(kid('DO')) };
      case 'py_for_range2': return { kind: 'loop', text: `${b.getFieldValue('VAR')} od ${c('FROM')} do ${c('TO')} − 1`, body: flowChain(kid('DO')) };
      case 'py_for_range3': return { kind: 'loop', text: `${b.getFieldValue('VAR')} od ${c('FROM')} do ${c('TO')} − 1, krok ${c('STEP')}`, body: flowChain(kid('DO')) };
      case 'py_for_each': return { kind: 'loop', text: `dla każdego ${b.getFieldValue('VAR')} z ${c('LIST')}`, body: flowChain(kid('DO')) };
      case 'py_while': return { kind: 'loop', text: c('COND') + ' ?', body: flowChain(kid('DO')) };
      case 'py_break': return { kind: 'proc', text: 'przerwij pętlę (break)' };
      case 'py_return': return { kind: 'io', text: 'Zwróć ' + (kid('VALUE') ? c('VALUE') : '') };
      case 'py_call': return { kind: 'sub', text: b.getFieldValue('NAME') + '(' + b.getFieldValue('ARGS') + ')' };
      default: {
        const g = gen.blockToCode(b, true); const t = (Array.isArray(g) ? g[0] : g).replace(/#@@'.*'\n/g, '').trim();
        return { kind: 'proc', text: t };
      }
    }
  }
  function flowchart(ws) {
    gen.init(ws);
    const charts = [];
    const tops = ws.getTopBlocks(true).filter((b) => b.isEnabled() && !b.outputConnection);
    tops.filter((b) => b.type === 'py_def').forEach((b) => charts.push({ title: 'Funkcja ' + b.getFieldValue('NAME') + '(' + b.getFieldValue('PARAMS') + ')', start: 'START ' + b.getFieldValue('NAME'), nodes: flowChain(b.getInputTargetBlock('DO')) }));
    const main = [];
    tops.filter((b) => b.type !== 'py_def').forEach((b) => main.push(...flowChain(b)));
    if (main.length) charts.unshift({ title: 'Program główny', start: 'START', nodes: main });
    gen.finish('');
    return charts;
  }

  window.PyBlocks = { analyze, flowchart, colours: C };
})();
