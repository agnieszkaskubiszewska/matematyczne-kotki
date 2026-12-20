// Wspólne dane i odmiana słów do treści zadań.

export const WEEKDAYS = ['poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota', 'niedziela']

// imię w mianowniku, dopełniaczu (kogo?) i celowniku (komu?)
export const PEOPLE = [
  { n: 'Ola', g: 'Oli', d: 'Oli' },
  { n: 'Kuba', g: 'Kuby', d: 'Kubie' },
  { n: 'Zosia', g: 'Zosi', d: 'Zosi' },
  { n: 'Antek', g: 'Antka', d: 'Antkowi' },
  { n: 'Hania', g: 'Hani', d: 'Hani' },
  { n: 'Franek', g: 'Franka', d: 'Frankowi' },
  { n: 'Lena', g: 'Leny', d: 'Lenie' },
  { n: 'Staś', g: 'Stasia', d: 'Stasiowi' },
  { n: 'Maja', g: 'Mai', d: 'Mai' },
  { n: 'Tymek', g: 'Tymka', d: 'Tymkowi' },
]

// miesiące bez lutego – jego długość zależy od roku
export const MONTHS = [
  { name: 'marzec', of: 'marca', days: 31 },
  { name: 'kwiecień', of: 'kwietnia', days: 30 },
  { name: 'maj', of: 'maja', days: 31 },
  { name: 'czerwiec', of: 'czerwca', days: 30 },
  { name: 'lipiec', of: 'lipca', days: 31 },
  { name: 'sierpień', of: 'sierpnia', days: 31 },
  { name: 'wrzesień', of: 'września', days: 30 },
  { name: 'październik', of: 'października', days: 31 },
  { name: 'listopad', of: 'listopada', days: 30 },
  { name: 'grudzień', of: 'grudnia', days: 31 },
]

// Polska odmiana: 1 kotek, 2 kotki, 5 kotków, 22 kotki, 12 kotków
export function plural(n, one, few, many) {
  if (n === 1) return one
  const d = n % 10
  const t = n % 100
  return d >= 2 && d <= 4 && (t < 12 || t > 14) ? few : many
}

// Liczba z rzeczownikiem: cnt(5, 'kulkę|kulki|kulek') → "5 kulek"
export function cnt(n, forms) {
  return `${n} ${plural(n, ...forms.split('|'))}`
}

export function formatTime(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`
}
