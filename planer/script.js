/* =========================================================
   Mój ogród – planer nawyków i celów
   Wszystko działa w przeglądarce, dane zapisują się w localStorage.
   ========================================================= */
'use strict';

const STORAGE_KEY = 'moj-ogrod-v1';

/* ---------------------------------------------------------
   1. Narzędzia
   --------------------------------------------------------- */

const $ = (sel, root = document) => root.querySelector(sel);

/** Zabezpiecza tekst wpisany przez użytkownika przed wstawieniem do HTML. */
function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

function icon(name, extraClass = '') {
  return `<svg class="icon ${extraClass}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[name] || ICONS.star}"/></svg>`;
}

/* Daty zapisujemy jako 'RRRR-MM-DD' w czasie lokalnym. */
const pad = (n) => String(n).padStart(2, '0');
const keyOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = (k) => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const c = new Date(d); c.setDate(c.getDate() + n); return c; };
const todayKey = () => keyOf(new Date());
const weekdayOf = (d) => d.getDay() || 7; // 1 = poniedziałek … 7 = niedziela

const DAY_NAMES = ['', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela'];
const DAY_SHORT = ['', 'pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'nd'];
const fmtLong = (d) => d.toLocaleDateString('pl-PL', { weekday: 'long', day: 'numeric', month: 'long' });
const fmtShort = (k) => parseKey(k).toLocaleDateString('pl-PL', { day: 'numeric', month: 'short' });
const fmtMoney = (n) => `${Math.round(n).toLocaleString('pl-PL')} zł`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function plural(n, one, few, many) {
  if (n === 1) return one;
  const last = n % 10, last2 = n % 100;
  return last >= 2 && last <= 4 && (last2 < 12 || last2 > 14) ? few : many;
}

/* ---------------------------------------------------------
   2. Stan aplikacji
   --------------------------------------------------------- */

function defaultState() {
  const year = new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0);
  return {
    name: 'Kinga',
    theme: 'kawa',
    skinV2: true,
    xp: 0,
    xpLog: {},
    waterGoal: 8,
    water: {},
    habits: DEFAULT_HABITS.map((h, i) => ({ id: uid(), ...h, flower: i % FLOWERS.length, log: {} })),
    goals: [
      {
        id: uid(), seed: true, title: 'Swobodna rozmowa po włosku', why: 'Żeby na wakacjach we Włoszech mówić, a nie tylko pokazywać palcem.',
        icon: 'language', area: 'Pasje', year, deadline: '', type: 'milestones', createdAt: todayKey(),
        milestones: [
          { t: 'Podstawowe zwroty i liczebniki', done: false },
          { t: '300 znanych słówek', done: false },
          { t: 'Pierwsza rozmowa z lektorem', done: false },
          { t: '10 minut rozmowy bez polskiego', done: false },
          { t: 'Mecz Interu na San Siro', done: false },
        ],
      },
      {
        id: uid(), seed: true, title: 'Przeczytać 24 książki', why: 'Czytanie dla siebie, nie tylko lektury.',
        icon: 'book', area: 'Umysł', year, deadline: '', type: 'number', current: 0, target: 24, unit: 'książek',
        createdAt: todayKey(), milestones: [],
      },
    ],
    students: [],
    lessons: [],
    italian: { minutes: {}, custom: [], score: {}, known: [] },
    school: [],
    matches: [],
    journal: [],
    resets: [],
    badges: {},
    createdAt: todayKey(),
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return mergeState(JSON.parse(raw));
  } catch (err) {
    console.error('Nie udało się wczytać danych', err);
    return defaultState();
  }
}

/** Uzupełnia brakujące pola (np. po aktualizacji aplikacji). */
function mergeState(saved) {
  const base = defaultState();
  const merged = { ...base, ...saved, italian: { ...base.italian, ...(saved.italian || {}) } };
  // Jednorazowo: nowy domyślny motyw „Kawa z mlekiem” (beże i brązy).
  if (!saved.skinV2) { merged.theme = 'kawa'; merged.skinV2 = true; }
  return merged;
}

let state = loadState();

function save() {
  state.savedAt = Date.now();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    if (!cloud.ref) toast('Nie udało się zapisać danych w przeglądarce.');
  }
  pushCloud();
}

/* Zapis na koncie Claude (gdy strona działa na claude.ai).
   Dane są prywatne – widzi je tylko zalogowana osoba, która je zapisała. */
const cloud = { ref: null, timer: null, busy: false, again: false };

function pushCloud() {
  if (!cloud.ref) return;
  clearTimeout(cloud.timer);
  cloud.timer = setTimeout(async () => {
    if (cloud.busy) { cloud.again = true; return; }
    cloud.busy = true;
    try {
      await cloud.ref.set({ json: JSON.stringify(state), savedAt: state.savedAt || Date.now() });
    } catch (err) {
      console.warn('Zapis w chmurze nieudany', err);
    }
    cloud.busy = false;
    if (cloud.again) { cloud.again = false; pushCloud(); }
  }, 1200);
}

async function initCloud() {
  if (!window.claude || typeof window.claude.use !== 'function') return;
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    if (!db || !user) return;
    const id = await user.id();
    if (!id) return;
    const ref = db.doc(`data/users/${id}/ogrod`);
    const snap = await Promise.race([ref.get(), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 10000))]);
    if (snap.exists) {
      const remote = snap.data();
      if (remote.json && (remote.savedAt || 0) > (state.savedAt || 0)) {
        state = mergeState(JSON.parse(remote.json));
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (err) { /* brak localStorage */ }
        if (!modal.open) render();
        if (!state.name) welcome();
      }
      cloud.ref = ref;
      if ((remote.savedAt || 0) < (state.savedAt || 0)) pushCloud();
    } else if (!(snap.metadata && snap.metadata.fromCache)) {
      cloud.ref = ref;
      if (state.savedAt) pushCloud();
    }
  } catch (err) {
    console.warn('Chmura niedostępna – dane tylko w tej przeglądarce', err);
  }
}

/* ---------------------------------------------------------
   3. XP, poziomy i odznaki
   --------------------------------------------------------- */

function levelInfo(xp = state.xp) {
  let idx = 0;
  LEVELS.forEach((l, i) => { if (xp >= l.xp) idx = i; });
  const cur = LEVELS[idx];
  const next = LEVELS[idx + 1];
  const pct = next ? (xp - cur.xp) / (next.xp - cur.xp) : 1;
  return { idx, cur, next, pct };
}

function addXP(amount, label, silent = false) {
  const before = levelInfo().idx;
  state.xp = Math.max(0, state.xp + amount);
  const k = todayKey();
  state.xpLog[k] = Math.max(0, (state.xpLog[k] || 0) + amount);
  if (amount > 0 && !silent) toast(`+${amount} XP${label ? ' · ' + label : ''}`, 'xp');
  const after = levelInfo().idx;
  if (after > before) toast(`🌳 Nowy poziom ogrodu: ${LEVELS[after].name}!`, 'xp');
}

/* Odznaki – każda ma warunek sprawdzany na bieżącym stanie. */
const BADGES = [
  { id: 'first-bloom', name: 'Pierwszy kwiat', desc: 'Odhacz pierwszy nawyk', icon: 'leaf', test: () => state.habits.some((h) => Object.keys(h.log).length) },
  { id: 'perfect-day', name: 'Idealny dzień', desc: 'Wszystkie nawyki w jeden dzień', icon: 'star', tier: 'gold', test: () => hasPerfectDay() },
  { id: 'streak-7', name: 'Tydzień w rytmie', desc: 'Seria 7 dni', icon: 'flame', test: () => bestHabitStreak() >= 7 },
  { id: 'streak-30', name: 'Zakorzeniony nawyk', desc: 'Seria 30 dni', icon: 'leaf', tier: 'gold', test: () => bestHabitStreak() >= 30 },
  { id: 'hydrated', name: 'Nawodniona', desc: 'Dzienny cel wody', icon: 'drop', tier: 'silver', test: () => Object.values(state.water).some((n) => n >= state.waterGoal) },
  { id: 'visionary', name: 'Wizjonerka', desc: 'Dodaj własny cel', icon: 'target', test: () => state.goals.some((g) => !g.seed) },
  { id: 'goal-done', name: 'Cel osiągnięty', desc: 'Ukończ dowolny cel', icon: 'trophy', tier: 'gold', test: () => state.goals.some((g) => goalProgress(g) >= 1) },
  { id: 'first-student', name: 'Pierwszy uczeń', desc: 'Dodaj ucznia na korepetycje', icon: 'users', test: () => state.students.length > 0 },
  { id: 'lessons-10', name: 'Korepetytorka', desc: '10 przeprowadzonych lekcji', icon: 'school', tier: 'silver', test: () => state.lessons.length >= 10 },
  { id: 'lessons-50', name: 'Mistrzyni korków', desc: '50 przeprowadzonych lekcji', icon: 'school', tier: 'gold', test: () => state.lessons.length >= 50 },
  { id: 'ciao', name: 'Ciao!', desc: 'Pierwsze minuty włoskiego', icon: 'language', test: () => Object.keys(state.italian.minutes).length > 0 },
  { id: 'parole-30', name: '30 parole', desc: '30 opanowanych słówek', icon: 'sparkle', tier: 'silver', test: () => state.italian.known.length >= 30 },
  { id: 'piano-piano', name: 'Piano piano', desc: 'Włoski 7 dni z rzędu', icon: 'pizza', tier: 'gold', test: () => italianStreak() >= 7 },
  { id: 'kolejorz', name: 'Kolejorz!', desc: 'Dodaj mecz Lecha', icon: 'ball', tier: 'silver', test: () => state.matches.some((m) => m.team === 'lech') },
  { id: 'forza-inter', name: 'Forza Inter', desc: 'Dodaj mecz Interu', icon: 'ball', tier: 'silver', test: () => state.matches.some((m) => m.team === 'inter') },
  { id: 'kibic', name: 'Wierna kibicka', desc: '10 meczów z wynikiem', icon: 'trophy', test: () => state.matches.filter((m) => m.score).length >= 10 },
  { id: 'dear-diary', name: 'Drogi pamiętniku', desc: 'Pierwszy wpis w dzienniku', icon: 'pen', test: () => state.journal.length > 0 },
  { id: 'reset-1', name: 'Świeży start', desc: 'Pierwszy niedzielny reset', icon: 'reset', test: () => state.resets.length > 0 },
  { id: 'reset-4', name: 'Miesiąc spokoju', desc: '4 niedzielne resety', icon: 'moon', tier: 'gold', test: () => state.resets.length >= 4 },
  { id: 'checked', name: 'Sprawdzone!', desc: '5 zadań szkolnych zrobionych', icon: 'clipboard', test: () => state.school.filter((t) => t.done).length >= 5 },
];

function checkBadges() {
  BADGES.forEach((b) => {
    if (!state.badges[b.id] && b.test()) {
      state.badges[b.id] = todayKey();
      toast(`🏅 Nowa odznaka: ${b.name} (+25 XP)`, 'xp');
      addXP(25, '', true);
    }
  });
}

/** Zapis + sprawdzenie odznak + odświeżenie widoku – po każdej zmianie. */
function commit() {
  checkBadges();
  save();
  render();
}

/* ---------------------------------------------------------
   4. Obliczenia
   --------------------------------------------------------- */

function streakFrom(isDone) {
  let d = new Date();
  if (!isDone(keyOf(d))) d = addDays(d, -1);
  let count = 0;
  while (isDone(keyOf(d)) && count < 3650) { count++; d = addDays(d, -1); }
  return count;
}

const habitStreak = (h) => streakFrom((k) => !!h.log[k]);
const bestHabitStreak = () => Math.max(0, ...state.habits.map(habitStreak));
const doneCount = (k) => state.habits.filter((h) => h.log[k]).length;
const dayStreak = () => streakFrom((k) => doneCount(k) > 0);

function italianStreak() {
  const lang = state.habits.find((h) => h.icon === 'language');
  return streakFrom((k) => (state.italian.minutes[k] || 0) > 0 || (lang && lang.log[k]));
}

function hasPerfectDay() {
  if (!state.habits.length) return false;
  const days = new Set(state.habits.flatMap((h) => Object.keys(h.log)));
  return [...days].some((k) => doneCount(k) === state.habits.length);
}

function goalProgress(g) {
  if (g.type === 'number') return g.target > 0 ? Math.min(1, (g.current || 0) / g.target) : 0;
  if (!g.milestones.length) return 0;
  return g.milestones.filter((m) => m.done).length / g.milestones.length;
}

function allWords() {
  return [...ITALIAN_WORDS, ...state.italian.custom.map((w) => [w.it, w.pl])];
}

function wordOfDay() {
  const words = allWords();
  const dayNumber = Math.floor(parseKey(todayKey()).getTime() / 86400000);
  return words[dayNumber % words.length];
}

/* Wydarzenia w kalendarzu na konkretny dzień. */
function eventsOn(k) {
  const d = parseKey(k);
  const events = [];
  const isFutureOrToday = k >= todayKey();

  state.lessons.filter((l) => l.date === k).forEach((l) => {
    const s = state.students.find((x) => x.id === l.studentId);
    events.push({ cls: 'ev--lesson', time: l.time, label: `Lekcja: ${s ? s.name : 'uczeń'}`, sub: l.topic || '' });
  });
  if (isFutureOrToday) {
    state.students.filter((s) => Number(s.day) === weekdayOf(d)).forEach((s) => {
      if (!state.lessons.some((l) => l.date === k && l.studentId === s.id)) {
        events.push({ cls: 'ev--lesson', time: s.time, label: `Korepetycje: ${s.name}`, sub: `${s.subject} · plan` });
      }
    });
  }
  allMatches().filter((m) => m.date === k).forEach((m) => {
    events.push({ cls: m.team === 'lech' ? 'ev--lech' : 'ev--inter', time: m.time, label: matchTitle(m), sub: m.comp });
  });
  state.school.filter((t) => t.deadline === k && !t.done).forEach((t) => {
    events.push({ cls: 'ev--school', time: '', label: `Szkoła: ${t.title}`, sub: t.cls || '' });
  });
  state.goals.filter((g) => g.deadline === k).forEach((g) => {
    events.push({ cls: 'ev--goal', time: '', label: `Termin celu: ${g.title}`, sub: '' });
  });
  return events.sort((a, b) => (a.time || '99').localeCompare(b.time || '99'));
}

const TEAMS = {
  lech: { name: 'Lech Poznań', nick: 'Kolejorz' },
  inter: { name: 'Inter Mediolan', nick: 'Nerazzurri' },
};

function matchTitle(m) {
  const us = TEAMS[m.team].name;
  return m.home === 'away' ? `${m.opponent} – ${us}` : `${us} – ${m.opponent}`;
}

function matchResult(m) {
  if (!m.score) return null;
  const [a, b] = m.score.split(':').map(Number);
  if (Number.isNaN(a) || Number.isNaN(b)) return null;
  return a > b ? 'W' : a < b ? 'P' : 'R';
}

/* Mecze: z automatycznego terminarza (terminarz.js) + dodane ręcznie. */
function autoMatches() {
  const t = window.TERMINARZ;
  if (!t || !Array.isArray(t.matches)) return [];
  const scores = state.autoScores || {};
  return t.matches
    .filter((m) => m && (m.team === 'lech' || m.team === 'inter') && /^\d{4}-\d{2}-\d{2}$/.test(m.date))
    .filter((m) => !state.matches.some((x) => x.team === m.team && x.date === m.date))
    .map((m) => ({ ...m, auto: true, score: scores[m.id] || m.score || '' }));
}
const allMatches = () => [...state.matches, ...autoMatches()];

function nextMatch(team) {
  const now = new Date();
  return allMatches()
    .filter((m) => (!team || m.team === team) && !m.score && new Date(`${m.date}T${m.time || '23:59'}`) >= new Date(now.getTime() - 3 * 3600000))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))[0];
}

function countdownText(m) {
  const target = new Date(`${m.date}T${m.time || '12:00'}`);
  const diff = target - new Date();
  if (diff <= 0) return 'Trwa / dziś';
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  if (days === 0) return `za ${hours} h`;
  return `za ${days} ${plural(days, 'dzień', 'dni', 'dni')}${hours ? ` ${hours} h` : ''}`;
}

/* ---------------------------------------------------------
   5. Grafika: kwiaty, krajobraz, szklanka wody
   --------------------------------------------------------- */

function flowerHead(type, color, cx, cy, r) {
  if (type === 'tulip') {
    return `<path d="M${cx - r} ${cy - r * 0.4} Q${cx - r} ${cy + r} ${cx} ${cy + r} Q${cx + r} ${cy + r} ${cx + r} ${cy - r * 0.4} L${cx + r * 0.45} ${cy} L${cx} ${cy - r * 0.75} L${cx - r * 0.45} ${cy} Z" fill="${color}"/>`;
  }
  if (type === 'daisy') {
    let petals = '';
    for (let i = 0; i < 8; i++) {
      petals += `<ellipse cx="${cx}" cy="${cy - r * 0.55}" rx="${r * 0.27}" ry="${r * 0.55}" fill="${color}" transform="rotate(${i * 45} ${cx} ${cy})"/>`;
    }
    const center = color === '#f6c453' ? '#b5733c' : '#f6c453';
    return `${petals}<circle cx="${cx}" cy="${cy}" r="${r * 0.32}" fill="${center}"/>`;
  }
  if (type === 'spike') {
    let s = '';
    for (let i = 0; i < 5; i++) {
      s += `<ellipse cx="${cx}" cy="${cy + r * 0.8 - i * r * 0.45}" rx="${r * 0.36 * (1 - i * 0.12)}" ry="${r * 0.3}" fill="${color}" opacity="${1 - i * 0.08}"/>`;
    }
    return s;
  }
  // 'round' – okrągły kwiat z płatkami
  let s = '';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    s += `<circle cx="${cx + Math.cos(a) * r * 0.55}" cy="${cy + Math.sin(a) * r * 0.55}" r="${r * 0.45}" fill="${color}"/>`;
  }
  return `${s}<circle cx="${cx}" cy="${cy}" r="${r * 0.3}" fill="#fff" opacity=".75"/>`;
}

function budHead(color, cx, cy, r) {
  return `<ellipse cx="${cx}" cy="${cy}" rx="${r * 0.32}" ry="${r * 0.52}" fill="${color}" opacity=".7"/>
    <path d="M${cx - r * 0.35} ${cy + r * 0.2} Q${cx} ${cy + r * 0.7} ${cx + r * 0.35} ${cy + r * 0.2}" fill="#5f9e6e"/>`;
}

/** Kwiat na karcie nawyku: rośnie razem z serią, kwitnie, gdy nawyk zrobiony dziś. */
function habitFlowerSVG(h, done) {
  const f = FLOWERS[h.flower % FLOWERS.length];
  const growth = Math.min(habitStreak(h), 10) / 10;
  const top = 74 - (30 + growth * 26);
  const head = done ? `<g class="bloom">${flowerHead(f.type, f.color, 23, top, 11)}</g>` : budHead(f.color, 23, top, 11);
  return `<svg class="habit__flower" viewBox="0 0 46 74" aria-hidden="true">
    <g class="sway">
      <path d="M23 74 Q21 ${(74 + top) / 2} 23 ${top + 4}" stroke="#6fae7c" stroke-width="2.4" fill="none" stroke-linecap="round"/>
      <path d="M22 ${62 - growth * 8} q-10 -2 -12 -10 q9 1 12 8z" fill="#6fae7c"/>
      ${growth > 0.4 ? `<path d="M23 ${54 - growth * 10} q9 -3 12 -11 q-9 2 -12 9z" fill="#5f9e6e"/>` : ''}
      ${head}
    </g>
  </svg>`;
}

function timeOfDay() {
  const h = new Date().getHours();
  if (h < 5 || h >= 21) return 'night';
  if (h < 10) return 'morning';
  if (h < 17) return 'day';
  return 'evening';
}

/** Ilustrowany krajobraz w nagłówku – jeden kwiat na każdy nawyk. */
function heroSceneSVG() {
  const tod = timeOfDay();
  const skies = {
    night: ['#120e2b', '#2a2060', '#4c3b7c'],
    morning: ['#8fb3e8', '#f1c3d0', '#ffe2b8'],
    day: ['#5f9de4', '#a5caf2', '#e6f2ff'],
    evening: ['#5b4a8f', '#d9879a', '#f6c69a'],
  };
  const warm = state.theme === 'kawa';
  if (warm) {
    skies.night = ['#21160f', '#3d2a1d', '#5e4330'];
    skies.morning = ['#e3cdb2', '#f0dcc5', '#faeedf'];
    skies.day = ['#d6bc9a', '#e9d4b8', '#f8eddd'];
    skies.evening = ['#7a4f35', '#c48a5c', '#efc89c'];
  }
  const [s1, s2, s3] = skies[tod];
  const night = tod === 'night';
  const pick = (n, e, d) => (night ? n : tod === 'evening' ? e : d);
  const hillBack = warm ? pick('#3a2a1e', '#a57c5c', '#c2a27f') : pick('#2c2b52', '#8a7aa6', '#8db59a');
  const hillMid = warm ? pick('#2e2118', '#8a6447', '#a8845f') : pick('#22304a', '#5f6f86', '#6f9e7e');
  const ground = warm ? pick('#241a12', '#6b4c35', '#86684a') : pick('#1b2a33', '#3f5a4d', '#5b8a63');
  const lake = warm ? pick('#4a3a30', '#d8b08c', '#e6d3bb') : pick('#3a3f78', '#c99ab1', '#9cc9ec');
  const sunX = tod === 'morning' ? 180 : tod === 'day' ? 520 : 860;
  const sunY = tod === 'day' ? 60 : 120;

  // Niebo: słońce z promieniami albo księżyc z gwiazdami
  let sky = '';
  if (night) {
    for (let i = 0; i < 40; i++) {
      const x = (i * 137) % 1000, y = (i * 53) % 150, r = (i % 3) * 0.5 + 0.6;
      sky += `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity="${0.4 + (i % 4) * 0.15}"/>`;
    }
    sky += `<circle cx="840" cy="70" r="26" fill="#f4ecd2"/><circle cx="852" cy="62" r="24" fill="${s2}"/>`;
  } else {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      rays += `<line x1="${sunX}" y1="${sunY}" x2="${sunX + Math.cos(a) * 420}" y2="${sunY + Math.sin(a) * 420}" stroke="#fff" stroke-opacity=".1" stroke-width="10"/>`;
    }
    sky += `${rays}<circle cx="${sunX}" cy="${sunY}" r="60" fill="#fff3c4" opacity=".35"/><circle cx="${sunX}" cy="${sunY}" r="34" fill="#ffd77a"/>`;
  }

  // Drzewa (choinki) na wzgórzach
  let trees = '';
  [60, 95, 120, 640, 668, 700, 905, 940].forEach((x, i) => {
    const h = 30 + (i % 3) * 10, y = 196 - (i % 2) * 6;
    trees += `<path d="M${x} ${y - h} L${x - 11} ${y} L${x + 11} ${y} Z" fill="${night ? '#1e3a3a' : '#4f7f62'}"/>`;
  });

  // Kwiaty – po jednym na nawyk
  const k = todayKey();
  const n = state.habits.length;
  const narrow = window.innerWidth < 700;
  const xFrom = narrow ? 330 : 80, xSpan = narrow ? 340 : 860;
  let flowers = '';
  state.habits.forEach((h, i) => {
    const f = FLOWERS[h.flower % FLOWERS.length];
    const x = xFrom + ((i + 0.5) / Math.max(n, 1)) * xSpan + (narrow ? 0 : (i % 2) ? 12 : -12);
    const baseY = 290 - (i % 3) * 8;
    const done = !!h.log[k];
    const stemH = done ? 54 + (i % 3) * 10 : 26;
    const head = done
      ? `<g class="bloom">${flowerHead(f.type, f.color, x, baseY - stemH, 13)}</g>`
      : budHead(f.color, x, baseY - stemH, 10);
    flowers += `<g class="sway" style="animation-delay:${i * -0.7}s">
      <path d="M${x} ${baseY} Q${x - 3} ${baseY - stemH / 2} ${x} ${baseY - stemH + 4}" stroke="#7bbd86" stroke-width="3" fill="none"/>
      <path d="M${x} ${baseY - 12} q-12 -3 -15 -12 q11 1 15 10z" fill="#6fae7c"/>${head}</g>`;
  });

  return `<svg class="hero__scene" viewBox="0 0 1000 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${s1}"/><stop offset=".6" stop-color="${s2}"/><stop offset="1" stop-color="${s3}"/>
      </linearGradient>
    </defs>
    <rect width="1000" height="300" fill="url(#sky)"/>
    ${sky}
    <g opacity=".85">
      <ellipse cx="300" cy="92" rx="70" ry="16" fill="#fff" opacity="${night ? 0.08 : 0.6}"/>
      <ellipse cx="340" cy="82" rx="42" ry="18" fill="#fff" opacity="${night ? 0.08 : 0.6}"/>
      <ellipse cx="660" cy="56" rx="50" ry="11" fill="#fff" opacity="${night ? 0.06 : 0.45}"/>
    </g>
    <g class="balloon">
      <path d="M560 70 a20 22 0 1 1 30 0 l-8 14 h-14 z" fill="#f4a3b5"/>
      <path d="M575 48 v36 M566 52 q9 10 0 30 M584 52 q-9 10 0 30" stroke="#fff" stroke-opacity=".7" fill="none"/>
      <rect x="569" y="88" width="12" height="9" rx="2" fill="#b5733c"/>
    </g>
    <path d="M0 190 Q160 140 330 180 T700 170 T1000 175 V300 H0 Z" fill="${hillBack}"/>
    ${trees}
    <rect x="0" y="198" width="1000" height="26" fill="${lake}" opacity=".9"/>
    <g class="boat"><path d="M400 210 h26 l-5 6 h-16 z" fill="#fff" opacity=".8"/><path d="M413 210 v-14 l8 12 z" fill="#fff" opacity=".9"/></g>
    <path d="M770 196 v-16 l12 -10 l12 10 v16 z" fill="${night ? '#2b2440' : '#6b4a5a'}"/>
    ${night ? '<rect x="778" y="184" width="7" height="6" fill="#ffd77a"/>' : ''}
    <path d="M0 236 Q250 205 520 228 T1000 222 V300 H0 Z" fill="${hillMid}"/>
    <path d="M0 262 Q300 240 600 258 T1000 250 V300 H0 Z" fill="${ground}"/>
    ${flowers}
  </svg>`;
}

function waterGlassSVG(count, goal) {
  const ratio = Math.min(count / goal, 1);
  const top = 140 - ratio * 112; // poziom wody
  return `<svg class="water__glass" viewBox="0 0 120 150" role="img" aria-label="Wypito ${count} z ${goal} szklanek">
    <defs><clipPath id="glass-clip"><path d="M18 18 L28 142 H92 L102 18 Z"/></clipPath></defs>
    <path d="M18 18 L28 142 H92 L102 18 Z" fill="var(--accent-soft)"/>
    <g clip-path="url(#glass-clip)">
      <g class="water__wave" style="transform:translateY(${top}px)">
        <path d="M0 6 Q15 0 30 6 T60 6 T90 6 T120 6 V160 H0 Z" fill="#7cc6f2" opacity=".85"/>
        <path d="M0 10 Q15 4 30 10 T60 10 T90 10 T120 10 V160 H0 Z" fill="#5aa9e0" opacity=".9"/>
      </g>
    </g>
    <path d="M18 18 L28 142 H92 L102 18" fill="none" stroke="var(--muted)" stroke-opacity=".7" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M30 30 L37 128" stroke="#fff" stroke-opacity=".4" stroke-width="4" stroke-linecap="round"/>
  </svg>`;
}

function ringSVG(pct, iconName) {
  const r = 22, c = 2 * Math.PI * r;
  return `<div class="ring"><svg viewBox="0 0 54 54" aria-hidden="true">
    <circle class="ring__bg" cx="27" cy="27" r="${r}"/>
    <circle class="ring__fg" cx="27" cy="27" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}"/>
  </svg><span class="ring__icon">${icon(iconName)}</span></div>`;
}

const ITALY_FLAG = '<span class="flag" aria-label="flaga Włoch"><i style="background:#1f9d55"></i><i style="background:#fff"></i><i style="background:#d7333b"></i></span>';

/* ---------------------------------------------------------
   6. Nawigacja
   --------------------------------------------------------- */

const NAV = [
  { group: null, items: [
    ['dzis', 'Dziś', 'home'], ['kalendarz', 'Kalendarz', 'calendar'], ['cele', 'Cele', 'target'], ['dziennik', 'Dziennik', 'pen'],
  ] },
  { group: 'Praca', items: [['szkola', 'Szkoła', 'school'], ['korepetycje', 'Korepetycje', 'users']] },
  { group: 'Pasje', items: [['wloski', 'Włoski', 'language'], ['kibic', 'Kibic', 'ball']] },
  { group: 'Rytm', items: [['reset', 'Niedzielny reset', 'reset'], ['osiagniecia', 'Osiągnięcia', 'trophy'], ['ustawienia', 'Ustawienia', 'settings']] },
];
const ROUTES = Object.fromEntries(NAV.flatMap((g) => g.items.map(([id, label]) => [id, label])));

function currentRoute() {
  const r = location.hash.replace(/^#\/?/, '');
  return ROUTES[r] ? r : 'dzis';
}

function renderNav() {
  const route = currentRoute();
  $('#nav').innerHTML = NAV.map((g) => `
    ${g.group ? `<div class="nav__group">${g.group}</div>` : ''}
    ${g.items.map(([id, label, ic]) => `<a href="#${id}" ${id === route ? 'aria-current="page"' : ''}>${icon(ic)}${label}</a>`).join('')}
  `).join('');
  const lv = levelInfo();
  $('#level-mini').innerHTML = `<span class="muted small">Twój ogród</span>
    <strong>${lv.idx + 1}. ${lv.cur.name}</strong>
    <div class="bar" style="margin-top:8px"><span style="width:${lv.pct * 100}%"></span></div>
    <span class="muted small">${state.xp} XP${lv.next ? ` · do „${lv.next.name}”: ${lv.next.xp - state.xp}` : ''}</span>`;
  $('#mobile-title').textContent = ROUTES[route];
}

/* ---------------------------------------------------------
   7. Widoki
   --------------------------------------------------------- */

const VIEWS = {};

/* ---------- DZIŚ ---------- */
VIEWS.dzis = () => {
  const now = new Date();
  const k = todayKey();
  const name = state.name ? `, ${esc(state.name)}` : '';
  const italianDay = now.getDate() % 2 === 0;
  const h = now.getHours();
  const greet = italianDay
    ? (h < 5 ? 'Buonanotte' : h < 13 ? 'Buongiorno' : h < 18 ? 'Buon pomeriggio' : 'Buonasera')
    : (h < 5 || h >= 18 ? 'Dobry wieczór' : 'Dzień dobry');
  const done = doneCount(k);
  const total = state.habits.length;
  const streak = dayStreak();
  const xpToday = state.xpLog[k] || 0;
  const todayMatch = allMatches().find((m) => m.date === k && !m.score);

  // Tydzień: kropki od poniedziałku do niedzieli
  const monday = addDays(now, -(weekdayOf(now) - 1));
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = addDays(monday, i), dk = keyOf(d), c = doneCount(dk);
    const cls = total && c === total ? 'is-full' : c > 0 ? 'is-some' : '';
    return `<span class="week-dots__day ${dk === k ? 'is-today' : ''}" title="${fmtShort(dk)}: ${c}/${total}">
      <i class="week-dots__dot ${cls}"></i>${DAY_SHORT[i + 1]}</span>`;
  }).join('');

  const habits = state.habits.map((hb) => {
    const isDone = !!hb.log[k];
    const st = habitStreak(hb);
    return `<div class="habit ${isDone ? 'is-done' : ''}">
      <div class="habit__top">
        <button type="button" class="check" aria-pressed="${isDone}" data-action="toggle-habit" data-id="${hb.id}" aria-label="${isDone ? 'Odznacz' : 'Odhacz'}: ${esc(hb.name)}">${icon('check')}</button>
        <span class="habit__streak" title="Seria dni">${icon('flame')}${st}</span>
        <button type="button" class="habit__menu" data-action="edit-habit" data-id="${hb.id}" aria-label="Edytuj nawyk ${esc(hb.name)}">⋯</button>
      </div>
      <div class="habit__name">${esc(hb.name)}</div>
      <div class="habit__target">${esc(hb.target || '')}</div>
      ${habitFlowerSVG(hb, isDone)}
    </div>`;
  }).join('');

  return `
  <div class="today">
    <div class="today__main">
      <section class="hero ${['morning', 'day'].includes(timeOfDay()) ? 'hero--light' : ''}" aria-label="Powitanie">
        ${heroSceneSVG()}
        <div class="hero__stats">
          <span class="pill" title="Dni z rzędu z co najmniej jednym nawykiem">${icon('flame')} ${streak} ${plural(streak, 'dzień', 'dni', 'dni')}</span>
          <span class="pill">${icon('sparkle')} ${xpToday} XP dziś</span>
        </div>
        <div class="hero__text">
          <h1>${greet}${name}</h1>
          <p>${cap(fmtLong(now))} · ${done} z ${total} ${plural(total, 'kwiatu', 'kwiatów', 'kwiatów')} w rozkwicie</p>
          ${todayMatch ? `<p><span class="pill">${icon('ball')} Dziś: ${esc(matchTitle(todayMatch))}${todayMatch.time ? ', ' + esc(todayMatch.time) : ''}</span></p>` : ''}
        </div>
      </section>

      <section class="card" aria-labelledby="h-habits">
        <div class="card__head">
          <div>
            <h2 id="h-habits">Ogród nawyków</h2>
            <p class="card__sub">${done} z ${total} zrobione · podlej kwiat, odhaczając nawyk</p>
          </div>
          <div class="week-dots" aria-label="Ten tydzień">${week}</div>
        </div>
        <div class="habits">
          ${habits}
          <button type="button" class="habit habit--add" data-action="new-habit">${icon('plus')}<br>Posadź nowy nawyk</button>
        </div>
      </section>

      ${todayLessonsCard()}
    </div>

    <aside class="today__side">
      <section class="card water" aria-labelledby="h-water">
        <div class="card__head"><h2 id="h-water">Woda</h2><span class="muted small">cel: ${state.waterGoal}</span></div>
        ${waterGlassSVG(state.water[k] || 0, state.waterGoal)}
        <div class="row" style="justify-content:center">
          <button type="button" class="icon-btn" data-action="water" data-delta="-1" aria-label="Odejmij szklankę">−</button>
          <span class="water__count">${state.water[k] || 0} / ${state.waterGoal}</span>
          <button type="button" class="icon-btn" data-action="water" data-delta="1" aria-label="Dodaj szklankę">+</button>
        </div>
      </section>

      ${wordOfDayCard()}
      ${nextMatchCard()}
      ${schoolSummaryCard()}

      <section class="card">
        <p class="serif" style="font-size:18px;margin:0">„${esc(QUOTES[new Date().getDate() % QUOTES.length])}”</p>
      </section>
    </aside>
  </div>`;
};

function todayLessonsCard() {
  const k = todayKey();
  const wd = weekdayOf(new Date());
  const planned = state.students.filter((s) => Number(s.day) === wd).sort((a, b) => (a.time || '').localeCompare(b.time || ''));
  const extra = state.lessons.filter((l) => l.date === k && !planned.some((s) => s.id === l.studentId));
  if (!planned.length && !extra.length) {
    return `<section class="card"><div class="card__head"><h2>Dzisiejsze korepetycje</h2>
      <a class="btn btn--small" href="#korepetycje">Uczniowie</a></div>
      <p class="empty">Dziś bez korepetycji. ${state.students.length ? 'Czas na odpoczynek ☕' : 'Dodaj uczniów i ich stały termin, a pojawią się tutaj.'}</p></section>`;
  }
  const rows = planned.map((s) => {
    const lesson = state.lessons.find((l) => l.date === k && l.studentId === s.id);
    return `<li class="list-item ${lesson ? 'is-done' : ''}">
      <span class="avatar avatar--${s.subject === 'angielski' ? 'en' : 'pl'}">${esc(initials(s.name))}</span>
      <div class="list-item__main"><div class="list-item__title">${esc(s.name)}</div>
      <div class="list-item__meta">${esc(s.time || '')} · ${esc(s.subject)}${s.level ? ' · ' + esc(s.level) : ''} · ${fmtMoney(s.rate || 0)}</div></div>
      ${lesson
        ? `<button type="button" class="btn btn--small" data-action="toggle-paid" data-id="${lesson.id}">${lesson.paid ? '✓ opłacona' : 'Oznacz opłatę'}</button>`
        : `<button type="button" class="btn btn--small btn--primary" data-action="lesson-done" data-id="${s.id}">Odbyła się</button>`}
    </li>`;
  }).join('') + extra.map((l) => {
    const s = state.students.find((x) => x.id === l.studentId);
    return `<li class="list-item is-done"><span class="avatar">${esc(initials(s ? s.name : '?'))}</span>
      <div class="list-item__main"><div class="list-item__title">${esc(s ? s.name : 'Uczeń')}</div><div class="list-item__meta">${esc(l.time || '')} ${esc(l.topic || '')}</div></div></li>`;
  }).join('');
  return `<section class="card"><div class="card__head"><div><h2>Dzisiejsze korepetycje</h2>
    <p class="card__sub">Kliknij „Odbyła się” – lekcja trafi do rozliczeń</p></div>
    <a class="btn btn--small" href="#korepetycje">Wszystkie</a></div><ul class="list">${rows}</ul></section>`;
}

function wordOfDayCard() {
  const [it, pl] = wordOfDay();
  return `<section class="card word" aria-labelledby="h-word">
    <div class="card__head"><h2 id="h-word">Parola del giorno</h2>${ITALY_FLAG}</div>
    <div class="word__it">${esc(it)}</div>
    <div class="word__pl">${esc(pl)}</div>
    <div class="row" style="margin-top:12px">
      <a class="btn btn--small" href="#wloski">Fiszki</a>
      <button type="button" class="btn btn--small" data-action="italian-minutes">+ minuty nauki</button>
    </div>
  </section>`;
}

function nextMatchCard() {
  const m = nextMatch();
  if (!m) {
    return `<section class="card"><div class="card__head"><h2>Najbliższy mecz</h2>${icon('ball')}</div>
      <p class="muted small" style="margin:0 0 10px">Wpisz terminy meczów Lecha i Interu – pokażę odliczanie.</p>
      <button type="button" class="btn btn--small" data-action="new-match">Dodaj mecz</button></section>`;
  }
  return `<section class="card club-card club-card--${m.team}">
    <div class="card__head"><h2>${TEAMS[m.team].nick}</h2>${icon('ball')}</div>
    <div style="font-weight:500;color:#fff">${esc(matchTitle(m))}</div>
    <div class="muted small">${esc(m.comp || '')} · ${cap(fmtLong(parseKey(m.date)))}${m.time ? ', ' + esc(m.time) : ''}</div>
    <div class="countdown" style="color:#fff;margin-top:8px">${countdownText(m)}</div>
  </section>`;
}

function schoolSummaryCard() {
  const open = state.school.filter((t) => !t.done).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'));
  const first = open[0];
  return `<section class="card"><div class="card__head"><h2>Szkoła</h2><a class="btn btn--small" href="#szkola">Otwórz</a></div>
    <div class="mini-stat"><span class="mini-stat__icon">${icon('clipboard')}</span>
    <div><strong>${open.length} ${plural(open.length, 'zadanie', 'zadania', 'zadań')} do zrobienia</strong>
    <span class="muted small">${first ? `Najbliżej: ${esc(first.title)}${first.deadline ? ' – ' + fmtShort(first.deadline) : ''}` : 'Wszystko zrobione 🌷'}</span></div></div>
  </section>`;
}

const initials = (name) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('') || '?';

/* ---------- KALENDARZ ---------- */
let calCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
let calSelected = todayKey();

VIEWS.kalendarz = () => {
  const y = calCursor.getFullYear(), m = calCursor.getMonth();
  const first = new Date(y, m, 1);
  const start = addDays(first, -(weekdayOf(first) - 1));
  const k = todayKey();
  let cells = '';
  for (let i = 0; i < 42; i++) {
    const d = addDays(start, i), dk = keyOf(d);
    if (i >= 35 && d.getMonth() !== m) break;
    const evs = eventsOn(dk);
    cells += `<button type="button" class="cal__day ${d.getMonth() !== m ? 'is-out' : ''} ${dk === k ? 'is-today' : ''} ${dk === calSelected ? 'is-selected' : ''}" data-action="cal-select" data-key="${dk}" aria-label="${fmtLong(d)}, ${evs.length} wydarzeń">
      <span class="cal__num">${d.getDate()}</span>
      ${evs.slice(0, 3).map((e) => `<span class="cal__ev ${e.cls}">${e.time ? esc(e.time) + ' ' : ''}${esc(e.label)}</span>`).join('')}
      ${evs.length > 3 ? `<span class="muted" style="font-size:11px">+${evs.length - 3}</span>` : ''}
    </button>`;
  }
  const selEvents = eventsOn(calSelected);
  const monthName = first.toLocaleDateString('pl-PL', { month: 'long', year: 'numeric' });
  return `
  <div class="page-head row"><div><h1>${cap(monthName)}</h1><p>Korepetycje, mecze, terminy w szkole i cele w jednym miejscu.</p></div>
    <span class="spacer"></span>
    <button type="button" class="icon-btn" data-action="cal-move" data-delta="-1" aria-label="Poprzedni miesiąc">${icon('left')}</button>
    <button type="button" class="btn btn--small" data-action="cal-today">Dziś</button>
    <button type="button" class="icon-btn" data-action="cal-move" data-delta="1" aria-label="Następny miesiąc">${icon('right')}</button>
  </div>
  <div class="grid" style="grid-template-columns:minmax(0,1fr)">
    <section class="card">
      <div class="cal">${['pon', 'wt', 'śr', 'czw', 'pt', 'sob', 'nd'].map((d) => `<div class="cal__dow">${d}</div>`).join('')}${cells}</div>
      <div class="legend" style="margin-top:12px">
        <span class="pill ev--lesson">Korepetycje</span><span class="pill ev--lech">Lech</span><span class="pill ev--inter">Inter</span>
        <span class="pill ev--school">Szkoła</span><span class="pill ev--goal">Cele</span>
      </div>
    </section>
    <section class="card">
      <div class="card__head"><h2>${cap(fmtLong(parseKey(calSelected)))}</h2>
        <button type="button" class="btn btn--small" data-action="quick-add">Dodaj</button></div>
      ${selEvents.length ? `<ul class="list">${selEvents.map((e) => `<li class="list-item"><span class="pill ${e.cls}">${esc(e.time || 'cały dzień')}</span>
        <div class="list-item__main"><div class="list-item__title">${esc(e.label)}</div>${e.sub ? `<div class="list-item__meta">${esc(e.sub)}</div>` : ''}</div></li>`).join('')}</ul>`
        : '<p class="empty">Wolny dzień.</p>'}
    </section>
  </div>`;
};

/* ---------- CELE ---------- */
const AREAS = ['Brak', 'Zdrowie i ciało', 'Umysł', 'Praca i szkoła', 'Korepetycje', 'Pieniądze', 'Dom i rodzina', 'Pasje'];
const GOAL_ICONS = ['target', 'rocket', 'book', 'language', 'heart', 'plane', 'home', 'leaf', 'star', 'trophy', 'school', 'coin', 'ball', 'music', 'walk', 'pizza'];

VIEWS.cele = () => {
  const active = state.goals.filter((g) => goalProgress(g) < 1);
  const doneGoals = state.goals.filter((g) => goalProgress(g) >= 1);
  const card = (g) => {
    const p = goalProgress(g);
    const body = g.type === 'number'
      ? `<div class="row"><div class="bar" style="flex:1"><span style="width:${p * 100}%"></span></div><strong>${g.current || 0} / ${g.target} ${esc(g.unit || '')}</strong></div>
         <div class="row"><button type="button" class="btn btn--small" data-action="goal-step" data-id="${g.id}" data-delta="-1">−1</button>
         <button type="button" class="btn btn--small btn--primary" data-action="goal-step" data-id="${g.id}" data-delta="1">+1</button></div>`
      : `<ul class="milestones">${g.milestones.map((ms, i) => `<li class="${ms.done ? 'is-done' : ''}">
          <button type="button" class="check" aria-pressed="${ms.done}" data-action="toggle-ms" data-id="${g.id}" data-i="${i}" aria-label="Kamień milowy: ${esc(ms.t)}">${icon('check')}</button>
          <span>${esc(ms.t)}</span></li>`).join('')}</ul>`;
    return `<article class="card goal">
      <div class="goal__head">${ringSVG(p, g.icon)}
        <div style="flex:1;min-width:0"><div class="goal__title">${esc(g.title)}</div>
        <div class="muted small">${g.area && g.area !== 'Brak' ? esc(g.area) + ' · ' : ''}${esc(g.year)}${g.deadline ? ' · do ' + fmtShort(g.deadline) : ''} · ${Math.round(p * 100)}%</div></div>
        <button type="button" class="habit__menu" data-action="edit-goal" data-id="${g.id}" aria-label="Edytuj cel">⋯</button>
      </div>
      ${g.why ? `<div class="goal__why">„${esc(g.why)}”</div>` : ''}
      ${body}
    </article>`;
  };
  return `
  <div class="page-head row"><div><h1>Cele</h1><p>Duże albo małe. Zapisz, po co – to pomaga w trudniejsze dni.</p></div>
    <span class="spacer"></span><button type="button" class="btn btn--primary" data-action="new-goal">${icon('plus')} Nowy cel</button></div>
  <div class="kpis">
    <div class="kpi"><div class="kpi__label">Aktywne cele</div><div class="kpi__value">${active.length}</div></div>
    <div class="kpi"><div class="kpi__label">Osiągnięte</div><div class="kpi__value">${doneGoals.length}</div></div>
    <div class="kpi"><div class="kpi__label">Średni postęp</div><div class="kpi__value">${state.goals.length ? Math.round(state.goals.reduce((s, g) => s + goalProgress(g), 0) / state.goals.length * 100) : 0}%</div></div>
  </div>
  ${state.goals.length ? `<div class="goals">${active.map(card).join('')}</div>` : '<p class="empty">Nie masz jeszcze celów. Zacznij od jednego.</p>'}
  ${doneGoals.length ? `<h2 style="margin:26px 0 12px">Osiągnięte 🏆</h2><div class="goals">${doneGoals.map(card).join('')}</div>` : ''}`;
};

/* ---------- SZKOŁA ---------- */
const SCHOOL_TYPES = { sprawdzanie: 'Sprawdzanie prac', przygotowanie: 'Przygotowanie lekcji', zebranie: 'Zebranie / rada', inne: 'Inne' };

VIEWS.szkola = () => {
  const open = state.school.filter((t) => !t.done).sort((a, b) => (a.deadline || '9').localeCompare(b.deadline || '9'));
  const closed = state.school.filter((t) => t.done).slice(-10).reverse();
  const k = todayKey();
  const item = (t) => {
    const late = t.deadline && t.deadline < k && !t.done;
    return `<li class="list-item ${t.done ? 'is-done' : ''}">
      <button type="button" class="check" aria-pressed="${!!t.done}" data-action="toggle-school" data-id="${t.id}" aria-label="Zrobione: ${esc(t.title)}">${icon('check')}</button>
      <div class="list-item__main"><div class="list-item__title">${esc(t.title)}</div>
      <div class="list-item__meta">${esc(SCHOOL_TYPES[t.type] || '')}${t.cls ? ' · klasa ' + esc(t.cls) : ''}${t.count ? ' · ' + esc(t.count) + ' prac' : ''}</div></div>
      ${t.deadline ? `<span class="pill ${late ? 'pill--bad' : ''}">${late ? 'po terminie · ' : ''}${fmtShort(t.deadline)}</span>` : ''}
      <button type="button" class="habit__menu" data-action="delete-school" data-id="${t.id}" aria-label="Usuń">${icon('trash')}</button>
    </li>`;
  };
  const toCheck = open.filter((t) => t.type === 'sprawdzanie').reduce((s, t) => s + (Number(t.count) || 0), 0);
  return `
  <div class="page-head row"><div><h1>Szkoła</h1><p>Prace do sprawdzenia, lekcje do przygotowania i terminy.</p></div>
    <span class="spacer"></span><button type="button" class="btn btn--primary" data-action="new-school">${icon('plus')} Dodaj zadanie</button></div>
  <div class="kpis">
    <div class="kpi"><div class="kpi__label">Do zrobienia</div><div class="kpi__value">${open.length}</div></div>
    <div class="kpi"><div class="kpi__label">Prac do sprawdzenia</div><div class="kpi__value">${toCheck}</div></div>
    <div class="kpi"><div class="kpi__label">Zrobione łącznie</div><div class="kpi__value">${state.school.filter((t) => t.done).length}</div></div>
  </div>
  <div class="grid-2">
    <section class="card"><div class="card__head"><h2>Na liście</h2></div>
      ${open.length ? `<ul class="list">${open.map(item).join('')}</ul>` : '<p class="empty">Pusto – można zaparzyć herbatę 🍵</p>'}
      ${closed.length ? `<h3 style="margin:18px 0 8px;font-size:17px">Ostatnio zrobione</h3><ul class="list">${closed.map(item).join('')}</ul>` : ''}
    </section>
    <section class="card"><div class="card__head"><h2>Sprawdzacz rozprawek</h2>${icon('clipboard')}</div>
      <p class="muted" style="margin-top:0">AI ocenia część merytoryczną rozprawki (argumenty, przykłady, konteksty), a Ty sprawdzasz język i styl.</p>
      ${window.claude ? '<p class="muted small" style="margin:0">Sprawdzacz działa z plików repozytorium (index.html w folderze nadrzędnym).</p>' : '<a class="btn btn--primary" href="../index.html">Otwórz sprawdzacz</a>'}
    </section>
  </div>`;
};

/* ---------- KOREPETYCJE ---------- */
VIEWS.korepetycje = () => {
  const month = todayKey().slice(0, 7);
  const monthLessons = state.lessons.filter((l) => l.date.startsWith(month));
  const earned = monthLessons.reduce((s, l) => s + (Number(l.rate) || 0), 0);
  const unpaid = state.lessons.filter((l) => !l.paid);
  const unpaidSum = unpaid.reduce((s, l) => s + (Number(l.rate) || 0), 0);
  const students = [...state.students].sort((a, b) => (Number(a.day) || 9) - (Number(b.day) || 9) || (a.time || '').localeCompare(b.time || ''));
  const recent = [...state.lessons].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time)).slice(0, 25);
  return `
  <div class="page-head row"><div><h1>Korepetycje</h1><p>Angielski i polski: uczniowie, stałe terminy i rozliczenia.</p></div>
    <span class="spacer"></span>
    <button type="button" class="btn" data-action="new-lesson">Zapisz lekcję</button>
    <button type="button" class="btn btn--primary" data-action="new-student">${icon('plus')} Nowy uczeń</button></div>
  <div class="kpis">
    <div class="kpi"><div class="kpi__label">Uczniowie</div><div class="kpi__value">${state.students.length}</div></div>
    <div class="kpi"><div class="kpi__label">Lekcje w tym miesiącu</div><div class="kpi__value">${monthLessons.length}</div></div>
    <div class="kpi"><div class="kpi__label">Zarobione w tym miesiącu</div><div class="kpi__value">${fmtMoney(earned)}</div></div>
    <div class="kpi"><div class="kpi__label">Nieopłacone</div><div class="kpi__value" style="color:${unpaidSum ? 'var(--warn)' : 'inherit'}">${fmtMoney(unpaidSum)}</div></div>
  </div>
  <div class="grid-2">
    <section class="card"><div class="card__head"><h2>Uczniowie</h2></div>
      ${students.length ? `<ul class="list">${students.map((s) => `<li class="list-item">
        <span class="avatar avatar--${s.subject === 'angielski' ? 'en' : 'pl'}">${esc(initials(s.name))}</span>
        <div class="list-item__main"><div class="list-item__title">${esc(s.name)}</div>
        <div class="list-item__meta">${s.subject === 'angielski' ? '🇬🇧 angielski' : '📖 polski'}${s.level ? ' · ' + esc(s.level) : ''} · ${Number(s.day) ? DAY_SHORT[s.day] + ' ' + esc(s.time || '') : 'bez stałego terminu'} · ${fmtMoney(s.rate || 0)}</div></div>
        <button type="button" class="btn btn--small" data-action="lesson-done" data-id="${s.id}" title="Zapisz dzisiejszą lekcję">+ lekcja</button>
        <button type="button" class="habit__menu" data-action="edit-student" data-id="${s.id}" aria-label="Edytuj ucznia">⋯</button>
      </li>`).join('')}</ul>` : '<p class="empty">Dodaj pierwszego ucznia – imię, przedmiot, stały termin i stawkę.</p>'}
    </section>
    <section class="card"><div class="card__head"><h2>Ostatnie lekcje</h2><span class="muted small">${unpaid.length} nieopłaconych</span></div>
      ${recent.length ? `<ul class="list">${recent.map((l) => {
        const s = state.students.find((x) => x.id === l.studentId);
        return `<li class="list-item"><div class="list-item__main"><div class="list-item__title">${esc(s ? s.name : 'Usunięty uczeń')}</div>
          <div class="list-item__meta">${fmtShort(l.date)}${l.time ? ' ' + esc(l.time) : ''}${l.topic ? ' · ' + esc(l.topic) : ''} · ${fmtMoney(l.rate || 0)}</div></div>
          <button type="button" class="pill ${l.paid ? 'pill--ok' : 'pill--warn'}" style="border:0" data-action="toggle-paid" data-id="${l.id}">${l.paid ? 'opłacona' : 'do zapłaty'}</button>
          <button type="button" class="habit__menu" data-action="delete-lesson" data-id="${l.id}" aria-label="Usuń lekcję">${icon('trash')}</button></li>`;
      }).join('')}</ul>` : '<p class="empty">Tu pojawią się przeprowadzone lekcje.</p>'}
    </section>
  </div>`;
};

/* ---------- WŁOSKI ---------- */
let quiz = null;

function newQuiz() {
  const words = allWords();
  const pool = words.filter(([it]) => !state.italian.known.includes(it));
  const source = pool.length ? pool : words;
  const correct = source[Math.floor(Math.random() * source.length)];
  const options = new Set([correct[1]]);
  while (options.size < Math.min(4, words.length)) options.add(words[Math.floor(Math.random() * words.length)][1]);
  quiz = { it: correct[0], pl: correct[1], options: [...options].sort(() => Math.random() - 0.5), answered: null };
}

VIEWS.wloski = () => {
  if (!quiz) newQuiz();
  const [it, pl] = wordOfDay();
  const now = new Date();
  const weekMin = Array.from({ length: 7 }, (_, i) => state.italian.minutes[keyOf(addDays(now, -i))] || 0).reduce((a, b) => a + b, 0);
  const total = Object.values(state.italian.minutes).reduce((a, b) => a + b, 0);
  const words = allWords();
  const streak = italianStreak();
  const score = state.italian.score[quiz.it] || 0;
  return `
  <div class="page-head row"><div><h1>Włoski ${ITALY_FLAG}</h1><p>Piano piano si va lontano – krok po kroku zajdziesz daleko.</p></div>
    <span class="spacer"></span><button type="button" class="btn btn--primary" data-action="italian-minutes">${icon('plus')} Minuty nauki</button></div>
  <div class="kpis">
    <div class="kpi"><div class="kpi__label">Seria</div><div class="kpi__value">${streak} ${plural(streak, 'dzień', 'dni', 'dni')}</div></div>
    <div class="kpi"><div class="kpi__label">Ten tydzień</div><div class="kpi__value">${weekMin} min</div></div>
    <div class="kpi"><div class="kpi__label">Łącznie</div><div class="kpi__value">${Math.floor(total / 60)} h ${total % 60} min</div></div>
    <div class="kpi"><div class="kpi__label">Opanowane słówka</div><div class="kpi__value">${state.italian.known.length} / ${words.length}</div></div>
  </div>
  <div class="grid-2">
    <section class="card">
      <div class="card__head"><div><h2>Fiszki</h2><p class="card__sub">3 dobre odpowiedzi = słówko opanowane</p></div><span class="pill">${score}/3</span></div>
      <div class="flash"><div><div class="flash__word">${esc(quiz.it)}</div><div class="muted small">Co to znaczy?</div></div></div>
      <div class="answers">${quiz.options.map((o) => {
        let cls = '';
        if (quiz.answered) cls = o === quiz.pl ? 'is-right' : o === quiz.answered ? 'is-wrong' : '';
        return `<button type="button" class="${cls}" data-action="quiz-answer" data-answer="${esc(o)}" ${quiz.answered ? 'disabled' : ''}>${esc(o)}</button>`;
      }).join('')}</div>
      ${quiz.answered ? `<div class="row" style="margin-top:12px"><span>${quiz.answered === quiz.pl ? 'Brava! 🎉' : `Poprawnie: <strong>${esc(quiz.pl)}</strong>`}</span><span class="spacer"></span>
        <button type="button" class="btn btn--primary btn--small" data-action="quiz-next">Następne</button></div>` : ''}
    </section>
    <div class="grid">
      <section class="card word"><div class="card__head"><h2>Parola del giorno</h2>${ITALY_FLAG}</div>
        <div class="word__it">${esc(it)}</div><div class="word__pl">${esc(pl)}</div></section>
      <section class="card"><div class="card__head"><h2>Moje słówka</h2></div>
        <div class="row" style="align-items:flex-end">
          <label class="field" style="flex:1;margin:0"><span>Po włosku</span><input id="new-it" placeholder="np. la vittoria"></label>
          <label class="field" style="flex:1;margin:0"><span>Po polsku</span><input id="new-pl" placeholder="np. zwycięstwo"></label>
          <button type="button" class="btn" data-action="add-word">Dodaj</button>
        </div>
        ${state.italian.custom.length ? `<ul class="list" style="margin-top:12px">${state.italian.custom.map((w, i) => `<li class="list-item">
          <div class="list-item__main"><span class="list-item__title">${esc(w.it)}</span> <span class="muted">– ${esc(w.pl)}</span></div>
          <button type="button" class="habit__menu" data-action="delete-word" data-i="${i}" aria-label="Usuń słówko">${icon('trash')}</button></li>`).join('')}</ul>`
          : '<p class="muted small">Dodawaj słówka z lekcji – trafią do fiszek.</p>'}
      </section>
    </div>
  </div>`;
};

/* ---------- KIBIC ---------- */
const COMPETITIONS = ['Ekstraklasa', 'Serie A', 'Liga Mistrzów', 'Liga Europy', 'Liga Konferencji', 'Puchar Polski', 'Coppa Italia', 'Superpuchar', 'Sparing'];

VIEWS.kibic = () => {
  const club = (team) => {
    const t = TEAMS[team];
    const next = nextMatch(team);
    const played = allMatches().filter((m) => m.team === team && m.score).sort((a, b) => b.date.localeCompare(a.date));
    const form = played.slice(0, 5).map((m) => {
      const r = matchResult(m);
      return `<span class="pill ${r === 'W' ? 'pill--ok' : r === 'P' ? 'pill--bad' : 'pill--warn'}" title="${esc(matchTitle(m))} ${esc(m.score)}">${r}</span>`;
    }).join('');
    return `<section class="card club-card club-card--${team}">
      <div class="card__head"><div><h2>${t.name}</h2><p class="card__sub muted">${t.nick}</p></div>
      <button type="button" class="btn btn--small" data-action="new-match" data-team="${team}">+ mecz</button></div>
      ${next ? `<div style="color:#fff;font-weight:500">${esc(matchTitle(next))}</div>
        <div class="muted small">${esc(next.comp || '')} · ${cap(fmtLong(parseKey(next.date)))}${next.time ? ', ' + esc(next.time) : ''}</div>
        <div class="countdown" style="color:#fff;margin-top:6px">${countdownText(next)}</div>`
        : '<p class="muted" style="margin:0">Brak zaplanowanego meczu. Dodaj termin z terminarza.</p>'}
      ${form ? `<div class="row" style="margin-top:12px"><span class="muted small">Forma:</span>${form}</div>` : ''}
    </section>`;
  };
  const all = allMatches().sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const k = todayKey();
  const upcoming = all.filter((m) => !m.score && m.date >= k);
  const past = all.filter((m) => m.score || m.date < k).reverse();
  const row = (m) => {
    const r = matchResult(m);
    return `<li class="list-item"><span class="pill ${m.team === 'lech' ? 'ev--lech' : 'ev--inter'}">${m.team === 'lech' ? 'Lech' : 'Inter'}</span>
      <div class="list-item__main"><div class="list-item__title">${esc(matchTitle(m))}</div>
      <div class="list-item__meta">${fmtShort(m.date)}${m.time ? ' ' + esc(m.time) : m.auto && !m.score ? ' · godz. do ustalenia' : ''} · ${esc(m.comp || '')}${m.round ? ' ' + esc(m.round) : ''} · ${m.home === 'away' ? 'wyjazd' : 'u siebie'}</div></div>
      ${m.score ? `<span class="score">${esc(m.score)}</span><span class="pill ${r === 'W' ? 'pill--ok' : r === 'P' ? 'pill--bad' : 'pill--warn'}">${r === 'W' ? 'wygrana' : r === 'P' ? 'porażka' : 'remis'}</span>` : ''}
      ${m.auto
        ? (m.date <= k ? `<button type="button" class="btn btn--small" data-action="auto-score" data-id="${esc(m.id)}">${m.score ? 'Popraw' : 'Wynik'}</button>` : '')
        : `<button type="button" class="btn btn--small" data-action="edit-match" data-id="${m.id}">${m.score ? 'Edytuj' : 'Wynik'}</button>`}</li>`;
  };
  return `
  <div class="page-head row"><div><h1>Kibic</h1><p>Kolejorz i Nerazzurri – terminy, odliczanie i forma.
    ${window.TERMINARZ ? `<br><span class="small">Terminarz ${esc(window.TERMINARZ.season || '')} wczytany automatycznie · aktualizacja ${esc(String(window.TERMINARZ.updated || '').slice(0, 10))}${autoMatches().some((m) => m.team === 'lech') ? ' · źródła: lechpoznan.pl, openfootball' : ' · Lech: dodaj mecze ręcznie (+ mecz)'}</span>` : ''}</p></div>
    <span class="spacer"></span>
    <button type="button" class="btn btn--small" data-action="set-theme" data-theme="lech">Motyw Kolejorz</button>
    <button type="button" class="btn btn--small" data-action="set-theme" data-theme="inter">Motyw Nerazzurri</button></div>
  <div class="grid-2">${club('lech')}${club('inter')}</div>
  <div class="grid-2" style="margin-top:16px">
    <section class="card"><div class="card__head"><h2>Nadchodzące</h2></div>
      ${upcoming.length ? `<ul class="list">${upcoming.map(row).join('')}</ul>` : '<p class="empty">Dodaj mecze z terminarza Ekstraklasy i Serie A.</p>'}</section>
    <section class="card"><div class="card__head"><h2>Rozegrane</h2></div>
      ${past.length ? `<ul class="list">${past.slice(0, 15).map(row).join('')}</ul>` : '<p class="empty">Po meczu kliknij „Wynik” i wpisz rezultat.</p>'}</section>
  </div>`;
};

/* ---------- DZIENNIK ---------- */
const MOODS = ['😔', '😕', '😐', '🙂', '😄'];
const PROMPTS = [
  'Za co jestem dziś wdzięczna?', 'Co dziś poszło lepiej, niż się spodziewałam?', 'Który uczeń mnie dziś zaskoczył?',
  'Czego się dziś nauczyłam?', 'Co mogę jutro odpuścić?', 'Jaki moment z dzisiaj chcę zapamiętać?',
];
let journalMood = 3;
let journalDraft = '';

VIEWS.dziennik = () => {
  const prompt = PROMPTS[new Date().getDate() % PROMPTS.length];
  const entries = [...state.journal].reverse().slice(0, 30);
  return `
  <div class="page-head"><h1>Dziennik</h1><p>Kilka zdań na koniec dnia wystarczy.</p></div>
  <div class="grid-2">
    <section class="card">
      <div class="card__head"><h2>Jak się dziś czujesz?</h2></div>
      <div class="moods" role="group" aria-label="Nastrój">${MOODS.map((m, i) => `<button type="button" aria-pressed="${journalMood === i}" data-action="mood" data-i="${i}" aria-label="Nastrój ${i + 1} z 5">${m}</button>`).join('')}</div>
      <label class="field" style="margin-top:14px"><span>${esc(prompt)}</span><textarea id="journal-text" rows="6" placeholder="Pisz swobodnie…">${esc(journalDraft)}</textarea></label>
      <button type="button" class="btn btn--primary" data-action="save-journal">Zapisz wpis</button>
    </section>
    <section class="card"><div class="card__head"><h2>Wcześniejsze wpisy</h2></div>
      ${entries.length ? `<div class="grid">${entries.map((e) => `<article class="entry">
        <div class="row"><span class="entry__date">${cap(fmtLong(parseKey(e.date)))}</span><span class="spacer"></span><span>${MOODS[e.mood] || ''}</span></div>
        <p>${esc(e.text)}</p></article>`).join('')}</div>` : '<p class="empty">Pierwszy wpis czeka 🌙</p>'}
    </section>
  </div>`;
};

/* ---------- NIEDZIELNY RESET ---------- */
let resetStep = 0;
let resetDraft = { wins: '', dump: '', focus: [], p1: '', p2: '', p3: '', treat: '' };
const RESET_STEPS = ['Podsumuj tydzień', 'Oczyść głowę', 'Cele', 'Zaplanuj'];

function weekStats() {
  const now = new Date();
  const days = Array.from({ length: 7 }, (_, i) => keyOf(addDays(now, -i)));
  return {
    habits: days.reduce((s, k) => s + doneCount(k), 0),
    possible: state.habits.length * 7,
    lessons: state.lessons.filter((l) => days.includes(l.date)).length,
    italian: days.reduce((s, k) => s + (state.italian.minutes[k] || 0), 0),
    water: days.reduce((s, k) => s + (state.water[k] || 0), 0),
  };
}

VIEWS.reset = () => {
  const st = weekStats();
  const steps = RESET_STEPS.map((s, i) => `<button type="button" class="steps__item ${i === resetStep ? 'is-active' : i < resetStep ? 'is-past' : ''}" data-action="reset-go" data-i="${i}"><i></i>${i + 1}. ${s}</button>`).join('');
  let body = '';
  if (resetStep === 0) {
    body = `<div class="kpis">
      <div class="kpi"><div class="kpi__label">Nawyki</div><div class="kpi__value">${st.habits}/${st.possible}</div></div>
      <div class="kpi"><div class="kpi__label">Korepetycje</div><div class="kpi__value">${st.lessons}</div></div>
      <div class="kpi"><div class="kpi__label">Włoski</div><div class="kpi__value">${st.italian} min</div></div>
      <div class="kpi"><div class="kpi__label">Szklanki wody</div><div class="kpi__value">${st.water}</div></div></div>
      <label class="field"><span>Co się udało w tym tygodniu? Z czego jesteś dumna?</span><textarea data-draft="wins" rows="5">${esc(resetDraft.wins)}</textarea></label>`;
  } else if (resetStep === 1) {
    body = `<label class="field"><span>Wyrzuć z głowy wszystko, co Cię zajmuje: sprawy, myśli, rzeczy do załatwienia. Bez porządkowania.</span>
      <textarea data-draft="dump" rows="9">${esc(resetDraft.dump)}</textarea></label>`;
  } else if (resetStep === 2) {
    body = `<p class="muted">Któremu celowi dasz trochę więcej uwagi w przyszłym tygodniu?</p>
      ${state.goals.length ? `<ul class="list">${state.goals.map((g) => `<li class="list-item">${ringSVG(goalProgress(g), g.icon)}
        <div class="list-item__main"><div class="list-item__title">${esc(g.title)}</div><div class="list-item__meta">${Math.round(goalProgress(g) * 100)}%</div></div>
        <button type="button" class="check" aria-pressed="${resetDraft.focus.includes(g.id)}" data-action="reset-focus" data-id="${g.id}" aria-label="Wybierz cel ${esc(g.title)}">${icon('check')}</button></li>`).join('')}</ul>`
        : '<p class="empty">Brak celów – możesz je dodać w zakładce Cele.</p>'}`;
  } else {
    body = `<p class="muted">Trzy najważniejsze rzeczy na przyszły tydzień:</p>
      ${[1, 2, 3].map((n) => `<label class="field"><span>Priorytet ${n}</span><input data-draft="p${n}" value="${esc(resetDraft['p' + n])}"></label>`).join('')}
      <label class="field"><span>Jedna miła rzecz tylko dla siebie</span><input data-draft="treat" value="${esc(resetDraft.treat)}" placeholder="np. kawa w ulubionej kawiarni, mecz z mężem"></label>`;
  }
  const last = state.resets[state.resets.length - 1];
  return `<div class="reset">
    <h1>Zamknij tydzień łagodnie</h1>
    <p class="muted">Dziesięć minut. Zaparz herbatę. ${new Date().getDay() !== 0 ? '(Najlepiej w niedzielę, ale każdy dzień jest dobry.)' : ''}</p>
    <div class="steps">${steps}</div>
    <section class="card">${body}
      <div class="row" style="margin-top:6px">
        ${resetStep > 0 ? '<button type="button" class="btn btn--ghost" data-action="reset-prev">Wstecz</button>' : ''}
        <span class="spacer"></span>
        ${resetStep < 3 ? '<button type="button" class="btn btn--primary" data-action="reset-next">Dalej</button>' : '<button type="button" class="btn btn--primary" data-action="reset-finish">Zakończ tydzień ✨</button>'}
      </div>
    </section>
    ${last ? `<section class="card" style="margin-top:16px"><div class="card__head"><h2>Poprzedni reset</h2><span class="muted small">${fmtShort(last.date)}</span></div>
      ${[last.p1, last.p2, last.p3].filter(Boolean).length ? `<ol style="margin:0;padding-left:20px">${[last.p1, last.p2, last.p3].filter(Boolean).map((p) => `<li>${esc(p)}</li>`).join('')}</ol>` : ''}
      ${last.treat ? `<p class="muted" style="margin-bottom:0">Dla siebie: ${esc(last.treat)}</p>` : ''}</section>` : ''}
  </div>`;
};

/* ---------- OSIĄGNIĘCIA ---------- */
VIEWS.osiagniecia = () => {
  const lv = levelInfo();
  const unlocked = BADGES.filter((b) => state.badges[b.id]).length;
  return `
  <div class="page-head"><h1>Osiągnięcia</h1><p>Twój ogród rośnie z każdym odhaczonym nawykiem, lekcją i słówkiem.</p></div>
  <section class="card">
    <div class="card__head"><div><h2>${lv.idx + 1}. ${lv.cur.name}</h2><p class="card__sub">${state.xp} XP${lv.next ? ` · następny poziom: ${lv.next.name} (${lv.next.xp} XP)` : ' · najwyższy poziom!'}</p></div></div>
    <div class="bar"><span style="width:${lv.pct * 100}%"></span></div>
    <div class="levels">${LEVELS.map((l, i) => `<span class="${i === lv.idx ? 'is-current' : i < lv.idx ? 'is-past' : ''}">${i + 1}. ${l.name}</span>`).join('')}</div>
  </section>
  <section class="card" style="margin-top:16px">
    <div class="card__head"><h2>Odznaki</h2><span class="muted small">${unlocked} / ${BADGES.length}</span></div>
    <div class="badges">${BADGES.map((b) => {
      const date = state.badges[b.id];
      return `<div class="badge badge--${b.tier || 'bronze'} ${date ? '' : 'is-locked'}">
        <span class="badge__coin">${icon(date ? b.icon : 'lock')}</span>
        <span class="badge__name">${b.name}</span>
        <span class="badge__desc">${date ? fmtShort(date) : b.desc}</span></div>`;
    }).join('')}</div>
  </section>
  <p class="muted small" style="margin-top:14px">Punkty: nawyk +10 · kamień milowy +15 · cel +100 · lekcja +5 · minuty włoskiego +1/5 min · fiszka +2 · wpis +10 · reset +50 · odznaka +25.</p>`;
};

/* ---------- USTAWIENIA ---------- */
VIEWS.ustawienia = () => `
  <div class="page-head"><h1>Ustawienia</h1><p>Dane zapisują się tylko w tej przeglądarce. Rób kopię co jakiś czas.</p></div>
  <div class="grid-2">
    <section class="card">
      <div class="card__head"><h2>Profil i wygląd</h2></div>
      <label class="field"><span>Imię (do powitania)</span><input id="set-name" value="${esc(state.name)}" placeholder="np. Kinga"></label>
      <label class="field"><span>Motyw</span>
        <select id="set-theme">
          <option value="kawa" ${state.theme === 'kawa' ? 'selected' : ''}>Kawa z mlekiem (beże i brązy)</option>
          <option value="ogrod" ${state.theme === 'ogrod' ? 'selected' : ''}>Ogród o zmierzchu (fiolet)</option>
          <option value="lech" ${state.theme === 'lech' ? 'selected' : ''}>Kolejorz (niebiesko-biały)</option>
          <option value="inter" ${state.theme === 'inter' ? 'selected' : ''}>Nerazzurri (czarno-niebieski)</option>
        </select></label>
      <label class="field"><span>Dzienny cel wody (szklanki)</span><input id="set-water" type="number" min="1" max="20" value="${state.waterGoal}"></label>
      <button type="button" class="btn btn--primary" data-action="save-settings">Zapisz</button>
    </section>
    <section class="card">
      <div class="card__head"><h2>Nawyki</h2><button type="button" class="btn btn--small" data-action="new-habit">+ nawyk</button></div>
      <ul class="list">${state.habits.map((h, i) => `<li class="list-item">${icon(h.icon)}
        <div class="list-item__main"><div class="list-item__title">${esc(h.name)}</div><div class="list-item__meta">${esc(h.target || '')}</div></div>
        <button type="button" class="habit__menu" data-action="move-habit" data-id="${h.id}" data-delta="-1" aria-label="Przesuń wyżej" ${i === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="habit__menu" data-action="edit-habit" data-id="${h.id}" aria-label="Edytuj">⋯</button></li>`).join('')}</ul>
    </section>
    <section class="card">
      <div class="card__head"><h2>Kopia zapasowa</h2></div>
      <p class="muted" style="margin-top:0">Plik JSON pozwala przenieść dane na inny telefon lub komputer.</p>
      <div class="row">
        <button type="button" class="btn" data-action="export">Pobierz kopię</button>
        <label class="btn">Wczytaj kopię<input type="file" id="import-file" accept="application/json,.json" hidden></label>
      </div>
      <hr style="border:0;border-top:1px solid var(--line);margin:18px 0">
      <button type="button" class="btn btn--danger" data-action="wipe">Usuń wszystkie dane</button>
    </section>
  </div>`;

/* ---------------------------------------------------------
   8. Render
   --------------------------------------------------------- */

function render() {
  // data-skin (nie data-theme), bo claude.ai ustawia własne data-theme na <html>
  document.documentElement.dataset.skin = state.theme;
  renderNav();
  const route = currentRoute();
  $('#view').innerHTML = VIEWS[route]();
}

/* ---------------------------------------------------------
   9. Okno dialogowe i powiadomienia
   --------------------------------------------------------- */

const modal = $('#modal');
let modalHandler = null;

function openModal(html, onSubmit) {
  $('#modal-body').innerHTML = html;
  modalHandler = onSubmit;
  if (!modal.open) modal.showModal();
  const first = modal.querySelector('input:not([type=hidden]), textarea, select');
  if (first) first.focus();
}

$('#modal-form').addEventListener('submit', (e) => {
  e.preventDefault();
  if (!modalHandler) return modal.close();
  const result = modalHandler(new FormData(e.target), e.target);
  if (result !== false) modal.close();
});

function toast(text, kind = '') {
  const el = document.createElement('div');
  el.className = `toast ${kind ? 'toast--' + kind : ''}`;
  el.textContent = text;
  const box = $('#toasts');
  box.append(el);
  while (box.children.length > 3) box.firstElementChild.remove();
  setTimeout(() => el.remove(), 3200);
}

function iconPicker(list, current) {
  return `<input type="hidden" name="icon" value="${esc(current)}">
    <div class="icon-pick" role="group" aria-label="Ikona">${list.map((ic) => `<button type="button" aria-pressed="${ic === current}" data-action="pick-icon" data-icon="${ic}" aria-label="Ikona ${ic}">${icon(ic)}</button>`).join('')}</div>`;
}

const modalActions = (label = 'Zapisz', extra = '') =>
  `<div class="modal__actions">${extra}<span class="spacer"></span><button type="button" class="btn btn--ghost" data-action="close-modal">Anuluj</button><button type="submit" class="btn btn--primary">${label}</button></div>`;

/* ---------- Formularze ---------- */
const HABIT_ICONS = ['language', 'book', 'walk', 'school', 'clipboard', 'bed', 'lotus', 'stretch', 'drop', 'heart', 'coffee', 'phone', 'coin', 'leaf', 'music', 'pen', 'star', 'moon'];

function habitForm(h) {
  const isNew = !h;
  h = h || { name: '', target: '', icon: 'leaf' };
  openModal(`<h2>${isNew ? 'Posadź nowy nawyk' : 'Edytuj nawyk'}</h2>
    <p class="lead">Mały i konkretny nawyk rośnie najlepiej.</p>
    <label class="field"><span>Nawyk</span><input name="name" value="${esc(h.name)}" placeholder="np. Słuchanie włoskiego podcastu" required></label>
    <label class="field"><span>Ile / jak często</span><input name="target" value="${esc(h.target)}" placeholder="np. 10 minut"></label>
    <div class="field"><span>Ikona</span>${iconPicker(HABIT_ICONS, h.icon)}</div>
    ${modalActions(isNew ? 'Posadź' : 'Zapisz', isNew ? '' : `<button type="button" class="btn btn--danger" data-action="delete-habit" data-id="${h.id}">Usuń</button>`)}`,
  (fd) => {
    const name = fd.get('name').trim();
    if (!name) { toast('Wpisz nazwę nawyku.'); return false; }
    if (isNew) {
      state.habits.push({ id: uid(), name, target: fd.get('target').trim(), icon: fd.get('icon'), flower: state.habits.length % FLOWERS.length, log: {} });
      toast('🌱 Posadzono nowy nawyk');
    } else {
      Object.assign(h, { name, target: fd.get('target').trim(), icon: fd.get('icon') });
    }
    commit();
  });
}

function goalForm(g) {
  const isNew = !g;
  const year = new Date().getFullYear() + (new Date().getMonth() === 11 ? 1 : 0);
  g = g || { title: '', why: '', icon: 'target', area: 'Brak', year, deadline: '', type: 'milestones', milestones: [], target: 10, current: 0, unit: '' };
  const ms = [...g.milestones.map((m) => m.t)];
  while (ms.length < 5) ms.push('');
  const examples = ['np. Zapisać się na kurs', 'np. Pierwsze 100 słówek', 'np. Rozmowa z Włochem', '', ''];
  openModal(`<h2>${isNew ? 'Nowy cel' : 'Edytuj cel'}</h2>
    <p class="lead">Duży albo mały. Dopisz, po co – to pomaga w trudniejsze dni.</p>
    <label class="field"><span>Cel</span><input name="title" value="${esc(g.title)}" placeholder="np. Zdać certyfikat CILS B1" required></label>
    <label class="field"><span>Dlaczego to ważne</span><textarea name="why" rows="2" placeholder="np. Żeby udowodnić sobie, że potrafię.">${esc(g.why)}</textarea></label>
    <div class="field"><span>Ikona</span>${iconPicker(GOAL_ICONS, g.icon)}</div>
    <div class="grid-3">
      <label class="field"><span>Obszar życia</span><select name="area">${AREAS.map((a) => `<option ${a === g.area ? 'selected' : ''}>${a}</option>`).join('')}</select></label>
      <label class="field"><span>Rok</span><input name="year" type="number" value="${esc(g.year)}"></label>
      <label class="field"><span>Termin (opcjonalnie)</span><input name="deadline" type="date" value="${esc(g.deadline)}"></label>
    </div>
    <div class="field"><span>Jak zmierzysz postęp?</span>
      <input type="hidden" name="type" value="${g.type}">
      <div class="seg"><button type="button" data-action="seg" data-name="type" data-value="milestones" aria-pressed="${g.type === 'milestones'}">Kamienie milowe</button>
      <button type="button" data-action="seg" data-name="type" data-value="number" aria-pressed="${g.type === 'number'}">Liczba</button></div>
    </div>
    <div data-show-for="type:milestones" ${g.type !== 'milestones' ? 'hidden' : ''}>
      <div class="ms-editor">${ms.map((t, i) => `<div class="ms-editor__row"><span>${i + 1}.</span><input name="ms" value="${esc(t)}" placeholder="${examples[i]}"></div>`).join('')}</div>
    </div>
    <div data-show-for="type:number" ${g.type !== 'number' ? 'hidden' : ''} class="grid-3">
      <label class="field"><span>Teraz</span><input name="current" type="number" min="0" value="${esc(g.current || 0)}"></label>
      <label class="field"><span>Cel</span><input name="target" type="number" min="1" value="${esc(g.target || 10)}"></label>
      <label class="field"><span>Jednostka</span><input name="unit" value="${esc(g.unit || '')}" placeholder="np. książek"></label>
    </div>
    ${modalActions(isNew ? 'Utwórz cel' : 'Zapisz', isNew ? '' : `<button type="button" class="btn btn--danger" data-action="delete-goal" data-id="${g.id}">Usuń</button>`)}`,
  (fd) => {
    const title = fd.get('title').trim();
    if (!title) { toast('Wpisz cel.'); return false; }
    const wasDone = !isNew && goalProgress(g) >= 1;
    const oldMs = g.milestones || [];
    const milestones = fd.getAll('ms').map((t) => t.trim()).filter(Boolean)
      .map((t) => ({ t, done: !!(oldMs.find((m) => m.t === t) || {}).done }));
    const data = {
      title, why: fd.get('why').trim(), icon: fd.get('icon'), area: fd.get('area'), year: fd.get('year'),
      deadline: fd.get('deadline'), type: fd.get('type'), milestones,
      current: Number(fd.get('current')) || 0, target: Math.max(1, Number(fd.get('target')) || 1), unit: fd.get('unit').trim(),
    };
    if (isNew) {
      state.goals.push({ id: uid(), createdAt: todayKey(), ...data });
      addXP(10, 'nowy cel');
    } else {
      Object.assign(g, data);
      if (!wasDone && goalProgress(g) >= 1) addXP(100, 'cel osiągnięty! 🏆');
    }
    commit();
  });
}

function studentForm(s) {
  const isNew = !s;
  s = s || { name: '', subject: 'angielski', level: '', day: 0, time: '', rate: 80, duration: 60, note: '' };
  openModal(`<h2>${isNew ? 'Nowy uczeń' : 'Edytuj ucznia'}</h2>
    <p class="lead">Stały termin sprawi, że lekcja pojawi się w kalendarzu i na ekranie „Dziś”.</p>
    <label class="field"><span>Imię i nazwisko</span><input name="name" value="${esc(s.name)}" required></label>
    <div class="grid-2">
      <label class="field"><span>Przedmiot</span><select name="subject">
        <option value="angielski" ${s.subject === 'angielski' ? 'selected' : ''}>Angielski</option>
        <option value="polski" ${s.subject === 'polski' ? 'selected' : ''}>Polski</option></select></label>
      <label class="field"><span>Klasa / poziom</span><input name="level" value="${esc(s.level)}" placeholder="np. 8 kl. – egzamin, B1"></label>
    </div>
    <div class="grid-3">
      <label class="field"><span>Stały dzień</span><select name="day">
        <option value="0">brak</option>${[1, 2, 3, 4, 5, 6, 7].map((d) => `<option value="${d}" ${Number(s.day) === d ? 'selected' : ''}>${DAY_NAMES[d]}</option>`).join('')}</select></label>
      <label class="field"><span>Godzina</span><input name="time" type="time" value="${esc(s.time)}"></label>
      <label class="field"><span>Stawka (zł)</span><input name="rate" type="number" min="0" step="5" value="${esc(s.rate)}"></label>
    </div>
    <label class="field"><span>Notatki (cele ucznia, materiały)</span><textarea name="note" rows="2">${esc(s.note)}</textarea></label>
    ${modalActions(isNew ? 'Dodaj ucznia' : 'Zapisz', isNew ? '' : `<button type="button" class="btn btn--danger" data-action="delete-student" data-id="${s.id}">Usuń</button>`)}`,
  (fd) => {
    const name = fd.get('name').trim();
    if (!name) { toast('Wpisz imię ucznia.'); return false; }
    const data = { name, subject: fd.get('subject'), level: fd.get('level').trim(), day: Number(fd.get('day')), time: fd.get('time'), rate: Number(fd.get('rate')) || 0, note: fd.get('note').trim() };
    if (isNew) state.students.push({ id: uid(), ...data });
    else Object.assign(s, data);
    commit();
  });
}

function lessonForm(studentId) {
  if (!state.students.length) { toast('Najpierw dodaj ucznia.'); studentForm(); return; }
  const s0 = state.students.find((s) => s.id === studentId) || state.students[0];
  openModal(`<h2>Zapisz lekcję</h2><p class="lead">Lekcja trafi do rozliczeń i kalendarza.</p>
    <label class="field"><span>Uczeń</span><select name="student">${state.students.map((s) => `<option value="${s.id}" ${s.id === s0.id ? 'selected' : ''}>${esc(s.name)} (${s.subject})</option>`).join('')}</select></label>
    <div class="grid-3">
      <label class="field"><span>Data</span><input name="date" type="date" value="${todayKey()}"></label>
      <label class="field"><span>Godzina</span><input name="time" type="time" value="${esc(s0.time || '')}"></label>
      <label class="field"><span>Stawka (zł)</span><input name="rate" type="number" min="0" value="${esc(s0.rate || 0)}"></label>
    </div>
    <label class="field"><span>Temat lekcji</span><input name="topic" placeholder="np. Present Perfect / rozprawka – argumenty"></label>
    <label class="row"><input type="checkbox" name="paid"> Opłacona</label>
    ${modalActions('Zapisz lekcję')}`,
  (fd) => {
    state.lessons.push({ id: uid(), studentId: fd.get('student'), date: fd.get('date') || todayKey(), time: fd.get('time'), rate: Number(fd.get('rate')) || 0, topic: fd.get('topic').trim(), paid: !!fd.get('paid') });
    addXP(5, 'lekcja');
    commit();
  });
}

function schoolForm() {
  openModal(`<h2>Zadanie w szkole</h2><p class="lead">Prace do sprawdzenia, przygotowanie lekcji, zebrania.</p>
    <label class="field"><span>Co</span><input name="title" placeholder="np. Rozprawki – „Lalka”" required></label>
    <div class="grid-3">
      <label class="field"><span>Rodzaj</span><select name="type">${Object.entries(SCHOOL_TYPES).map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select></label>
      <label class="field"><span>Klasa</span><input name="cls" placeholder="np. 8b"></label>
      <label class="field"><span>Liczba prac</span><input name="count" type="number" min="0" placeholder="np. 24"></label>
    </div>
    <label class="field"><span>Termin</span><input name="deadline" type="date"></label>
    ${modalActions('Dodaj')}`,
  (fd) => {
    const title = fd.get('title').trim();
    if (!title) { toast('Wpisz, co jest do zrobienia.'); return false; }
    state.school.push({ id: uid(), title, type: fd.get('type'), cls: fd.get('cls').trim(), count: fd.get('count'), deadline: fd.get('deadline'), done: false });
    commit();
  });
}

function matchForm(m, team) {
  const isNew = !m;
  m = m || { team: team || 'lech', opponent: '', date: todayKey(), time: '', home: 'home', comp: team === 'inter' ? 'Serie A' : 'Ekstraklasa', score: '' };
  openModal(`<h2>${isNew ? 'Nowy mecz' : 'Mecz'}</h2><p class="lead">Wpisz termin z terminarza – pokażę odliczanie.</p>
    <div class="grid-2">
      <label class="field"><span>Drużyna</span><select name="team"><option value="lech" ${m.team === 'lech' ? 'selected' : ''}>Lech Poznań</option><option value="inter" ${m.team === 'inter' ? 'selected' : ''}>Inter Mediolan</option></select></label>
      <label class="field"><span>Przeciwnik</span><input name="opponent" value="${esc(m.opponent)}" required></label>
    </div>
    <div class="grid-3">
      <label class="field"><span>Data</span><input name="date" type="date" value="${esc(m.date)}"></label>
      <label class="field"><span>Godzina</span><input name="time" type="time" value="${esc(m.time)}"></label>
      <label class="field"><span>Gdzie</span><select name="home"><option value="home" ${m.home !== 'away' ? 'selected' : ''}>u siebie</option><option value="away" ${m.home === 'away' ? 'selected' : ''}>na wyjeździe</option></select></label>
    </div>
    <div class="grid-2">
      <label class="field"><span>Rozgrywki</span><input name="comp" list="comps" value="${esc(m.comp)}"><datalist id="comps">${COMPETITIONS.map((c) => `<option value="${c}">`).join('')}</datalist></label>
      <label class="field"><span>Wynik (nasi : rywal)</span><input name="score" value="${esc(m.score)}" placeholder="np. 2:1" pattern="\\d+:\\d+"></label>
    </div>
    ${modalActions('Zapisz', isNew ? '' : `<button type="button" class="btn btn--danger" data-action="delete-match" data-id="${m.id}">Usuń</button>`)}`,
  (fd) => {
    const opponent = fd.get('opponent').trim();
    if (!opponent) { toast('Wpisz przeciwnika.'); return false; }
    const score = fd.get('score').replace(/\s/g, '').replace('-', ':');
    if (score && !/^\d+:\d+$/.test(score)) { toast('Wynik wpisz jako np. 2:1'); return false; }
    const data = { team: fd.get('team'), opponent, date: fd.get('date') || todayKey(), time: fd.get('time'), home: fd.get('home'), comp: fd.get('comp').trim(), score };
    if (isNew) state.matches.push({ id: uid(), ...data });
    else {
      const hadScore = !!m.score;
      Object.assign(m, data);
      if (!hadScore && score) toast(matchResult(m) === 'W' ? (m.team === 'lech' ? 'Kolejorz! 💙🤍' : 'Forza Inter! 🖤💙') : 'Następnym razem będzie lepiej 💙');
    }
    commit();
  });
}

function italianMinutesForm() {
  openModal(`<h2>Minuty włoskiego</h2><p class="lead">Aplikacja, lekcja, podcast, serial – wszystko się liczy.</p>
    <div class="row" style="margin-bottom:14px">${[5, 10, 15, 30, 45].map((n) => `<button type="button" class="btn btn--small" data-action="set-minutes" data-n="${n}">${n} min</button>`).join('')}</div>
    <label class="field"><span>Ile minut dziś?</span><input name="minutes" type="number" min="1" value="15"></label>
    ${modalActions('Dodaj')}`,
  (fd) => {
    const n = Math.max(0, Math.round(Number(fd.get('minutes')) || 0));
    if (!n) return false;
    const k = todayKey();
    state.italian.minutes[k] = (state.italian.minutes[k] || 0) + n;
    addXP(Math.max(1, Math.round(n / 5)), 'włoski');
    // Automatycznie odhaczamy nawyk „Włoski”, jeśli istnieje.
    const habit = state.habits.find((h) => h.icon === 'language');
    if (habit && !habit.log[k]) { habit.log[k] = 1; addXP(10, habit.name); }
    commit();
  });
}

function quickAdd() {
  const opts = [
    ['new-habit', 'Nawyk', 'leaf'], ['new-goal', 'Cel', 'target'], ['new-lesson', 'Lekcja', 'school'], ['new-student', 'Uczeń', 'users'],
    ['new-match', 'Mecz', 'ball'], ['new-school', 'Zadanie w szkole', 'clipboard'], ['italian-minutes', 'Minuty włoskiego', 'language'], ['go-journal', 'Wpis w dzienniku', 'pen'],
  ];
  openModal(`<h2>Szybko dodaj</h2><p class="lead">Co chcesz zapisać?</p>
    <div class="grid-2">${opts.map(([a, l, ic]) => `<button type="button" class="btn" style="justify-content:flex-start;border-radius:14px;padding:14px" data-action="${a}">${icon(ic)} ${l}</button>`).join('')}</div>`, null);
}

/* ---------------------------------------------------------
   10. Akcje (jeden wspólny nasłuch kliknięć)
   --------------------------------------------------------- */

const byId = (list, id) => list.find((x) => x.id === id);

/** Bezpieczne usuwanie: pierwsze kliknięcie „uzbraja” przycisk, drugie wykonuje akcję. */
function armed(el, text) {
  if (el.dataset.armed) return true;
  el.dataset.armed = '1';
  const old = el.innerHTML;
  el.textContent = text;
  el.classList.add('btn--danger');
  setTimeout(() => { if (el.isConnected) { delete el.dataset.armed; el.innerHTML = old; } }, 3500);
  return false;
}

const ACTIONS = {
  'close-modal': () => modal.close(),
  'quick-add': quickAdd,
  'pick-icon': (d, el) => {
    el.closest('.field').querySelector('input[name=icon]').value = d.icon;
    el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === el));
  },
  seg: (d, el) => {
    const form = el.closest('form');
    form.querySelector(`input[name=${d.name}]`).value = d.value;
    el.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b === el));
    form.querySelectorAll('[data-show-for]').forEach((box) => { box.hidden = box.dataset.showFor !== `${d.name}:${d.value}`; });
  },

  'toggle-habit': (d) => {
    const h = byId(state.habits, d.id);
    const k = todayKey();
    if (h.log[k]) { delete h.log[k]; addXP(-10); } else { h.log[k] = 1; addXP(10, h.name); }
    commit();
  },
  'new-habit': () => habitForm(),
  'edit-habit': (d) => habitForm(byId(state.habits, d.id)),
  'delete-habit': (d, el) => {
    if (!armed(el, 'Na pewno?')) return;
    state.habits = state.habits.filter((h) => h.id !== d.id);
    modal.close(); commit();
  },
  'move-habit': (d) => {
    const i = state.habits.findIndex((h) => h.id === d.id);
    if (i > 0) { [state.habits[i - 1], state.habits[i]] = [state.habits[i], state.habits[i - 1]]; commit(); }
  },
  water: (d) => {
    const k = todayKey();
    const before = state.water[k] || 0;
    state.water[k] = Math.max(0, Math.min(30, before + Number(d.delta)));
    if (before < state.waterGoal && state.water[k] >= state.waterGoal) addXP(10, 'cel wody 💧');
    commit();
  },

  'new-goal': () => goalForm(),
  'edit-goal': (d) => goalForm(byId(state.goals, d.id)),
  'delete-goal': (d, el) => {
    if (!armed(el, 'Na pewno?')) return;
    state.goals = state.goals.filter((g) => g.id !== d.id);
    modal.close(); commit();
  },
  'toggle-ms': (d) => {
    const g = byId(state.goals, d.id);
    const ms = g.milestones[Number(d.i)];
    ms.done = !ms.done;
    if (ms.done) {
      addXP(15, 'kamień milowy');
      if (goalProgress(g) >= 1) addXP(100, 'cel osiągnięty! 🏆');
    } else addXP(-15);
    commit();
  },
  'goal-step': (d) => {
    const g = byId(state.goals, d.id);
    const wasDone = goalProgress(g) >= 1;
    g.current = Math.max(0, (g.current || 0) + Number(d.delta));
    if (!wasDone && goalProgress(g) >= 1) addXP(100, 'cel osiągnięty! 🏆');
    else if (Number(d.delta) > 0) addXP(3);
    commit();
  },

  'new-student': () => studentForm(),
  'edit-student': (d) => studentForm(byId(state.students, d.id)),
  'delete-student': (d, el) => {
    if (!armed(el, 'Na pewno?')) return;
    state.students = state.students.filter((s) => s.id !== d.id);
    modal.close(); commit();
  },
  'new-lesson': () => lessonForm(),
  'lesson-done': (d) => {
    const s = byId(state.students, d.id);
    state.lessons.push({ id: uid(), studentId: s.id, date: todayKey(), time: s.time || '', rate: s.rate || 0, topic: '', paid: false });
    addXP(5, `lekcja: ${s.name}`);
    commit();
  },
  'toggle-paid': (d) => { const l = byId(state.lessons, d.id); l.paid = !l.paid; commit(); },
  'delete-lesson': (d, el) => {
    if (!armed(el, 'Na pewno?')) return;
    state.lessons = state.lessons.filter((l) => l.id !== d.id); commit();
  },

  'new-school': schoolForm,
  'toggle-school': (d) => {
    const t = byId(state.school, d.id);
    t.done = !t.done;
    addXP(t.done ? 10 : -10, t.done ? 'zrobione' : '');
    commit();
  },
  'delete-school': (d) => { state.school = state.school.filter((t) => t.id !== d.id); commit(); },

  'italian-minutes': italianMinutesForm,
  'set-minutes': (d, el) => { el.closest('form').querySelector('input[name=minutes]').value = d.n; },
  'quiz-answer': (d) => {
    quiz.answered = d.answer;
    if (d.answer === quiz.pl) {
      const sc = (state.italian.score[quiz.it] || 0) + 1;
      state.italian.score[quiz.it] = sc;
      if (sc >= 3 && !state.italian.known.includes(quiz.it)) { state.italian.known.push(quiz.it); toast(`✓ Opanowane: ${quiz.it}`); }
      addXP(2);
    } else {
      state.italian.score[quiz.it] = Math.max(0, (state.italian.score[quiz.it] || 0) - 1);
    }
    commit();
  },
  'quiz-next': () => { newQuiz(); render(); },
  'add-word': () => {
    const it = $('#new-it').value.trim(), pl = $('#new-pl').value.trim();
    if (!it || !pl) { toast('Wpisz słówko po włosku i po polsku.'); return; }
    state.italian.custom.push({ it, pl }); commit();
  },
  'delete-word': (d) => { state.italian.custom.splice(Number(d.i), 1); commit(); },

  'new-match': (d) => matchForm(null, d.team),
  'edit-match': (d) => matchForm(byId(state.matches, d.id)),
  'delete-match': (d, el) => {
    if (!armed(el, 'Na pewno?')) return;
    state.matches = state.matches.filter((m) => m.id !== d.id); modal.close(); commit();
  },
  'auto-score': (d) => {
    const m = autoMatches().find((x) => x.id === d.id);
    if (!m) return;
    openModal(`<h2>${esc(matchTitle(m))}</h2><p class="lead">${esc(m.comp)} · ${fmtShort(m.date)}</p>
      <label class="field"><span>Wynik (nasi : rywal)</span><input name="score" value="${esc(m.score)}" placeholder="np. 2:1"></label>
      ${modalActions('Zapisz')}`,
    (fd) => {
      const score = fd.get('score').replace(/\s/g, '').replace('-', ':');
      if (score && !/^\d+:\d+$/.test(score)) { toast('Wynik wpisz jako np. 2:1'); return false; }
      state.autoScores = { ...(state.autoScores || {}), [m.id]: score };
      commit();
    });
  },
  'set-theme': (d) => { state.theme = d.theme; commit(); toast(d.theme === 'lech' ? 'Kolejorz! 💙🤍' : 'Forza Inter! 🖤💙'); },

  'cal-move': (d) => { calCursor = new Date(calCursor.getFullYear(), calCursor.getMonth() + Number(d.delta), 1); render(); },
  'cal-today': () => { calCursor = new Date(new Date().getFullYear(), new Date().getMonth(), 1); calSelected = todayKey(); render(); },
  'cal-select': (d) => { calSelected = d.key; render(); },

  mood: (d) => {
    journalMood = Number(d.i);
    document.querySelectorAll('.moods button').forEach((b, i) => b.setAttribute('aria-pressed', i === journalMood));
  },
  'save-journal': () => {
    const text = $('#journal-text').value.trim();
    if (!text) { toast('Napisz choć jedno zdanie.'); return; }
    const k = todayKey();
    const first = !state.journal.some((e) => e.date === k);
    state.journal.push({ date: k, mood: journalMood, text });
    journalDraft = '';
    if (first) addXP(10, 'wpis w dzienniku');
    commit();
  },
  'go-journal': () => { modal.close(); location.hash = '#dziennik'; },

  'reset-go': (d) => { resetStep = Number(d.i); render(); },
  'reset-next': () => { resetStep = Math.min(3, resetStep + 1); render(); },
  'reset-prev': () => { resetStep = Math.max(0, resetStep - 1); render(); },
  'reset-focus': (d) => {
    const i = resetDraft.focus.indexOf(d.id);
    if (i >= 0) resetDraft.focus.splice(i, 1); else resetDraft.focus.push(d.id);
    render();
  },
  'reset-finish': () => {
    state.resets.push({ date: todayKey(), ...resetDraft, focus: [...resetDraft.focus] });
    resetDraft = { wins: '', dump: '', focus: [], p1: '', p2: '', p3: '', treat: '' };
    resetStep = 0;
    addXP(50, 'tydzień zamknięty ✨');
    commit();
  },

  'save-settings': () => {
    state.name = $('#set-name').value.trim();
    state.theme = $('#set-theme').value;
    state.waterGoal = Math.max(1, Math.min(20, Number($('#set-water').value) || 8));
    commit();
    toast('Zapisano ustawienia');
  },
  export: () => {
    openModal(`<h2>Kopia zapasowa</h2>
      <p class="lead">Skopiuj tekst i zachowaj go np. w notatkach lub mailu do siebie. Aby przywrócić dane, wklej go w polu poniżej i kliknij „Przywróć”.</p>
      <label class="field"><span>Dane (JSON)</span><textarea id="backup-text" name="backup" rows="8">${esc(JSON.stringify(state))}</textarea></label>
      <div class="modal__actions"><button type="button" class="btn" data-action="copy-backup">Kopiuj</button>
      <button type="button" class="btn" data-action="download-backup">Pobierz plik</button><span class="spacer"></span>
      <button type="submit" class="btn btn--primary">Przywróć z pola</button></div>`,
    (fd) => {
      try {
        const data = JSON.parse(fd.get('backup'));
        if (!Array.isArray(data.habits)) throw new Error('format');
        state = mergeState(data);
        commit();
        toast('Przywrócono dane z kopii');
      } catch (err) { toast('To nie jest poprawna kopia.'); return false; }
    });
  },
  'copy-backup': async () => {
    try { await navigator.clipboard.writeText($('#backup-text').value); toast('Skopiowano'); }
    catch (err) { $('#backup-text').select(); toast('Zaznaczono – skopiuj ręcznie (Ctrl+C)'); }
  },
  'download-backup': () => {
    try {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
      a.download = `moj-ogrod-${todayKey()}.json`;
      a.click();
    } catch (err) { toast('Pobieranie niedostępne – użyj „Kopiuj”.'); }
  },
  wipe: (d, el) => {
    if (!armed(el, 'Na pewno?')) return;
    try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* brak localStorage */ }
    state = defaultState();
    state.name = '';
    save();
    render();
    welcome();
  },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const fn = ACTIONS[el.dataset.action];
  if (!fn) return;
  e.preventDefault();
  fn(el.dataset, el);
});

/* Pola niedzielnego resetu zapisują się na bieżąco w szkicu. */
document.addEventListener('input', (e) => {
  const key = e.target.dataset && e.target.dataset.draft;
  if (key) resetDraft[key] = e.target.value;
  if (e.target.id === 'journal-text') journalDraft = e.target.value;
});

/* Import kopii zapasowej */
document.addEventListener('change', (e) => {
  if (e.target.id !== 'import-file' || !e.target.files[0]) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      if (!Array.isArray(data.habits)) throw new Error('Zły format');
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
      state = loadState();
      render();
      toast('Wczytano kopię zapasową');
    } catch (err) {
      toast('To nie jest poprawny plik kopii.');
    }
  };
  reader.readAsText(e.target.files[0]);
});

/* ---------------------------------------------------------
   11. Menu na telefonie, start
   --------------------------------------------------------- */

function setMenu(open) {
  $('#sidebar').classList.toggle('is-open', open);
  $('#scrim').hidden = !open;
  $('#menu-btn').setAttribute('aria-expanded', open);
}
$('#menu-btn').addEventListener('click', () => setMenu(true));
$('#scrim').addEventListener('click', () => setMenu(false));
$('#quick-add-btn').addEventListener('click', () => { setMenu(false); quickAdd(); });
$('#mobile-add').addEventListener('click', quickAdd);

let lastNarrow = window.innerWidth < 700;
window.addEventListener('resize', () => {
  const narrow = window.innerWidth < 700;
  if (narrow !== lastNarrow) { lastNarrow = narrow; render(); }
});

window.addEventListener('hashchange', () => {
  setMenu(false);
  render();
  window.scrollTo(0, 0);
});

function welcome() {
  if (state.name) return;
  openModal(`<h2>Benvenuta! 🌷</h2>
    <p class="lead">To Twój ogród: każdy odhaczony nawyk to kwiat, który zakwita. Jak masz na imię?</p>
    <label class="field"><span>Imię</span><input name="name" placeholder="np. Kinga" required></label>
    <label class="field"><span>Motyw</span><select name="theme">
      <option value="kawa">Kawa z mlekiem</option><option value="ogrod">Ogród o zmierzchu</option><option value="lech">Kolejorz</option><option value="inter">Nerazzurri</option></select></label>
    <div class="modal__actions"><button type="submit" class="btn btn--primary">Zaczynamy</button></div>`,
  (fd) => {
    const name = fd.get('name').trim();
    if (!name) { toast('Wpisz imię 🙂'); return false; }
    state.name = name;
    state.theme = fd.get('theme');
    commit();
  });
}

// Odświeżaj odliczanie i porę dnia co minutę (tylko gdy żadne okno nie jest otwarte).
setInterval(() => {
  const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (!modal.open && !typing) render();
}, 60000);

render();
welcome();
initCloud();
