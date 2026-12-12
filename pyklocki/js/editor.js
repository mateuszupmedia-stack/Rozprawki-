/* =========================================================
   PY Blocks – prosty edytor kodu Pythona (bez bibliotek):
   numery linii, kolorowanie, Tab = 4 spacje, auto-wcięcia.
   ========================================================= */
(function () {
  'use strict';

  function PyEditor(host, opts) {
    opts = opts || {};
    host.classList.add('editor');
    host.innerHTML = '<div class="ed-gutter" aria-hidden="true"></div><div class="ed-area"><pre class="ed-hl" aria-hidden="true"></pre><textarea class="ed-input" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Edytor kodu Python"></textarea></div>';
    const gutter = host.querySelector('.ed-gutter');
    const hl = host.querySelector('.ed-hl');
    const ta = host.querySelector('.ed-input');
    let marks = {}; // nr linii -> klasa
    if (opts.readOnly) ta.readOnly = true;

    function render() {
      const lines = ta.value.split('\n');
      hl.innerHTML = lines.map((l, i) => `<span class="ed-line ${marks[i + 1] || ''}">${PyUtil.highlight(l) || ' '}</span>`).join('');
      gutter.innerHTML = lines.map((_, i) => `<span class="${marks[i + 1] || ''}">${i + 1}</span>`).join('');
      sync();
    }
    function sync() { hl.scrollTop = ta.scrollTop; hl.scrollLeft = ta.scrollLeft; gutter.scrollTop = ta.scrollTop; }

    function insert(text, selStartOffset) {
      // execCommand zachowuje historię Ctrl+Z
      if (!document.execCommand('insertText', false, text)) {
        const s = ta.selectionStart, e = ta.selectionEnd;
        ta.value = ta.value.slice(0, s) + text + ta.value.slice(e);
        ta.selectionStart = ta.selectionEnd = s + (selStartOffset !== undefined ? selStartOffset : text.length);
      }
    }

    ta.addEventListener('keydown', (e) => {
      const v = ta.value, s = ta.selectionStart, end = ta.selectionEnd;
      if (e.key === 'Tab') {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        if (e.shiftKey) { // cofnięcie wcięcia
          const m = v.slice(lineStart).match(/^ {1,4}/);
          if (m) { ta.selectionStart = lineStart; ta.selectionEnd = lineStart + m[0].length; insert(''); ta.selectionStart = ta.selectionEnd = Math.max(lineStart, s - m[0].length); }
        } else if (s !== end && v.slice(s, end).includes('\n')) { // wcięcie zaznaczenia
          const blockEnd = end; const text = v.slice(lineStart, blockEnd).replace(/^/gm, '    ');
          ta.selectionStart = lineStart; ta.selectionEnd = blockEnd; insert(text);
        } else insert('    ');
        changed();
      } else if (e.key === 'Enter' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const line = v.slice(lineStart, s);
        let ind = line.match(/^\s*/)[0];
        if (/:\s*(#.*)?$/.test(line)) ind += '    ';
        else if (/^\s*(return|break|pass|continue)\b/.test(line)) ind = ind.slice(4);
        insert('\n' + ind);
        changed();
      } else if (e.key === 'Backspace' && s === end) {
        const lineStart = v.lastIndexOf('\n', s - 1) + 1;
        const before = v.slice(lineStart, s);
        if (before.length && /^ +$/.test(before) && before.length % 4 === 0) {
          e.preventDefault(); ta.selectionStart = s - 4; insert(''); changed();
        }
      }
    });
    function changed() { marks = {}; render(); if (opts.onChange) opts.onChange(ta.value); }
    ta.addEventListener('input', changed);
    ta.addEventListener('scroll', sync);

    const api = {
      get value() { return ta.value; },
      set value(v) { ta.value = v; marks = {}; render(); },
      getValue: () => ta.value,
      setValue(v) { ta.value = v; marks = {}; render(); ta.scrollTop = 0; },
      mark(line, cls) { marks[line] = cls; render(); },
      clearMarks() { marks = {}; render(); },
      focusLine(line) {
        const lines = ta.value.split('\n'); const lh = parseFloat(getComputedStyle(ta).lineHeight) || 20;
        const top = (line - 1) * lh; if (top < ta.scrollTop || top > ta.scrollTop + ta.clientHeight - lh * 2) ta.scrollTop = Math.max(0, top - ta.clientHeight / 3);
        sync(); return lines[line - 1];
      },
      focus: () => ta.focus(),
      textarea: ta
    };
    if (opts.value) api.setValue(opts.value); else render();
    return api;
  }

  window.PyEditor = PyEditor;
})();
