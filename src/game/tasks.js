import { BANK } from './bank.js'
import { makeEnglishTask } from './english.js'
import { pick, randInt as r, shuffle } from './random.js'
import { PEOPLE, WEEKDAYS, formatTime, plural } from './words.js'

export { WEEKDAYS, formatTime }

// Gracz ma drugą szansę przy każdym zadaniu, więc zadania są wymagające
// od pierwszego dnia: dodawanie i odejmowanie do 1000 (zawsze z przekroczeniem
// progu), mnożenie i dzielenie na wyższych liczbach z tabliczki (np. 8 · 9).
// Zadania z treścią są w bank.js.
const MAX_MISSING = 300

// Zadanie: { topic, text, answer, kind, long?, clock? }
// kind: 'number' – liczba; 'time' – godzina (answer w minutach od północy);
// 'time12' – godzina z tarczy zegara (rano/wieczór bez znaczenia);
// 'weekday' – dzień tygodnia (answer to indeks w WEEKDAYS);
// 'dayTime' – dzień tygodnia i godzina (answer: { day, minutes });
// 'choice' – wybór jednej z options (answer to indeks; słówka angielskie).
// tpl – nazwa szablonu z bazy zadań z treścią (bank.js).
// long – zadanie tekstowe, wyświetlane w karcie pod sceną zamiast w chmurce.

export const WEEKDAYS_SHORT = ['Pn', 'Wt', 'Śr', 'Cz', 'Pt', 'So', 'Nd']

export const TOPIC_LABELS = {
  add: 'Dodawanie',
  sub: 'Odejmowanie',
  mul: 'Mnożenie',
  div: 'Dzielenie',
  clock: 'Zegar',
  calendar: 'Kalendarz',
  travel: 'Podróż',
  money: 'Pieniądze',
  length: 'Długość',
  mass: 'Masa',
  capacity: 'Pojemność',
  roman: 'Liczby rzymskie',
  perimeter: 'Obwód',
  order: 'Kolejność działań',
  missing: 'Brakująca liczba',
  story: 'Zadanie tekstowe',
  english: 'Angielski',
}

const NAMES = PEOPLE.map((p) => p.n)

function toRoman(n) {
  const symbols = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']]
  let out = ''
  for (const [value, symbol] of symbols) {
    while (n >= value) {
      out += symbol
      n -= value
    }
  }
  return out
}

const t = formatTime
const variant = (rng, variants) => pick(rng, variants)(rng)

// przekroczenie progu dziesiątkowego przy dodawaniu i odejmowaniu
const carries = (a, b) => (a % 10) + (b % 10) > 10
const borrows = (a, b) => a % 10 < b % 10

// losuje do skutku, aż liczby spełnią warunek szablonu
function retry(make) {
  for (;;) {
    const task = make()
    if (task) return task
  }
}

const TOPICS = {
  add: (rng) =>
    variant(rng, [
      // dwie liczby trzycyfrowe
      (rng) =>
        retry(() => {
          const [a, b] = [r(rng, 125, 780), r(rng, 115, 680)]
          return a + b <= 1000 && carries(a, b) && { text: `${a} + ${b}`, answer: a + b }
        }),
      // trzycyfrowa i dwucyfrowa z przekroczeniem setki
      (rng) =>
        retry(() => {
          const [a, b] = [r(rng, 135, 890), r(rng, 35, 98)]
          const ok = a % 100 + b > 100 && (a % 10) + (b % 10) > 10
          return ok && { text: rng() < 0.5 ? `${a} + ${b}` : `${b} + ${a}`, answer: a + b }
        }),
      // trzy składniki
      (rng) =>
        retry(() => {
          const [a, b, c] = [r(rng, 110, 480), r(rng, 35, 190), r(rng, 26, 98)]
          return carries(a, b) && carries(a + b, c) && { text: `${a} + ${b} + ${c}`, answer: a + b + c }
        }),
    ]),
  sub: (rng) =>
    variant(rng, [
      // dwie liczby trzycyfrowe
      (rng) =>
        retry(() => {
          const [a, b] = [r(rng, 310, 990), r(rng, 115, 790)]
          return a - b >= 25 && borrows(a, b) && { text: `${a} − ${b}`, answer: a - b }
        }),
      // od pełnych setek
      (rng) => {
        const a = r(rng, 4, 10) * 100
        const b = r(rng, 12, a / 10 - 4) * 10 + r(rng, 1, 9)
        return { text: `${a} − ${b}`, answer: a - b }
      },
      // dwa odjemniki
      (rng) =>
        retry(() => {
          const [a, b, c] = [r(rng, 320, 900), r(rng, 115, 260), r(rng, 26, 98)]
          return a - b - c >= 15 && borrows(a, b) && borrows(a - b, c) && { text: `${a} − ${b} − ${c}`, answer: a - b - c }
        }),
    ]),
  mul(rng) {
    const a = r(rng, 6, 9)
    const b = r(rng, 4, 9)
    return rng() < 0.5
      ? { text: `${a} · ${b}`, answer: a * b }
      : { text: `${b} · ${a}`, answer: a * b }
  },
  div(rng) {
    const divisor = r(rng, 6, 9)
    const result = r(rng, 4, 9)
    return { text: `${divisor * result} : ${divisor}`, answer: result }
  },

  // dzień tygodnia i godzina po długiej podróży
  travel: (rng) => {
    const day = r(rng, 0, 6)
    const who = pick(rng, NAMES)
    const done = (start, plus, text) => {
      const total = start + plus
      return {
        text,
        kind: 'dayTime',
        answer: { day: (day + Math.floor(total / 1440)) % 7, minutes: total % 1440 },
      }
    }
    return variant(rng, [
      () => {
        const start = r(rng, 6, 20) * 60
        const days = r(rng, 1, 6)
        const hours = r(rng, 1, 12)
        return done(
          start,
          days * 1440 + hours * 60,
          `Jest ${WEEKDAYS[day]}, godzina ${t(start)}. ${who} wyrusza w podróż, która trwa ${days} ` +
            `${plural(days, 'dzień', 'dni', 'dni')} i ${hours} ${plural(hours, 'godzinę', 'godziny', 'godzin')}. ` +
            'W jaki dzień tygodnia i o której godzinie dociera na miejsce?',
        )
      },
      () => {
        const start = r(rng, 0, 23) * 60
        const hours = r(rng, 20, 80)
        return done(
          start,
          hours * 60,
          `Jest ${WEEKDAYS[day]}, godzina ${t(start)}. Pociąg jedzie ${hours} ` +
            `${plural(hours, 'godzinę', 'godziny', 'godzin')}. W jaki dzień tygodnia i o której godzinie dojeżdża?`,
        )
      },
      () => {
        const start = r(rng, 6, 20) * 60 + pick(rng, [0, 15, 30, 45])
        const days = r(rng, 2, 9)
        return done(
          start,
          days * 1440,
          `Jest ${WEEKDAYS[day]}, godzina ${t(start)}. ${who} podróżuje przez ${days} dni bez przerwy. ` +
            'Jaki będzie dzień tygodnia i która godzina, gdy podróż się skończy?',
        )
      },
    ])
  },

  roman: (rng) =>
    variant(rng, [
      (rng) => {
        const n = r(rng, 4, 39)
        return { text: `Jaką liczbę zapisano cyframi rzymskimi jako ${toRoman(n)}?`, answer: n }
      },
      (rng) => {
        const month = r(rng, 1, 12)
        return {
          text: `Na liście jest data ${r(rng, 1, 28)}.${toRoman(month)}. Który to miesiąc? Podaj jego numer.`,
          answer: month,
        }
      },
    ]),

  order: (rng) =>
    variant(rng, [
      (rng) => {
        const [a, b, c] = [r(rng, 10, 60), r(rng, 2, 9), r(rng, 2, 9)]
        return { text: `${a} + ${b} · ${c}`, answer: a + b * c }
      },
      (rng) => {
        const [a, b] = [r(rng, 3, 9), r(rng, 3, 9)]
        const c = r(rng, 2, Math.min(30, a * b - 1))
        return { text: `${a} · ${b} − ${c}`, answer: a * b - c }
      },
      (rng) => {
        const [a, b, c] = [r(rng, 2, 12), r(rng, 2, 12), r(rng, 2, 6)]
        return { text: `(${a} + ${b}) · ${c}`, answer: (a + b) * c }
      },
      (rng) => {
        const [c, q] = [r(rng, 2, 9), r(rng, 2, 9)]
        const a = r(rng, q + 1, q + 60)
        return { text: `${a} − ${c * q} : ${c}`, answer: a - q }
      },
      (rng) => {
        const b = r(rng, 10, 20)
        const [a, c] = [r(rng, 2, 9), r(rng, 2, b - 1)]
        return { text: `${a} · (${b} − ${c})`, answer: a * (b - c) }
      },
    ]),

  // równania z okienkiem – w tekście jest już znak "=" i "?"
  missing: (rng) =>
    variant(rng, [
      (rng) => {
        const a = r(rng, 20, 200)
        const b = r(rng, 15, MAX_MISSING - a)
        return { text: `? + ${b} = ${a + b}`, answer: a }
      },
      (rng) => {
        const a = r(rng, 50, MAX_MISSING)
        const x = r(rng, 10, a - 5)
        return { text: `${a} − ? = ${a - x}`, answer: x }
      },
      (rng) => {
        const [x, b] = [r(rng, 3, 9), r(rng, 4, 9)]
        return { text: `? · ${b} = ${x * b}`, answer: x }
      },
      (rng) => {
        const [b, c] = [r(rng, 2, 9), r(rng, 3, 9)]
        return { text: `? : ${b} = ${c}`, answer: b * c }
      },
      (rng) => {
        const [a, x] = [r(rng, 4, 9), r(rng, 3, 9)]
        return { text: `${a} · ? = ${a * x}`, answer: x }
      },
    ]),
}

// Kategorie do wyboru przed walką, pogrupowane jak w menu.
export const TOPIC_GROUPS = [
  { label: 'Liczenie', topics: ['add', 'sub', 'mul', 'div', 'order', 'missing'] },
  { label: 'Czas', topics: ['clock', 'calendar', 'travel'] },
  { label: 'Pieniądze i miary', topics: ['money', 'length', 'mass', 'capacity'] },
  { label: 'Inne', topics: ['roman', 'perimeter', 'story'] },
  { label: 'Angielski', topics: ['english'] },
]

export const ALL_TOPICS = TOPIC_GROUPS.flatMap((g) => g.topics)
export const MATH_TOPICS = ALL_TOPICS.filter((t) => t !== 'english')

// Słówka nie zabierają miejsca zadaniom matematycznym – dochodzą do nich
// jako dodatkowe szczury.
export const ENGLISH_EXTRA = 10

const SHORT_TOPICS = new Set(['add', 'sub', 'mul', 'div', 'order', 'missing'])

// Pamięć zadań, żeby się nie powtarzały – także między dniami.
// history (w zapisie gry): { keys, tpls } od najdawniejszych; tasks – zadania
// z trwającej walki. Im większy numer, tym później zadanie było użyte.
function makeMemory(history, tasks = []) {
  const memory = { keys: new Map(), tpls: new Map(), count: 0 }
  history?.tpls.forEach((tpl) => memory.tpls.set(tpl, memory.count++))
  history?.keys.forEach((key) => memory.keys.set(key, memory.count++))
  tasks.forEach((task) => remember(memory, task))
  return memory
}

function remember(memory, task) {
  memory.keys.set(hashKey(task), memory.count++)
  if (task.tpl) memory.tpls.set(task.tpl, memory.count++)
}

// Historia po skończonej walce: dopisujemy zadania, które gracz zobaczył.
const HISTORY_LIMIT = 3000
export function addToHistory(history, tasks) {
  const memory = makeMemory(history, tasks)
  const byAge = (map) => [...map].sort((a, b) => a[1] - b[1]).map(([key]) => key)
  return { keys: byAge(memory.keys).slice(-HISTORY_LIMIT), tpls: byAge(memory.tpls) }
}

// Szablony tematu od tego, którego nie było najdłużej (najpierw nieużyte).
function templatesByAge(rng, topic, memory) {
  const age = (id) => memory.tpls.get(`${topic}.${id}`) ?? -1
  return shuffle(rng, Object.keys(BANK[topic])).sort((a, b) => age(a) - age(b))
}

function fromBank(rng, topic, id) {
  const q = {
    r: (min, max) => r(rng, min, max),
    pick: (list) => pick(rng, list),
    people: (n) => shuffle(rng, PEOPLE).slice(0, n),
  }
  // skip – wylosowane liczby nie pasują do historyjki
  const { skip, ...task } = BANK[topic][id](q)
  return skip ? fromBank(rng, topic, id) : { ...task, tpl: `${topic}.${id}` }
}

function makeTask(rng, topic, memory) {
  // zadania spoza bazy mają jedno źródło, w bazie próbujemy kolejnych szablonów
  const sources = BANK[topic]
    ? templatesByAge(rng, topic, memory).map((id) => () => fromBank(rng, topic, id))
    : [() => (topic === 'english' ? makeEnglishTask(rng) : TOPICS[topic](rng))]
  let best
  let bestAge = Infinity
  // Szukamy zadania, którego jeszcze nie było. Gdy wszystkie już były (np. mała
  // tabliczka mnożenia), bierzemy to, które było najdawniej.
  for (const make of sources) {
    for (let tries = 0; tries < 200 && bestAge >= 0; tries++) {
      const task = { topic, kind: 'number', ...make() }
      const age = memory.keys.get(hashKey(task)) ?? -1
      if (age < bestAge) [best, bestAge] = [task, age]
    }
  }
  if (!SHORT_TOPICS.has(topic)) best.long = true
  remember(memory, best)
  return best
}

// Krótki skrót treści (FNV-1a), żeby historia zajmowała mało miejsca w zapisie.
function hashKey(task) {
  let h = 0x811c9dc5
  for (const ch of taskKey(task)) h = Math.imul(h ^ ch.codePointAt(0), 0x01000193)
  return (h >>> 0).toString(36)
}

function taskKey(task) {
  return task.clock ? `${task.text} ${task.clock.h}:${task.clock.m}` : task.text
}

// Ile szczurów przychodzi danego dnia: 30 z zadaniami z matematyki
// i 10 więcej, jeśli zaznaczono angielski.
export function ratsFor(topics, mathRats) {
  return mathRats + (topics.includes('english') ? ENGLISH_EXTRA : 0)
}

// Wybrane kategorie matematyczne dzielą się zadaniami po równo; przy nierównym
// podziale losujemy, które kategorie dostaną jedno zadanie więcej.
// Słówka angielskie to co czwarte zadanie (10 z 40), wymieszane z resztą.
// seen – zadania z trwającej walki (przy zmianie kategorii).
export function makeDayTasks(rng, count, topics = MATH_TOPICS, history = null, seen = []) {
  const memory = makeMemory(history, seen)
  const math = topics.filter((t) => t !== 'english')
  const english = topics.includes('english') ? Math.round((count * ENGLISH_EXTRA) / (30 + ENGLISH_EXTRA)) : 0
  const order = shuffle(rng, math)
  const list = Array.from({ length: count - english }, (_, i) => order[i % order.length])
  for (let i = 0; i < english; i++) list.push('english')
  return shuffle(rng, list).map((topic) => makeTask(rng, topic, memory))
}

// Zapasowe zadanie, gdy po błędach zabraknie zadań – zawsze z matematyki.
export function makeExtraTask(rng, tasks, topics = MATH_TOPICS, history = null) {
  const memory = makeMemory(history, tasks)
  const math = topics.filter((t) => t !== 'english')
  return makeTask(rng, pick(rng, math.length ? math : MATH_TOPICS), memory)
}

// ---------- Sprawdzanie i wyświetlanie odpowiedzi ----------

// "14:05", "14.05" albo "1405" → minuty od północy; "14" → 14:00
export function parseTime(input) {
  const parts = input.split(':')
  let h
  let m
  if (parts.length === 2) [h, m] = parts.map((p) => (p === '' ? NaN : Number(p)))
  else if (input.length <= 2) [h, m] = [Number(input), 0]
  else [h, m] = [Number(input.slice(0, -2)), Number(input.slice(-2))]
  if (!Number.isInteger(h) || !Number.isInteger(m) || h > 24 || m > 59) return null
  return (h * 60 + m) % 1440
}

export function needsTime(task) {
  return task.kind === 'time' || task.kind === 'time12' || task.kind === 'dayTime'
}

export function needsDay(task) {
  return task.kind === 'weekday' || task.kind === 'dayTime'
}

export function needsChoice(task) {
  return task.kind === 'choice'
}

// Trzeci parametr to wybrany przycisk: dzień tygodnia albo odpowiedź do wyboru.
export function isComplete(task, input, day) {
  if ((needsDay(task) || needsChoice(task)) && day === null) return false
  if (task.kind === 'weekday' || task.kind === 'choice') return true
  return input !== ''
}

export function checkAnswer(task, input, day) {
  switch (task.kind) {
    case 'time':
      return parseTime(input) === task.answer
    case 'time12':
      return parseTime(input) !== null && parseTime(input) % 720 === task.answer % 720
    case 'weekday':
    case 'choice':
      return day === task.answer
    case 'dayTime':
      return day === task.answer.day && parseTime(input) === task.answer.minutes
    default:
      return !input.includes(':') && Number(input) === task.answer
  }
}

export function answerText(task) {
  switch (task.kind) {
    case 'time':
      return formatTime(task.answer)
    case 'time12':
      // na tarczy zegara jest 12:05, a nie 0:05
      return formatTime(task.answer < 60 ? task.answer + 720 : task.answer)
    case 'weekday':
      return WEEKDAYS[task.answer]
    case 'choice':
      return task.options[task.answer]
    case 'dayTime':
      return `${WEEKDAYS[task.answer.day]}, ${formatTime(task.answer.minutes)}`
    default:
      return String(task.answer)
  }
}

export function givenText(task, input, day) {
  if (task.kind === 'weekday') return WEEKDAYS[day]
  if (task.kind === 'choice') return task.options[day]
  if (task.kind === 'dayTime') return `${WEEKDAYS[day]}, ${input}`
  return input
}
