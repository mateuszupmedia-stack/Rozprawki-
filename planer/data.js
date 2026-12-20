/* =========================================================
   Dane stałe: ikony, słówka włoskie, poziomy ogrodu,
   domyślne nawyki i krótkie motywacje.
   ========================================================= */

/* Ikony liniowe (viewBox 24×24, rysowane obrysem). */
const ICONS = {
  home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z',
  calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  target: 'M12 3a9 9 0 1 0 0 18 9 9 0 1 0 0-18zM12 7a5 5 0 1 0 0 10 5 5 0 1 0 0-10zM12 11a1 1 0 1 0 0 2 1 1 0 1 0 0-2z',
  book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  pen: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
  school: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2 9 2 12 0v-5',
  users: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 0 1 0 7M22 21c0-3-2-5-4-5.5',
  language: 'M4 5h9M8.5 3v2M6 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8M13 21l4-10 4 10M14.5 17h5',
  ball: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l3.5 2.5-1.3 4h-4.4l-1.3-4zM12 3v5M15.5 10.5l5-1.5M14.2 14.5l3 4.5M9.8 14.5l-3 4.5M8.5 10.5l-5-1.5',
  reset: 'M4 12a8 8 0 1 1 2.3 5.7M4 18v-6h6',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H4v1a4 4 0 0 0 4 4M16 6h4v1a4 4 0 0 1-4 4M12 13v4M8 21h8M9 17h6',
  settings: 'M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M14 4v4M8 10v4M16 16v4',
  drop: 'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',
  check: 'M5 12l5 5 9-10',
  flame: 'M12 3c1 4 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .5 2 1.5 3 2.5 3-.5-3 0-5 0-8z',
  moon: 'M20 14.5A8 8 0 1 1 9.5 4 6.5 6.5 0 0 0 20 14.5z',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  walk: 'M13 4a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM9 21l2-6 3 2v4M11 15l1-5 3 3h3M12 10l-4 2-1 3',
  coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1.2 0-2.2-.6-2.6-1.6M12 6.5v1.5M12 16v1.5',
  star: 'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
  rocket: 'M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 15l-3-3c1.5-4 5-8 13-9-1 8-5 11.5-9 13zM15 8.5a.5.5 0 1 0 0 1 .5.5 0 0 0 0-1z',
  plane: 'M3 13l18-8-6 16-3-6z',
  music: 'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  leaf: 'M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l8-8',
  bed: 'M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 10.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z',
  coffee: 'M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2 2 0 0 1 0 4h-2M8 3v3M12 3v3',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
  lotus: 'M12 20c-4 0-8-2-9-5 3 0 6 1 9 5zM12 20c4 0 8-2 9-5-3 0-6 1-9 5zM12 20c-2-3-2-8 0-12 2 4 2 9 0 12z',
  lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
  trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
  clipboard: 'M8 4h8v3H8zM6 5H5v16h14V5h-1M9 13l2 2 4-4',
  note: 'M5 3h10l4 4v14H5zM15 3v4h4M8 12h8M8 16h6',
  plus: 'M12 5v14M5 12h14',
  left: 'M15 5l-7 7 7 7',
  right: 'M9 5l7 7-7 7',
  stretch: 'M12 3a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3zM4 9l8 1 8-1M12 10v5l-3 6M12 15l3 6',
  pizza: 'M12 3l9 16H3zM9 11a1 1 0 1 0 0 .1M14 14a1 1 0 1 0 0 .1M11 16a1 1 0 1 0 0 .1',
  sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
};

/* Kolory i kształty kwiatów dla kart nawyków. */
const FLOWERS = [
  { type: 'tulip', color: '#f4a3b5' },
  { type: 'daisy', color: '#f6c453' },
  { type: 'round', color: '#a59bf0' },
  { type: 'spike', color: '#c9b8ff' },
  { type: 'daisy', color: '#ffffff' },
  { type: 'tulip', color: '#ff8a6b' },
  { type: 'round', color: '#7cc6f2' },
  { type: 'spike', color: '#f7b6d2' },
];

/* Domyślne nawyki – dopasowane do: polonistka, korepetycje, włoski. */
const DEFAULT_HABITS = [
  { name: 'Włoski', icon: 'language', target: '15 minut' },
  { name: 'Czytanie', icon: 'book', target: '20 stron' },
  { name: 'Spacer / ruch', icon: 'walk', target: '30 minut' },
  { name: 'Przygotowanie lekcji', icon: 'school', target: 'na jutro' },
  { name: 'Sprawdzanie prac', icon: 'clipboard', target: 'choć kilka' },
  { name: 'Sen', icon: 'bed', target: '7–8 godzin' },
  { name: 'Chwila dla siebie', icon: 'lotus', target: '10 minut' },
  { name: 'Rozciąganie', icon: 'stretch', target: '5 minut' },
];

/* Poziomy ogrodu – rosną razem z punktami XP. */
const LEVELS = [
  { name: 'Nasionko', xp: 0 },
  { name: 'Kiełek', xp: 60 },
  { name: 'Pąk', xp: 160 },
  { name: 'Rabatka', xp: 320 },
  { name: 'Łąka', xp: 520 },
  { name: 'Ogródek', xp: 800 },
  { name: 'Zagajnik', xp: 1150 },
  { name: 'Sad', xp: 1600 },
  { name: 'Gaj oliwny', xp: 2150 },
  { name: 'Las', xp: 2800 },
  { name: 'Puszcza', xp: 3600 },
  { name: 'Korony drzew', xp: 4600 },
  { name: 'Wiecznie zielony', xp: 6000 },
];

/* Słówka włoskie (włoski → polski). Codziennie jedno „słówko dnia”,
   a całość służy do fiszek. Dodane przez Ciebie słówka trafiają na koniec. */
const ITALIAN_WORDS = [
  ['ciao', 'cześć'], ['buongiorno', 'dzień dobry'], ['buonasera', 'dobry wieczór'],
  ['grazie mille', 'bardzo dziękuję'], ['per favore', 'proszę (prośba)'], ['prego', 'proszę (odpowiedź na dziękuję)'],
  ['scusa', 'przepraszam (nieformalnie)'], ['la scuola', 'szkoła'], ['l’insegnante', 'nauczyciel / nauczycielka'],
  ['lo studente', 'uczeń / student'], ['la lezione', 'lekcja'], ['il compito', 'zadanie domowe'],
  ['il libro', 'książka'], ['la penna', 'długopis'], ['il quaderno', 'zeszyt'],
  ['imparare', 'uczyć się'], ['insegnare', 'uczyć (kogoś)'], ['leggere', 'czytać'],
  ['scrivere', 'pisać'], ['parlare', 'mówić'], ['capire', 'rozumieć'],
  ['la parola', 'słowo'], ['la lingua', 'język'], ['la grammatica', 'gramatyka'],
  ['la partita', 'mecz'], ['la squadra', 'drużyna'], ['il tifoso', 'kibic'],
  ['lo stadio', 'stadion'], ['il gol', 'gol'], ['vincere', 'wygrywać'],
  ['perdere', 'przegrywać'], ['il pareggio', 'remis'], ['l’allenatore', 'trener'],
  ['nerazzurri', 'czarno-niebiescy (kibice Interu)'], ['forza!', 'naprzód! / dalej!'], ['la casa', 'dom'],
  ['la famiglia', 'rodzina'], ['il marito', 'mąż'], ['la moglie', 'żona'],
  ['l’amore', 'miłość'], ['felice', 'szczęśliwy / szczęśliwa'], ['stanco', 'zmęczony'],
  ['il caffè', 'kawa'], ['l’acqua', 'woda'], ['il pane', 'chleb'],
  ['la colazione', 'śniadanie'], ['la cena', 'kolacja'], ['delizioso', 'pyszny'],
  ['oggi', 'dziś'], ['domani', 'jutro'], ['ieri', 'wczoraj'],
  ['la settimana', 'tydzień'], ['il fine settimana', 'weekend'], ['la domenica', 'niedziela'],
  ['il mare', 'morze'], ['la montagna', 'góry'], ['il viaggio', 'podróż'],
  ['la città', 'miasto'], ['la strada', 'ulica / droga'], ['il treno', 'pociąg'],
  ['bello', 'piękny'], ['piano piano', 'powoli, krok po kroku'], ['in bocca al lupo', 'powodzenia (dosł. w paszczę wilka)'],
  ['crepi!', 'odpowiedź na „in bocca al lupo”'], ['magari', 'oby! / może'], ['allora', 'więc / no to'],
  ['dai!', 'no dalej! / daj spokój!'], ['che bello!', 'jak pięknie!'], ['ho capito', 'zrozumiałam / zrozumiałem'],
  ['non lo so', 'nie wiem'], ['va bene', 'w porządku'], ['a presto', 'do zobaczenia wkrótce'],
];

/* Krótkie myśli dnia (po polsku i po włosku). */
const QUOTES = [
  'Piano piano si va lontano – powoli zajdziesz daleko.',
  'Mały krok codziennie to więcej niż wielki raz w miesiącu.',
  'Chi va piano va sano e va lontano.',
  'Dziś wystarczy zrobić odrobinę.',
  'Odpoczynek też jest częścią planu.',
  'Nie musisz zdążyć ze wszystkim. Wybierz to, co ważne.',
  'Ogni fiore ha il suo tempo – każdy kwiat ma swój czas.',
];
