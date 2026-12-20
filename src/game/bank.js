// Baza zadań z treścią dla klasy 3: każdy wpis to osobny typ zadania z własną
// historyjką, a liczby losują się za każdym razem. Typy wzorowane na tym, co
// ćwiczy się w klasie 3 (poradniki ORE) i w konkursach dla klas 2–4, treści są
// własne. Prawie wszystkie zadania wymagają co najmniej dwóch działań.
//
// Szablon dostaje q: { r(min, max), pick(lista), people(ile) } i zwraca
// { text, answer, kind?, clock? }. Nazwa szablonu trafia do historii gry
// (patrz memory w tasks.js), więc nie należy jej zmieniać bez potrzeby.
import { MONTHS, WEEKDAYS, cnt, formatTime as t, plural } from './words.js'

const THINGS = [
  'naklejkę|naklejki|naklejek',
  'kulkę|kulki|kulek',
  'muszelkę|muszelki|muszelek',
  'kartę|karty|kart',
  'pocztówkę|pocztówki|pocztówek',
]
const many = (forms) => forms.split('|')[2]

// czasownik do liczby: 23 ptaki siedzą, ale 25 ptaków siedzi
const verb = (n, one, few) => plural(n, one, few, one)

const DAYS = 'dzień|dni|dni'
const HOURS = 'godzinę|godziny|godzin'
const LITRES = 'litr|litry|litrów'
const KG = 'kilogram|kilogramy|kilogramów'
const BOXES = 'pudełko|pudełka|pudełek'
const PAGES = 'stronę|strony|stron'

const story = {
  // ---------- porównywanie: o ile więcej, ile razy więcej ----------
  moreTotal(q) {
    const [a, b] = q.people(2)
    const th = q.pick(THINGS)
    const [x, d] = [q.r(65, 180), q.r(16, 95)]
    return {
      text: `${a.n} ma ${cnt(x, th)}, a ${b.n} o ${d} więcej. Ile ${many(th)} mają razem?`,
      answer: 2 * x + d,
    }
  },
  lessThenMore(q) {
    const [a, b, c] = q.people(3)
    const th = q.pick(THINGS)
    const [x, d, e] = [q.r(70, 150), q.r(15, 45), q.r(16, 60)]
    return {
      text: `${a.n} ma ${cnt(x, th)}. ${b.n} ma o ${d} mniej niż ${a.n}, a ${c.n} o ${e} więcej niż ${b.n}. Ile ${many(th)} ma razem ta trójka?`,
      answer: x + (x - d) + (x - d + e),
    }
  },
  timesTotal(q) {
    const [a, b] = q.people(2)
    const th = q.pick(THINGS)
    const [x, k] = [q.r(7, 20), q.r(3, 5)]
    return { text: `${a.n} ma ${cnt(x, th)}, a ${b.n} ${k} razy więcej. Ile ${many(th)} mają razem?`, answer: x * (k + 1) }
  },
  timesDiff(q) {
    const [a, b] = q.people(2)
    const [x, k] = [q.r(6, 15), q.r(3, 6)]
    return {
      text: `${a.n} ma ${cnt(x, 'klocek|klocki|klocków')}, a ${b.n} ${k} razy więcej. O ile więcej klocków ma ${b.n} niż ${a.n}?`,
      answer: x * (k - 1),
    }
  },
  timesThenLess(q) {
    const [a, b, c] = q.people(3)
    const [x, k, d] = [q.r(12, 25), q.r(3, 4), q.r(8, 29)]
    return {
      text: `${a.n} ma ${cnt(x, 'znaczek|znaczki|znaczków')}, ${b.n} ${k} razy więcej niż ${a.n}, a ${c.n} o ${d} mniej niż ${b.n}. Ile znaczków ma ${c.n}?`,
      answer: x * k - d,
    }
  },
  timesFewer(q) {
    const [x, k, d] = [q.r(6, 12), q.r(3, 8), q.r(15, 60)]
    return {
      text: `Sad ma ${cnt(x * k, 'jabłoń|jabłonie|jabłoni')}. Grusz jest ${k} razy mniej niż jabłoni, a śliw o ${d} więcej niż grusz. Ile śliw rośnie w sadzie?`,
      answer: x + d,
    }
  },
  productsDiff(q) {
    const [a, b] = q.people(2)
    const [n, p, m] = [q.r(6, 9), q.r(8, 12), q.r(3, 5)]
    const s = q.r(5, 9)
    return {
      text: `${a.n} ma ${cnt(n, BOXES)} po ${p} kredek, a ${b.n} ${cnt(m, BOXES)} po ${s} kredek. O ile więcej kredek ma ${a.n}?`,
      answer: n * p - m * s,
    }
  },

  // ---------- suma i różnica, suma i iloraz, wyrównywanie ----------
  sumDiff(q) {
    const [a, b] = q.people(2)
    const th = q.pick(THINGS)
    const [x, d] = [q.r(25, 90), q.r(6, 40)]
    return {
      text: `${a.n} i ${b.n} mają razem ${cnt(2 * x + d, th)}. ${a.n} ma o ${d} więcej niż ${b.n}. Ile ${many(th)} ma ${b.n}?`,
      answer: x,
    }
  },
  sumRatio(q) {
    const [x, k] = [q.r(6, 20), q.r(2, 5)]
    return {
      text: `Na dwóch półkach ${verb(x * (k + 1), 'jest', 'są')} razem ${cnt(x * (k + 1), 'książka|książki|książek')}. Na dolnej jest ${k} razy więcej książek niż na górnej. Ile książek jest na dolnej półce?`,
      answer: x * k,
    }
  },
  equalize(q) {
    const [a, b] = q.people(2)
    const th = q.pick(THINGS)
    const [mid, x] = [q.r(30, 90), q.r(4, 22)]
    return {
      text: `${a.n} ma ${cnt(mid - x, th)}, a ${b.n} ${mid + x}. Ile ${many(th)} ${b.n} musi oddać ${a.d}, żeby każde z nich miało po tyle samo?`,
      answer: x,
    }
  },
  equalizeBack(q) {
    const [a, b] = q.people(2)
    const [y, x] = [q.r(20, 80), q.r(5, 18)]
    return {
      text: `${a.n} ma ${cnt(y + 2 * x, 'kartę|karty|kart')}. Gdy odda ${b.d} ${cnt(x, 'kartę|karty|kart')}, będą mieć po tyle samo. Ile kart ma teraz ${b.n}?`,
      answer: y,
    }
  },
  birdsMove(q) {
    const [half, x] = [q.r(15, 45), q.r(5, 12)]
    return {
      text: `Na dwóch drzewach ${verb(2 * half, 'siedzi', 'siedzą')} razem ${cnt(2 * half, 'ptak|ptaki|ptaków')}. Gdy z pierwszego drzewa na drugie przeleci ${x}, na obu będzie ich po tyle samo. Ile ptaków siedzi teraz na pierwszym drzewie?`,
      answer: half + x,
    }
  },
  pairs(q) {
    const [a, b, c] = q.people(3)
    const [x, y, z] = [q.r(15, 60), q.r(15, 60), q.r(15, 60)]
    return {
      text: `${a.n} i ${b.n} mają razem ${cnt(x + y, 'kulkę|kulki|kulek')}, a ${b.n} i ${c.n} razem ${y + z}. Cała trójka ma ${cnt(x + y + z, 'kulkę|kulki|kulek')}. Ile kulek ma ${b.n}?`,
      answer: y,
    }
  },

  // ---------- odstępy, kolejki, cięcia ----------
  treesSpan(q) {
    const [n, d] = [q.r(6, 11), q.r(3, 9)]
    return {
      text: `Wzdłuż alejki rośnie w jednym rzędzie ${n} drzew. Między sąsiednimi drzewami jest po ${d} m. Ile metrów jest od pierwszego do ostatniego drzewa?`,
      answer: (n - 1) * d,
    }
  },
  lampsCount(q) {
    const [n, d] = [q.r(5, 9), q.r(4, 10)]
    return {
      text: `Alejka w parku ma ${n * d} m długości. Wzdłuż niej co ${d} m stoi lampa, także na samym początku i na samym końcu. Ile lamp stoi przy alejce?`,
      answer: n + 1,
    }
  },
  logCuts(q) {
    const [n, m] = [q.r(5, 10), q.r(3, 9)]
    return {
      text: `Drwal tnie długą belkę na ${n} części. Jedno cięcie trwa ${cnt(m, 'minutę|minuty|minut')}. Ile minut zajmie mu całe cięcie?`,
      answer: (n - 1) * m,
    }
  },
  queueTimes(q) {
    const [x, k] = [q.r(5, 18), q.r(2, 4)]
    return {
      text: `Kotek Mruczek stoi w kolejce po mleko. Przed nim stoi ${x} kotków, a za nim ${k} razy więcej. Ile kotków stoi w całej kolejce?`,
      answer: x * (k + 1) + 1,
    }
  },
  queuePosition(q) {
    const [x, y] = [q.r(12, 38), q.r(12, 38)]
    return {
      text: `Pies Burek stoi w długim rzędzie psów. Jest ${x}. od początku i ${y}. od końca. Ile psów stoi w rzędzie?`,
      answer: x + y - 1,
    }
  },
  queueBetween(q) {
    const [a, b] = q.people(2)
    const [x, y, gap] = [q.r(5, 16), q.r(5, 16), q.r(6, 25)]
    return {
      text: `W kolejce do kina stoi ${cnt(x + y + gap, 'osoba|osoby|osób')}. ${a.n} zajmuje ${x}. miejsce od początku, a ${b.n} ${y}. miejsce od końca. Ile osób stoi między nimi?`,
      answer: gap,
    }
  },
  snail(q) {
    const b = q.r(1, 3)
    const a = b + q.r(1, 3)
    const n = q.r(4, 8)
    return {
      text: `Ślimak wspina się na słup o wysokości ${a + (n - 1) * (a - b)} m. Każdego dnia wchodzi ${a} m w górę, a każdej nocy zsuwa się o ${b} m. Którego dnia dotrze na szczyt? Podaj numer dnia.`,
      answer: n,
    }
  },
  pagesBetween(q) {
    const [from, n] = [q.r(28, 160), q.r(17, 75)]
    return {
      text: `${q.people(1)[0].n} czyta książkę od początku strony ${from} do końca strony ${from + n - 1}. Ile to stron?`,
      answer: n,
    }
  },

  // ---------- obliczanie od końca ----------
  guessAddTimes(q) {
    const [x, a, k] = [q.r(3, 15), q.r(3, 9), q.r(3, 5)]
    return {
      text: `${q.people(1)[0].n} myśli o pewnej liczbie. Dodaje do niej ${a}, a wynik mnoży przez ${k}. Wychodzi ${(x + a) * k}. Jaka to liczba?`,
      answer: x,
    }
  },
  guessTimesMinus(q) {
    const [x, k, b] = [q.r(6, 15), q.r(3, 8), q.r(4, 17)]
    return {
      text: `${q.people(1)[0].n} myśli o pewnej liczbie. Mnoży ją przez ${k}, a potem odejmuje ${b}. Wychodzi ${x * k - b}. Jaka to liczba?`,
      answer: x,
    }
  },
  guessDivPlus(q) {
    const [y, k, b] = [q.r(4, 12), q.r(3, 8), q.r(15, 60)]
    return {
      text: `${q.people(1)[0].n} myśli o pewnej liczbie. Dzieli ją przez ${k}, a potem dodaje ${b}. Wychodzi ${y + b}. Jaka to liczba?`,
      answer: y * k,
    }
  },
  wrongKey(q) {
    const [a, res] = [q.r(16, 85), q.r(40, 250)]
    return {
      text: `Robot miał dodać do pewnej liczby ${a}, ale pomylił się i odjął ${a}. Wyszło mu ${res}. Jaki wynik powinien otrzymać?`,
      answer: res + 2 * a,
    }
  },
  busBack(q) {
    const [end, off1, on1, off2] = [q.r(12, 30), q.r(5, 14), q.r(5, 18), q.r(5, 12)]
    const start = end + off2 - on1 + off1
    return {
      text: `Na pierwszym przystanku z autobusu wysiada ${off1} osób, a wsiada ${on1}. Na drugim wysiada ${off2} osób i nikt nie wsiada. Jedzie teraz ${cnt(end, 'osoba|osoby|osób')}. Ile osób jechało na początku?`,
      answer: start,
      skip: start < off1 + 3,
    }
  },
  busForward(q) {
    const [a, off1, on1, on2] = [q.r(25, 45), q.r(8, 17), q.r(5, 16), q.r(5, 12)]
    const off2 = 2 * q.r(3, 6)
    return {
      text: `Autobusem jedzie ${cnt(a, 'osoba|osoby|osób')}. Na pierwszym przystanku wysiada ${off1} osób, a wsiada ${on1}. Na drugim wysiada ${off2} osób, a wsiada ${on2}. Ile osób jedzie dalej?`,
      answer: a - off1 + on1 - off2 + on2,
    }
  },
  halfBack(q) {
    const [a] = q.people(1)
    const [rest, d] = [q.r(12, 45), q.r(5, 25)]
    return {
      text: `${a.n} oddaje siostrze połowę swoich cukierków, a potem zjada jeszcze ${d}. Zostaje ${rest}. Ile cukierków było na początku?`,
      answer: 2 * (rest + d),
    }
  },
  libraryBack(q) {
    const [start, out, back] = [q.r(350, 700), q.r(110, 240), q.r(35, 95)]
    return {
      text: `Biblioteka ma ${cnt(start, 'książkę|książki|książek')} na półkach. Wypożyczono ${out}, a potem część oddano i na półkach jest teraz ${start - out + back}. Ile książek oddano?`,
      answer: back,
    }
  },

  // ---------- połowa, ćwierć, reszta ----------
  halfThenGive(q) {
    const [half, d] = [q.r(30, 95), q.r(8, 27)]
    const [a, b] = q.people(2)
    return {
      text: `${a.n} ma ${cnt(2 * half, 'koralik|koraliki|koralików')}. Połowę zużywa na naszyjnik, a z pozostałych oddaje ${d} ${b.d}. Ile koralików zostaje?`,
      answer: half - d,
    }
  },
  halfOfHalf(q) {
    const x = q.pick([15, 20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 120, 150, 200])
    const [things, c1, c2, c3] = q.pick([
      ['tulipanów', 'czerwona', 'żółta', 'biała'],
      ['balonów', 'niebieska', 'zielona', 'srebrna'],
      ['kafelków', 'szara', 'granatowa', 'pomarańczowa'],
    ])
    return {
      text: `Z ${4 * x} ${things} połowa jest ${c1}, a połowa pozostałych ${c2}. Cała reszta jest ${c3}. Ile ${things} liczy ta reszta?`,
      answer: x,
    }
  },
  halfAndSome(q) {
    const half = q.r(12, 40) * 5
    const a = q.r(15, half - 10)
    return {
      text: `Hodowla liczy ${2 * half} rybek. Połowa to neonki, ${a} to welonki, a reszta to gupiki. Ile jest gupików?`,
      answer: half - a,
    }
  },
  chocolate(q) {
    const [rows, per] = [q.r(6, 9), q.r(5, 8)]
    const [gone, extra] = [q.r(2, 3), q.r(2, 4)]
    return {
      text: `Duża czekolada ma ${rows} rzędów po ${per} kostek. Dzieci zjadają ${gone} całe rzędy i jeszcze ${extra} kostki. Ile kostek zostaje?`,
      answer: (rows - gone) * per - extra,
    }
  },

  // ---------- mnożenie i dzielenie w dwóch krokach ----------
  twoKinds(q) {
    const [n, p, m, s] = [q.r(4, 9), q.r(6, 9), q.r(3, 8), q.r(5, 12)]
    return {
      text: `Do szkoły przywieziono ${cnt(n, BOXES)} po ${p} piłek i ${cnt(m, BOXES)} po ${s} piłek. Ile piłek przywieziono razem?`,
      answer: n * p + m * s,
    }
  },
  eatThenShare(q) {
    const [k, each] = [q.r(4, 8), q.r(4, 9)]
    const n = q.r(5, 9)
    const p = Math.floor((k * each) / n) + q.r(2, 3)
    const gone = n * p - k * each
    return {
      text: `Babcia upiekła ${n} blach ciastek, po ${p} na każdej. Przypaliło się ${gone}, więc je wyrzuciła, a resztę ułożyła po równo na ${cnt(k, 'talerz|talerze|talerzy')}. Ile ciastek leży na każdym talerzu?`,
      answer: each,
    }
  },
  joinShare(q) {
    const [a, b] = q.people(2)
    const [k, each] = [q.r(4, 9), q.r(6, 10)]
    const x = q.r(12, k * each - 10)
    return {
      text: `${a.n} ma ${cnt(x, 'cukierek|cukierki|cukierków')}, a ${b.n} ${k * each - x}. Wsypują je do jednej miski i dzielą po równo między ${cnt(k, 'osobę|osoby|osób')}. Ile cukierków dostaje każda osoba?`,
      answer: each,
    }
  },
  proportion(q) {
    const [n, p] = [q.r(3, 6), q.r(6, 12)]
    const m = n + q.r(2, 4)
    return {
      text: `W ${n} jednakowych pudełkach jest razem ${cnt(n * p, 'ołówek|ołówki|ołówków')}. Ile ołówków jest w ${m} takich pudełkach?`,
      answer: m * p,
    }
  },
  proportionTime(q) {
    const [n, p] = [q.r(3, 6), q.r(4, 9)]
    const m = n + q.r(2, 5)
    return {
      text: `Maszyna w ciągu ${n} minut nakleja ${cnt(n * p, 'etykietę|etykiety|etykiet')}. Ile etykiet naklei w ciągu ${m} minut, jeśli cały czas pracuje tak samo szybko?`,
      answer: m * p,
    }
  },
  packsNeeded(q) {
    const [p, n, have] = [q.r(6, 9), q.r(3, 9), q.r(12, 40)]
    return {
      text: `Na przyjęcie potrzeba ${cnt(p * n + have, 'kubek|kubki|kubków')}. W domu jest już ${have}. Kubki sprzedaje się w paczkach po ${p} sztuk. Ile paczek trzeba dokupić?`,
      answer: n,
    }
  },
  boxesCeil(q) {
    const [k, full] = [q.pick([6, 8, 9, 10]), q.r(4, 9)]
    const rest = q.r(1, k - 1)
    return {
      text: `Gospodarz ma ${cnt(k * full + rest, 'jajko|jajka|jajek')}. Do jednego pudełka mieści się ${k} jajek. Ile najmniej pudełek potrzebuje, żeby zapakować wszystkie jajka?`,
      answer: full + 1,
    }
  },
  leftover(q) {
    const [k, full] = [q.r(6, 9), q.r(5, 9)]
    const rest = q.r(1, k - 1)
    return {
      text: `${q.people(1)[0].n} robi bukiety po ${k} kwiatów. Ma ${cnt(k * full + rest, 'kwiat|kwiaty|kwiatów')} i układa jak najwięcej bukietów. Ile kwiatów zostaje?`,
      answer: rest,
    }
  },
  carsCeil(q) {
    const [cars, seats] = [q.r(4, 8), q.pick([4, 5, 6, 8])]
    const people = (cars - 1) * seats + q.r(1, seats - 1)
    const adults = q.r(2, 4)
    return {
      text: `Na wycieczkę jedzie ${people - adults} dzieci i ${adults} opiekunów. Jeden wagonik ma miejsca dla ${seats} osób. Ile najmniej wagoników potrzeba, żeby pojechali wszyscy naraz?`,
      answer: cars,
    }
  },
  tables(q) {
    const [x, y] = [q.r(3, 6), q.r(3, 8)]
    return {
      text: `W stołówce ${6 * x + 4 * y} dzieci zajęło wszystkie miejsca. Stoją tam duże stoliki dla 6 dzieci i małe dla 4 dzieci. Przy dużych stolikach siedzi razem ${6 * x} dzieci. Ile jest małych stolików?`,
      answer: y,
    }
  },
  cinemaFree(q) {
    const [rows, per] = [q.r(7, 10), q.r(8, 10)]
    const [a, b] = [q.r(16, 30), q.r(11, 24)]
    return {
      text: `W małym kinie jest ${rows} rzędów po ${per} miejsc. Dziewczynki zajęły ${cnt(a, 'miejsce|miejsca|miejsc')}, a chłopcy ${b}. Ile miejsc zostało wolnych?`,
      answer: rows * per - a - b,
    }
  },
  flats(q) {
    const [f, m, c] = [q.r(3, 6), q.r(3, 4), q.r(2, 4)]
    return {
      text: `Blok ma ${cnt(f, 'piętro|piętra|pięter')}. Na każdym piętrze są ${m} mieszkania, a w każdym mieszkaniu mieszkają ${c} osoby. Ile osób mieszka w tym bloku?`,
      answer: f * m * c,
    }
  },
  exchange(q) {
    const [n, a, b] = [q.r(2, 5), q.r(2, 5), q.r(2, 4)]
    return {
      text: `Dzieci wymieniają się zabawkami. Za jeden samochodzik daje się ${cnt(a, 'kartę|karty|kart')}, a za jedną kartę ${b} naklejki. Ile naklejek trzeba dać za ${n} ${n < 5 ? 'samochodziki' : 'samochodzików'}?`,
      answer: n * a * b,
    }
  },
  shelterWeek(q) {
    const [c, d] = [q.r(3, 6), q.r(2, 4)]
    const dogEats = q.r(2, 3)
    return {
      text: `W schronisku każdy kot zjada dziennie 1 puszkę karmy, a każdy pies ${dogEats} puszki. Jest tam tyle zwierząt: koty – ${c}, psy – ${d}. Ile puszek potrzeba na cały tydzień?`,
      answer: 7 * (c + d * dogEats),
    }
  },
  foodDays(q) {
    const [cats, each, days] = [q.r(3, 5), 2, q.r(4, 9)]
    return {
      text: `Opiekun kotków ma ${cnt(cats * each * days, 'saszetkę|saszetki|saszetek')} karmy. Opiekuje się ${cats} kotkami i każdemu daje ${each} saszetki dziennie. Na ile dni wystarczy karmy?`,
      answer: days,
    }
  },

  // ---------- książki, postępy, zbieranie ----------
  bookLeft(q) {
    const [d, p] = [q.r(5, 9), q.r(7, 12)]
    const left = q.r(25, 120)
    return {
      text: `Książka ma ${cnt(d * p + left, PAGES)}. ${q.people(1)[0].n} czyta po ${p} stron dziennie przez ${cnt(d, DAYS)}. Ile stron zostaje jeszcze do przeczytania?`,
      answer: left,
    }
  },
  bookDays(q) {
    const [p, n, read] = [q.r(6, 10), q.r(5, 9), q.r(35, 130)]
    return {
      text: `Książka ma ${cnt(read + p * n, PAGES)}. ${q.people(1)[0].n} ma już za sobą ${read} i postanawia czytać dalej po ${p} stron dziennie. Za ile dni skończy książkę?`,
      answer: n,
    }
  },
  growing(q) {
    const [x, d, n] = [q.r(8, 25), q.r(3, 9), q.r(3, 4)]
    return {
      text: `Pierwszego dnia ${q.people(1)[0].n} zbiera ${cnt(x, 'kasztan|kasztany|kasztanów')}, a każdego następnego dnia o ${d} więcej niż poprzedniego. Ile kasztanów zbierze razem przez ${n} dni?`,
      answer: n * x + (d * n * (n - 1)) / 2,
    }
  },
  doubling(q) {
    const [x, n] = [q.r(5, 14), q.r(3, 4)]
    return {
      text: `Pierwszego dnia zakwitło na łące ${x} maków, a każdego następnego dnia zakwitało 2 razy więcej nowych maków niż dzień wcześniej. Ile maków zakwitło razem przez ${n} dni?`,
      answer: x * (2 ** n - 1),
    }
  },
  threeClasses(q) {
    const [a, d, c] = [q.r(105, 180), q.r(16, 48), q.r(90, 170)]
    return {
      text: `Trzy klasy zebrały razem ${2 * a - d + c} kg makulatury. Klasa 3a zebrała ${a} kg, a klasa 3b o ${d} kg mniej niż 3a. Ile kilogramów zebrała klasa 3c?`,
      answer: c,
    }
  },
  concertTickets(q) {
    const [x, y, z] = [q.r(125, 260), q.r(85, 190), q.r(120, 280)]
    return {
      text: `Na koncert przygotowano ${cnt(x + y + z, 'bilet|bilety|biletów')}. W piątek sprzedano ${x}, a w sobotę ${y}. Ile biletów zostało do sprzedania?`,
      answer: z,
    }
  },
  threeDaysVisitors(q) {
    const [x, d, e] = [q.r(130, 240), q.r(25, 85), q.r(18, 75)]
    return {
      text: `Na wystawie kotów policzono zwiedzających: w piątek ${x}, w sobotę o ${d} więcej niż w piątek, a w niedzielę o ${e} mniej niż w sobotę. Ile osób zwiedziło wystawę w niedzielę?`,
      answer: x + d - e,
    }
  },

  // ---------- wiek ----------
  agesFuture(q) {
    const [child, k, y] = [q.r(7, 10), q.r(4, 5), q.r(3, 9)]
    return {
      text: `Mama ma ${cnt(child * k, 'rok|lata|lat')}, a jej dziecko jest ${k} razy młodsze. Ile lat będą mieć razem za ${cnt(y, 'rok|lata|lat')}?`,
      answer: child * k + child + 2 * y,
    }
  },
  ageDifference(q) {
    const [g, w] = [q.r(58, 75), q.r(6, 12)]
    const later = w + q.r(5, 15)
    return {
      text: `Dziadek ma ${cnt(g, 'rok|lata|lat')}, a wnuczka ${cnt(w, 'rok|lata|lat')}. Ile lat będzie mieć dziadek, gdy wnuczka skończy ${cnt(later, 'rok|lata|lat')}?`,
      answer: g + later - w,
    }
  },
  threeSisters(q) {
    const [x, d, e] = [q.r(4, 9), q.r(2, 4), q.r(2, 5)]
    return {
      text: `Trzy siostry mają razem ${cnt(3 * x + 2 * d + e, 'rok|lata|lat')}. Średnia jest o ${d} lata starsza od najmłodszej, a najstarsza o ${cnt(e, 'rok|lata|lat')} starsza od średniej. Ile lat ma najmłodsza?`,
      answer: x,
    }
  },

  // ---------- łamigłówki ----------
  legs(q) {
    const [h, s] = [q.r(8, 20), q.r(6, 15)]
    return {
      text: `Na podwórku są tylko kury i owce. Owiec jest ${s}, a kur ${h}. Ile nóg mają razem wszystkie te zwierzęta?`,
      answer: 2 * h + 4 * s,
    }
  },
  legsBack(q) {
    const [h, c] = [q.r(3, 8), q.r(2, 7)]
    return {
      text: `Na podwórku są tylko kury i krowy – razem ${h + c} zwierząt. Wszystkie razem mają ${cnt(2 * h + 4 * c, 'nogę|nogi|nóg')}. Ile jest krów?`,
      answer: c,
    }
  },
  digits(q) {
    const ones = q.r(1, 6)
    const d = q.r(1, 9 - ones)
    return {
      text: `W pewnej liczbie dwucyfrowej suma cyfr wynosi ${2 * ones + d}, a cyfra dziesiątek jest o ${d} większa od cyfry jedności. Jaka to liczba?`,
      answer: (ones + d) * 10 + ones,
    }
  },
  consecutive(q) {
    const m = q.r(9, 33)
    return {
      text: `Suma trzech kolejnych liczb wynosi ${3 * m}. Na przykład 4, 5 i 6 to trzy kolejne liczby. Jaka jest największa z szukanych liczb?`,
      answer: m + 1,
    }
  },
  sumMinusProduct(q) {
    const [a, b, c, d] = [q.r(110, 290), q.r(45, 180), q.r(6, 9), q.r(4, 9)]
    return {
      text: `Od sumy liczb ${a} i ${b} odejmij iloczyn liczb ${c} i ${d}. Jaki otrzymasz wynik?`,
      answer: a + b - c * d,
    }
  },
  handshakes(q) {
    const n = q.r(4, 7)
    const what = q.pick([
      ['Na boisku spotkało się', 'Każde podało rękę każdemu innemu dokładnie jeden raz. Ile było uścisków dłoni?'],
      ['W turnieju szachowym gra', 'Każde gra z każdym innym dokładnie jedną partię. Ile partii się odbędzie?'],
      ['Na podwórku bawi się', 'Każde zrobiło sobie jedno zdjęcie z każdym innym, zawsze tylko we dwoje. Ile powstało zdjęć?'],
    ])
    return { text: `${what[0]} ${n === 4 ? 'czworo' : n === 5 ? 'pięcioro' : n === 6 ? 'sześcioro' : 'siedmioro'} dzieci. ${what[1]}`, answer: (n * (n - 1)) / 2 }
  },
  outfits(q) {
    const [a, b, c] = [q.r(2, 5), q.r(2, 5), q.r(2, 3)]
    return {
      text: `Lalka ma ${cnt(a, 'bluzkę|bluzki|bluzek')}, ${cnt(b, 'spódnicę|spódnice|spódnic')} i ${cnt(c, 'kapelusz|kapelusze|kapeluszy')}. Na ile różnych sposobów można ją ubrać w jedną bluzkę, jedną spódnicę i jeden kapelusz?`,
      answer: a * b * c,
    }
  },
  catsAndDogs(q) {
    const [onlyC, onlyD, both] = [q.r(6, 14), q.r(5, 12), q.r(3, 8)]
    return {
      text: `Każde dziecko w klasie lubi koty albo psy, a niektóre lubią i koty, i psy. Koty lubi ${onlyC + both} dzieci, psy lubi ${onlyD + both}, a oba zwierzęta lubi ${both}. Ile dzieci jest w klasie?`,
      answer: onlyC + onlyD + both,
    }
  },
}

const money = {
  changeMany(q) {
    const [n, p, b] = [q.r(4, 8), q.r(4, 9), q.r(12, 25)]
    return {
      text: `${q.people(1)[0].n} kupuje ${cnt(n, 'zeszyt|zeszyty|zeszytów')} po ${p} zł i piórnik za ${b} zł. Płaci banknotem 100 zł. Ile złotych reszty dostaje?`,
      answer: 100 - n * p - b,
    }
  },
  priceFromChange(q) {
    const [n, p] = [q.r(4, 8), q.r(6, 12)]
    return {
      text: `Za ${cnt(n, 'jednakową książeczkę|jednakowe książeczki|jednakowych książeczek')} ${q.people(1)[0].n} płaci banknotem 100 zł i dostaje ${100 - n * p} zł reszty. Ile złotych kosztuje jedna książeczka?`,
      answer: p,
    }
  },
  sumDiff(q) {
    const [x, d] = [q.r(12, 60), q.r(8, 45)]
    const [a, b] = q.pick([['Piłka', 'skakanka'], ['Plecak', 'worek'], ['Kask', 'dzwonek'], ['Układanka', 'kolorowanka']])
    return {
      text: `${a} i ${b} kosztują razem ${2 * x + d} zł. ${a} kosztuje o ${d} zł więcej niż ${b}. Ile złotych kosztuje ${b}?`,
      answer: x,
    }
  },
  saving(q) {
    const [a, s, n] = [q.r(25, 90), q.r(6, 12), q.r(4, 9)]
    return {
      text: `${q.people(1)[0].n} zbiera na grę za ${a + s * n} zł. Ma już ${a} zł i co tydzień odkłada ${s} zł. Po ilu tygodniach uzbiera całą kwotę?`,
      answer: n,
    }
  },
  instalments(q) {
    const [n, rate, first] = [q.r(3, 8), q.r(3, 12) * 10, q.r(5, 25) * 10]
    return {
      text: `Rower kosztuje ${n * rate + first} zł. Tata wpłaca od razu ${first} zł, a resztę zapłaci w ${n} równych ratach. Ile złotych wynosi jedna rata?`,
      answer: rate,
      skip: n * rate + first > 1000,
    }
  },
  family(q) {
    const [p, d, c] = [q.r(18, 35), q.r(5, 11), q.r(2, 4)]
    return {
      text: `Bilet do zoo dla dorosłego kosztuje ${p} zł, a dla dziecka jest o ${d} zł tańszy. Ile złotych zapłacą za bilety 2 osoby dorosłe z ${c === 2 ? 'dwojgiem' : c === 3 ? 'trojgiem' : 'czworgiem'} dzieci?`,
      answer: 2 * p + c * (p - d),
    }
  },
  proportion(q) {
    const [n, p] = [q.r(3, 5), q.r(6, 12)]
    const m = n + q.r(2, 4)
    return { text: `Za ${cnt(n, 'porcję|porcje|porcji')} lodów trzeba zapłacić ${n * p} zł. Ile złotych kosztuje ${m} takich porcji?`, answer: m * p }
  },
  promo(q) {
    const [p, k] = [q.r(5, 12), q.r(2, 4)]
    return {
      text: `W sklepie jest promocja: kupujesz 3 soczki, a płacisz tylko za 2. Jeden soczek kosztuje ${p} zł. Ile złotych trzeba zapłacić za ${3 * k} soczków?`,
      answer: 2 * k * p,
    }
  },
  missingMoney(q) {
    const [a, b, c, miss] = [q.r(2, 4), q.r(3, 7), q.r(2, 8), q.r(9, 48)]
    return {
      text: `${q.people(1)[0].n} ma ${cnt(a, 'banknot|banknoty|banknotów')} po 20 zł, ${cnt(b, 'monetę|monety|monet')} po 5 zł i ${cnt(c, 'monetę|monety|monet')} po 2 zł. Ile złotych brakuje do zakupu hulajnogi za ${a * 20 + b * 5 + c * 2 + miss} zł?`,
      answer: miss,
    }
  },
  rollsChange(q) {
    const [n, g] = [q.r(3, 8), q.r(5, 11) * 10]
    const zl = Math.ceil((n * g + 10) / 100) + q.r(0, 2)
    return {
      text: `Bułka kosztuje ${g >= 100 ? (g === 100 ? '1 zł' : `1 zł ${g - 100} gr`) : `${g} gr`}. ${q.people(1)[0].n} ma ${zl} zł i kupuje ${cnt(n, 'bułkę|bułki|bułek')}. Ile groszy zostaje?`,
      answer: zl * 100 - n * g,
    }
  },
  mostStickers(q) {
    const [p, n, first] = [q.r(6, 9), q.r(3, 6), q.r(14, 30)]
    const rest = q.r(1, p - 1)
    return {
      text: `${q.people(1)[0].n} ma ${first + p * n + rest} zł. Kupuje album za ${first} zł, a za resztę chce kupić jak najwięcej paczek naklejek po ${p} zł. Ile paczek może kupić?`,
      answer: n,
    }
  },
  buyTogether(q) {
    const [a, b] = q.people(2)
    const [x, d] = [q.r(65, 140), q.r(12, 38)]
    const left = q.r(8, 45)
    return {
      text: `${a.n} ma ${x} zł, a ${b.n} o ${d} zł mniej. Kupują razem grę za ${2 * x - d - left} zł. Ile złotych im zostanie?`,
      answer: left,
    }
  },
  sale(q) {
    const [n, p, d] = [q.r(3, 8), q.r(5, 12), q.r(4, 18)]
    return {
      text: `Koszulka kosztowała ${p + d} zł, ale jej cenę obniżono o ${d} zł. Ile złotych trzeba teraz zapłacić za ${cnt(n, 'koszulkę|koszulki|koszulek')}?`,
      answer: n * p,
    }
  },
  setCheaper(q) {
    const [n, p, d] = [q.r(6, 9), q.r(5, 11), q.r(4, 15)]
    return {
      text: `Jeden samochodzik kosztuje ${p} zł, a zestaw ${n} takich samych samochodzików ${n * p - d} zł. Ile złotych można zaoszczędzić, kupując zestaw zamiast ${n} pojedynczych?`,
      answer: d,
    }
  },
  coinsChange(q) {
    const [a, b] = [q.r(2, 4), q.r(1, 3)]
    return {
      text: `Pani w banku rozmienia ${cnt(a, 'banknot|banknoty|banknotów')} po 20 zł i ${cnt(b, 'banknot|banknoty|banknotów')} po 50 zł na same monety po 5 zł. Ile monet wyda?`,
      answer: a * 4 + b * 10,
    }
  },
  twoPrices(q) {
    const [n, p, m, s] = [q.r(3, 6), q.r(5, 9), q.r(2, 5), q.r(6, 12)]
    return {
      text: `Mama kupuje sadzonki: ${cnt(n, 'bratek|bratki|bratków')} po ${p} zł i ${cnt(m, 'pelargonię|pelargonie|pelargonii')} po ${s} zł. Ile złotych wyda na wszystkie sadzonki?`,
      answer: n * p + m * s,
    }
  },
}

const length = {
  ribbonLeft(q) {
    const [m, n, c] = [q.r(2, 4), q.r(3, 6), q.r(15, 30)]
    return {
      text: `Wstążka ma ${m} m długości. ${q.people(1)[0].n} odcina z niej ${cnt(n, 'kawałek|kawałki|kawałków')} po ${c} cm. Ile centymetrów wstążki zostaje?`,
      answer: m * 100 - n * c,
    }
  },
  ribbonPieces(q) {
    const [m, c] = [q.r(2, 6), q.pick([20, 25, 50])]
    return { text: `Sznurek o długości ${m} m trzeba pociąć na kawałki po ${c} cm. Ile kawałków powstanie?`, answer: (m * 100) / c }
  },
  threeDayTrip(q) {
    const [a, d, c] = [q.r(95, 160), q.r(15, 60), q.r(80, 190)]
    return {
      text: `Trasa rowerowa ma ${2 * a + d + c} km. Pierwszego tygodnia rowerzyści przejeżdżają ${a} km, a drugiego o ${d} km więcej. Ile kilometrów zostaje im na trzeci tydzień?`,
      answer: c,
    }
  },
  tower(q) {
    const [n, h, s] = [q.r(5, 9), q.r(6, 11), q.r(60, 95)]
    return {
      text: `Na stole o wysokości ${s} cm stoi wieża z ${n} klocków. Każdy klocek ma ${h} cm wysokości. Ile centymetrów nad podłogą jest czubek wieży?`,
      answer: s + n * h,
    }
  },
  laps(q) {
    const [a, b] = q.people(2)
    const [x, l] = [q.r(2, 3), q.pick([100, 200, 150])]
    const y = x + q.r(1, 2)
    const extra = q.r(2, 9) * 10
    return {
      text: `Okrążenie boiska ma ${l} m. ${a.n} przebiega ${y} ${y < 5 ? 'okrążenia' : 'okrążeń'} i jeszcze ${extra} m, a ${b.n} ${x} okrążenia. O ile metrów więcej przebiega ${a.n}?`,
      answer: (y - x) * l + extra,
    }
  },
  thereAndBack(q) {
    const [k, n, e] = [q.r(4, 12), q.r(3, 5), q.r(12, 35)]
    return {
      text: `Pani Ewa ma do pracy ${k} km. Jeździła tam i z powrotem przez ${n} dni, a w sobotę pojechała jeszcze na wycieczkę o długości ${e} km. Ile kilometrów przejechała razem?`,
      answer: 2 * k * n + e,
    }
  },
  trainHalfHour(q) {
    const [v, h] = [q.pick([60, 80, 100, 120]), q.r(2, 4)]
    return {
      text: `Pociąg w ciągu godziny przejeżdża ${v} km. Ile kilometrów przejedzie w ciągu ${h} i pół godziny, jeśli cały czas jedzie tak samo szybko?`,
      answer: v * h + v / 2,
    }
  },
  approaching(q) {
    const [a, b, h, left] = [q.r(11, 18), q.r(11, 18), q.r(2, 3), q.r(8, 30)]
    return {
      text: `Dwoje rowerzystów dzieli ${(a + b) * h + left} km. Jadą naprzeciw siebie: jedno przejeżdża ${a} km w ciągu godziny, a drugie ${b} km. Ile kilometrów będzie ich dzielić po ${h} godzinach?`,
      answer: left,
    }
  },
  bookStack(q) {
    const [n, x, m, y] = [q.r(4, 8), q.r(8, 12), q.r(3, 6), q.r(15, 20)]
    return {
      text: `Na półce leży stos: ${cnt(n, 'cienka książka|cienkie książki|cienkich książek')} po ${x} mm i ${cnt(m, 'gruba|grube|grubych')} po ${y} mm. Ile milimetrów wysokości ma cały stos?`,
      answer: n * x + m * y,
    }
  },
  compareLengths(q) {
    const m = q.r(2, 6)
    const [a, b] = [q.r(3, 45), q.r(52, 96)]
    return {
      text: `Niebieska lina ma ${m} m ${a} cm, a czerwona ${m - 1} m ${b} cm. O ile centymetrów niebieska lina jest dłuższa?`,
      answer: 100 + a - b,
    }
  },
  unequalCut(q) {
    const [x, d] = [q.r(45, 180), q.r(12, 60)]
    return {
      text: `Deskę o długości ${2 * x + d} cm przecięto na dwie części. Jedna jest o ${d} cm dłuższa od drugiej. Ile centymetrów ma krótsza część?`,
      answer: x,
    }
  },
  plantGrowth(q) {
    const [a, d, w] = [q.r(25, 70), q.r(4, 9), q.r(4, 9)]
    return {
      text: `Słonecznik miał ${a} cm wysokości i co tydzień rósł o ${d} cm. Ile centymetrów brakowało mu do jednego metra po ${w} tygodniach?`,
      answer: 100 - a - d * w,
      skip: 100 - a - d * w < 3,
    }
  },
}

const mass = {
  basketHalf(q) {
    const [basket, half] = [q.r(8, 30) * 10, q.r(15, 35) * 10]
    return {
      text: `Koszyk pełen truskawek waży ${basket + 2 * half} g. Gdy zjedzono połowę truskawek, koszyk z resztą waży ${basket + half} g. Ile gramów waży pusty koszyk?`,
      answer: basket,
    }
  },
  bagsDiff(q) {
    const kg = q.r(3, 7)
    const [a, b] = [q.r(5, 40), q.r(45, 95)]
    return {
      text: `Arbuz waży ${kg} kg ${a} dag, a dynia ${kg - 1} kg ${b} dag. O ile dekagramów arbuz jest cięższy?`,
      answer: 100 + a - b,
    }
  },
  lift(q) {
    const [n, a, m, b] = [q.r(3, 6), q.pick([15, 20, 25]), q.r(3, 8), q.r(6, 12)]
    const left = q.r(15, 90)
    return {
      text: `Do windy towarowej można włożyć najwyżej ${n * a + m * b + left} kg. Są w niej już duże skrzynie – ${n} po ${a} kg, i małe – ${m} po ${b} kg. Ile kilogramów można jeszcze dołożyć?`,
      answer: left,
    }
  },
  cakes(q) {
    const [kg, n, x] = [q.r(2, 3), q.r(3, 6), q.r(18, 32)]
    return {
      text: `Cukiernik ma ${kg} kg mąki. Na jeden tort zużywa ${x} dag. Ile dekagramów mąki zostanie mu po upieczeniu ${n} tortów?`,
      answer: kg * 100 - n * x,
    }
  },
  catDog(q) {
    const [x, k] = [q.r(3, 8), q.r(3, 7)]
    return {
      text: `Pies i kot ważą razem ${cnt(x * (k + 1), KG)}. Pies jest ${k} razy cięższy od kota. Ile kilogramów waży pies?`,
      answer: x * k,
    }
  },
  bearsAndBall(q) {
    const [bear, ball] = [q.r(18, 60), q.r(12, 45)]
    return {
      text: `Dwa jednakowe misie i piłka ważą razem ${2 * bear + ball} dag. Jeden taki miś i ta sama piłka ważą ${bear + ball} dag. Ile dekagramów waży piłka?`,
      answer: ball,
    }
  },
  slices(q) {
    const [n, g] = [q.r(4, 8), q.r(2, 6)]
    const m = n + q.r(3, 8)
    return {
      text: `Zważono ${cnt(n, 'jednakowy plasterek|jednakowe plasterki|jednakowych plasterków')} sera. Razem ważą ${n * g} dag. Ile dekagramów waży ${m} takich plasterków?`,
      answer: m * g,
    }
  },
  foodDays(q) {
    const [kg, g] = [q.r(2, 6), q.pick([10, 20, 25, 50])]
    return {
      text: `Worek karmy waży ${kg} kg. Kotki zjadają codziennie ${g} dag karmy. Na ile dni wystarczy cały worek?`,
      answer: (kg * 100) / g,
    }
  },
  applesPrice(q) {
    const [p, k] = [2 * q.r(2, 9), q.r(2, 6)]
    return {
      text: `Kilogram winogron kosztuje ${p} zł. Ile złotych trzeba zapłacić za ${k} i pół kilograma winogron?`,
      answer: p * k + p / 2,
    }
  },
  toKilogram(q) {
    const [a, b] = [q.r(14, 45) * 10, q.r(14, 45) * 10]
    return {
      text: `Na wadze leży jogurt o masie ${a} g i ser o masie ${b} g. Ile gramów brakuje do pełnego kilograma?`,
      answer: 1000 - a - b,
    }
  },
  sumBags(q) {
    const [a, b, c, d] = [q.r(1, 4), q.r(45, 95), q.r(1, 4), q.r(56, 95)]
    return {
      text: `Torba z gruszkami waży ${a} kg ${b} dag, a torba ze śliwkami ${c} kg ${d} dag. Ile dekagramów ważą razem?`,
      answer: (a + c) * 100 + b + d,
    }
  },
  potatoes(q) {
    const [n, p, d] = [q.r(5, 9), q.r(8, 12), q.r(12, 40)]
    return {
      text: `Rolnik ma ${n} worków ziemniaków po ${p} kg. Sprzedał ${d} kg, a resztę podzielił po równo na 2 przyczepy. Ile kilogramów ziemniaków jest na jednej przyczepie?`,
      answer: (n * p - d) / 2,
      skip: (n * p - d) % 2 !== 0 || n * p - d < 12,
    }
  },
}

const capacity = {
  quarterGlasses(q) {
    const [l, n] = [q.r(3, 8), q.r(5, 11)]
    return {
      text: `W dzbanie ${verb(l, 'jest', 'są')} ${cnt(l, LITRES)} soku. Nalano z niego ${n} szklanek po ćwierć litra. Ile takich szklanek można jeszcze napełnić?`,
      answer: 4 * l - n,
    }
  },
  equalBarrels(q) {
    const [mid, x] = [q.r(25, 80), q.r(4, 19)]
    return {
      text: `W pierwszej beczce ${verb(mid + x, 'jest', 'są')} ${cnt(mid + x, LITRES)} wody, a w drugiej ${mid - x}. Ile litrów trzeba przelać z pierwszej do drugiej, żeby w obu było po tyle samo?`,
      answer: x,
    }
  },
  wateringCans(q) {
    const [n, a, m, b] = [q.r(4, 8), q.r(6, 9), q.r(3, 6), q.r(10, 12)]
    const left = q.r(12, 70)
    return {
      text: `W beczce ${verb(n * a + m * b + left, 'jest', 'są')} ${cnt(n * a + m * b + left, LITRES)} deszczówki. Do podlewania zużyto ${cnt(n, 'konewkę|konewki|konewek')} po ${a} litrów i ${cnt(m, 'wiadro|wiadra|wiader')} po ${b} litrów. Ile litrów zostało?`,
      answer: left,
    }
  },
  mixedBottles(q) {
    const [n, m] = [2 * q.r(2, 7), q.r(3, 9)]
    return {
      text: `Na piknik zabrano wodę: ${cnt(n, 'butelkę|butelki|butelek')} po pół litra i ${cnt(m, 'butelkę|butelki|butelek')} po 2 litry. Ile litrów wody zabrano?`,
      answer: n / 2 + 2 * m,
    }
  },
  aquarium(q) {
    const [a, n, k] = [q.r(6, 9), q.r(3, 5), q.r(2, 6)]
    return {
      text: `Akwarium mieści ${cnt(a * (n + k), LITRES)} wody. Wlano już ${n} ${n < 5 ? 'pełne wiadra' : 'pełnych wiader'} po ${a} litrów. Ile takich wiader trzeba jeszcze wlać, żeby było pełne?`,
      answer: k,
    }
  },
  leak(q) {
    const [b, net, n] = [q.r(2, 4), q.r(4, 8), q.r(5, 10)]
    return {
      text: `Do pustego zbiornika na ${cnt(net * n, LITRES)} wlewa się co minutę ${cnt(net + b, LITRES)} wody, ale przez dziurę co minutę ${b} litry wyciekają. Po ilu minutach zbiornik będzie pełny?`,
      answer: n,
    }
  },
  partyJuice(q) {
    const [n, k] = [4 * q.r(2, 6), q.r(2, 3)]
    return {
      text: `Na przyjęciu jest ${n} dzieci. Każde wypija ${k} szklanki soku po ćwierć litra. Ile litrów soku wypijają razem?`,
      answer: (n * k) / 4,
    }
  },
  barrelBack(q) {
    const [rest, x] = [q.r(12, 40), q.r(6, 25)]
    return {
      text: `Z pełnej beczki zużyto połowę wody, a potem jeszcze ${cnt(x, LITRES)}. W beczce ${verb(rest, 'zostało', 'zostały')} ${cnt(rest, LITRES)}. Ile litrów wody było na początku?`,
      answer: 2 * (rest + x),
    }
  },
  juicePrice(q) {
    const [p, n] = [2 * q.r(2, 6), 2 * q.r(3, 6)]
    return {
      text: `Litr soku kosztuje ${p} zł. Ile złotych kosztuje ${n} butelek po pół litra, jeśli cena za litr jest taka sama?`,
      answer: (n * p) / 2,
    }
  },
  soup(q) {
    const [l, eaten] = [q.r(4, 9), q.r(3, 7)]
    return {
      text: `W garnku ${verb(l, 'jest', 'są')} ${cnt(l, LITRES)} zupy. Na każdy talerz nalewa się pół litra. Nalano już tyle talerzy: ${eaten}. Ile talerzy zupy można jeszcze nalać?`,
      answer: 2 * l - eaten,
    }
  },
}

const perimeter = {
  shorterSide(q) {
    const a = q.r(14, 45)
    const d = q.r(3, a - 5)
    return {
      text: `Jeden bok prostokąta ma ${a} cm, a drugi jest o ${d} cm krótszy. Ile centymetrów ma obwód tego prostokąta?`,
      answer: 2 * (2 * a - d),
    }
  },
  timesLonger(q) {
    const [a, k] = [q.r(4, 12), q.r(2, 4)]
    return {
      text: `Krótszy bok prostokąta ma ${a} cm, a dłuższy jest ${k} razy dłuższy. Ile centymetrów ma obwód tego prostokąta?`,
      answer: 2 * a * (k + 1),
    }
  },
  otherSide(q) {
    const [a, b] = [q.r(6, 30), q.r(5, 30)]
    return {
      text: `Prostokąt ma obwód ${2 * (a + b)} cm. Jeden z jego boków ma ${a} cm. Ile centymetrów ma drugi bok?`,
      answer: b,
    }
  },
  sameAsSquare(q) {
    const s = q.r(8, 25)
    const a = s + q.r(2, s - 3)
    return {
      text: `Kwadrat o boku ${s} cm i prostokąt mają takie same obwody. Dłuższy bok prostokąta ma ${a} cm. Ile centymetrów ma krótszy bok prostokąta?`,
      answer: 2 * s - a,
    }
  },
  wire(q) {
    const x = q.r(1, 6)
    const triangle = q.pick([true, false])
    return {
      text: `Drut o długości ${24 * x} cm przecięto na dwie równe części. Z jednej zrobiono kwadrat, a z drugiej trójkąt o trzech równych bokach. Ile centymetrów ma bok ${triangle ? 'trójkąta' : 'kwadratu'}?`,
      answer: triangle ? 4 * x : 3 * x,
    }
  },
  gate(q) {
    const [a, b, g] = [q.r(15, 60), q.r(12, 45), q.r(2, 4)]
    return {
      text: `Prostokątny ogród ma boki ${a} m i ${b} m. Dookoła stanie płot, ale na bramę trzeba zostawić ${g} m bez płotu. Ile metrów płotu potrzeba?`,
      answer: 2 * (a + b) - g,
    }
  },
  isosceles(q) {
    const arm = q.r(8, 30)
    const base = q.r(4, 2 * arm - 3)
    return {
      text: `Trójkąt ma obwód ${2 * arm + base} cm. Jeden bok ma ${base} cm, a dwa pozostałe są równe. Ile centymetrów ma każdy z tych dwóch boków?`,
      answer: arm,
    }
  },
  posts(q) {
    const [d, n] = [q.r(2, 5), q.r(3, 8)]
    return {
      text: `Kwadratowa działka ma bok ${d * n} m. Dookoła niej, także w każdym rogu, stoją słupki co ${d} m. Ile jest słupków?`,
      answer: 4 * n,
    }
  },
  runAround(q) {
    const [a, b, n] = [q.r(6, 14) * 5, q.r(4, 9) * 5, q.r(2, 3)]
    return {
      text: `Boisko w kształcie prostokąta ma ${a} m długości i ${b} m szerokości. ${q.people(1)[0].n} obiega je dookoła ${n} razy. Ile metrów przebiega?`,
      answer: n * 2 * (a + b),
    }
  },
  joinedSquares(q) {
    const [s, n] = [q.r(4, 15), q.r(2, 4)]
    return {
      text: `${n === 2 ? 'Dwa' : n === 3 ? 'Trzy' : 'Cztery'} jednakowe kwadraty o boku ${s} cm ułożono w jednym rzędzie, jeden obok drugiego, tak że powstał prostokąt. Ile centymetrów ma obwód tego prostokąta?`,
      answer: 2 * (n + 1) * s,
    }
  },
  ratioSides(q) {
    const [x, k] = [q.r(3, 10), q.r(2, 4)]
    return {
      text: `Obwód prostokąta wynosi ${2 * x * (k + 1)} cm. Jeden bok jest ${k} razy dłuższy od drugiego. Ile centymetrów ma krótszy bok?`,
      answer: x,
    }
  },
}

const clock = {
  face(q) {
    const [h, m] = [q.r(1, 12), q.r(0, 11) * 5]
    return { text: 'Która godzina jest na zegarze?', kind: 'time12', answer: h * 60 + m, clock: { h, m } }
  },
  faceLater(q) {
    const [h, m, add] = [q.r(1, 12), q.r(0, 11) * 5, q.r(5, 22) * 5]
    return {
      text: `Która godzina będzie ${add} minut po tej, którą pokazuje zegar?`,
      kind: 'time12',
      answer: (h * 60 + m + add) % 720 || 720,
      clock: { h, m },
    }
  },
  duration(q) {
    const start = q.r(8, 18) * 60 + q.r(1, 11) * 5
    const len = q.r(13, 34) * 5
    const event = q.pick(['Film', 'Mecz', 'Koncert', 'Spektakl'])
    return { text: `${event} zaczyna się o ${t(start)}, a kończy o ${t(start + len)}. Ile minut trwa?`, answer: len }
  },
  manyHours(q) {
    const [start, h] = [q.r(0, 23) * 60, q.r(25, 100)]
    return { text: `Jest ${t(start)}. Która godzina będzie za ${cnt(h, HOURS)}?`, kind: 'time', answer: (start + h * 60) % 1440 }
  },
  filmStart(q) {
    const [len, ads] = [q.r(15, 26) * 5, q.r(2, 5) * 5]
    const end = q.r(15, 21) * 60 + q.r(0, 11) * 5
    return {
      text: `Seans skończył się o ${t(end)}. Najpierw było ${ads} minut reklam, a potem film, który trwał ${len} minut. O której godzinie zaczął się seans?`,
      kind: 'time',
      answer: end - len - ads,
    }
  },
  lessons(q) {
    const [n, gap] = [q.r(2, 4), q.pick([5, 10, 15])]
    const start = 8 * 60 + q.pick([0, 0, 10, 15, 30])
    return {
      text: `Lekcje zaczynają się o ${t(start)}. Są ${n} lekcje po 45 minut, a między nimi przerwy po ${gap} minut. O której godzinie kończy się ostatnia lekcja?`,
      kind: 'time',
      answer: start + n * 45 + (n - 1) * gap,
    }
  },
  wakeUp(q) {
    const [a, b] = [q.r(5, 9) * 5, q.r(3, 8) * 5]
    const at = q.r(7, 10) * 60 + q.r(0, 11) * 5
    return {
      text: `${q.people(1)[0].n} musi być na dworcu o ${t(at)}. Droga zajmuje ${b} minut, a przygotowanie się do wyjścia ${a} minut. O której godzinie najpóźniej trzeba wstać?`,
      kind: 'time',
      answer: at - a - b,
    }
  },
  lateTrain(q) {
    const [start, late, h, m] = [q.r(6, 18) * 60 + q.r(1, 11) * 5, q.r(3, 9) * 5, q.r(1, 3), q.r(3, 11) * 5]
    return {
      text: `Pociąg miał odjechać o ${t(start)}, ale odjechał ${late} minut później. Jechał ${cnt(h, HOURS)} i ${m} minut. O której godzinie dojechał?`,
      kind: 'time',
      answer: start + late + h * 60 + m,
    }
  },
  busWait(q) {
    const every = q.pick([15, 20, 25])
    const first = q.r(6, 14) * 60 + q.pick([0, 5, 10])
    const k = q.r(3, 6)
    const wait = q.r(2, every - 3)
    return {
      text: `Autobus odjeżdża co ${every} minut, pierwszy raz o ${t(first)}. ${q.people(1)[0].n} przychodzi na przystanek o ${t(first + k * every - wait)}. Ile minut trzeba czekać na najbliższy autobus?`,
      answer: wait,
    }
  },
  fastWatch(q) {
    const [real, off, add] = [q.r(8, 20) * 60 + q.r(0, 11) * 5, q.r(2, 7) * 5, q.r(8, 17) * 5]
    return {
      text: `Zegar w kuchni spieszy się o ${off} minut i pokazuje ${t(real + off)}. Która godzina będzie naprawdę za ${add} minut?`,
      kind: 'time',
      answer: real + add,
    }
  },
  longer(q) {
    const [h, m, b] = [q.r(2, 4), q.r(1, 8) * 5, q.r(13, 22) * 5]
    return {
      text: `Podróż pociągiem trwa ${cnt(h, HOURS)} i ${m} minut, a samolotem ${b} minut. O ile minut dłużej jedzie się pociągiem?`,
      answer: h * 60 + m - b,
    }
  },
  training(q) {
    const [n, m] = [q.r(3, 5), q.pick([35, 40, 45, 50])]
    return {
      text: `${q.people(1)[0].n} ćwiczy grę na pianinie ${n} razy w tygodniu po ${m} minut. O ile minut dłużej niż godzinę trwają razem ćwiczenia w całym tygodniu?`,
      answer: n * m - 60,
    }
  },
}

const calendar = {
  ahead(q) {
    const [d, n] = [q.r(0, 6), q.r(15, 60)]
    return { text: `Dziś jest ${WEEKDAYS[d]}. Jaki dzień tygodnia będzie za ${cnt(n, DAYS)}?`, kind: 'weekday', answer: (d + n) % 7 }
  },
  ago(q) {
    const [d, n] = [q.r(0, 6), q.r(9, 40)]
    return { text: `Dziś jest ${WEEKDAYS[d]}. Jaki dzień tygodnia był ${cnt(n, DAYS)} temu?`, kind: 'weekday', answer: (((d - n) % 7) + 7) % 7 }
  },
  tomorrow(q) {
    const [d, n] = [q.r(0, 6), q.r(10, 30)]
    const when = q.pick([['Jutro będzie', 1], ['Pojutrze będzie', 2], ['Wczoraj był dzień:', -1], ['Przedwczoraj był dzień:', -2]])
    return {
      text: `${when[0]} ${WEEKDAYS[(d + when[1] + 7) % 7]}. Jaki dzień tygodnia będzie za ${n} dni, licząc od dzisiaj?`,
      kind: 'weekday',
      answer: (d + n) % 7,
    }
  },
  daysTo(q) {
    const i = q.r(0, MONTHS.length - 3)
    const [d1, d2] = [q.r(8, 28), q.r(3, 28)]
    return {
      text: `Dziś jest ${d1} ${MONTHS[i].of}. Za ile dni będzie ${d2} ${MONTHS[i + 2].of}? Pamiętaj, ile dni ma ${MONTHS[i].name}, a ile ${MONTHS[i + 1].name}.`,
      answer: MONTHS[i].days - d1 + MONTHS[i + 1].days + d2,
    }
  },
  threeMonths(q) {
    const i = q.r(0, MONTHS.length - 3)
    const ms = [MONTHS[i], MONTHS[i + 1], MONTHS[i + 2]]
    return {
      text: `Ile dni mają razem ${ms[0].name}, ${ms[1].name} i ${ms[2].name}?`,
      answer: ms[0].days + ms[1].days + ms[2].days,
    }
  },
  hoursInDays(q) {
    const [n, h] = [q.r(2, 6), q.r(3, 20)]
    return { text: `Ile godzin to ${cnt(n, 'doba|doby|dób')} i ${cnt(h, 'godzina|godziny|godzin')}?`, answer: n * 24 + h }
  },
  camp(q) {
    const i = q.r(0, MONTHS.length - 2)
    const [d1, d2] = [q.r(18, 28), q.r(3, 15)]
    return {
      text: `Kolonie trwają od ${d1} ${MONTHS[i].of} do ${d2} ${MONTHS[i + 1].of}, razem z pierwszym i ostatnim dniem. Ile dni trwają?`,
      answer: MONTHS[i].days - d1 + 1 + d2,
    }
  },
  dateLater(q) {
    const i = q.r(0, MONTHS.length - 2)
    const [d, n] = [q.r(15, 28), q.r(17, 30)]
    const end = d + n - MONTHS[i].days
    return {
      text: `Dziś jest ${d} ${MONTHS[i].of}. Za ${cnt(n, DAYS)} jest wycieczka. Będzie to już ${MONTHS[i + 1].name}. Którego dnia tego miesiąca jest wycieczka?`,
      answer: end,
      skip: end < 1,
    }
  },
  weekdayOfDate(q) {
    const m = q.pick(MONTHS)
    const [w, d] = [q.r(0, 6), q.r(1, 9)]
    const later = d + q.r(9, 20)
    return {
      text: `${d} ${m.of} to ${WEEKDAYS[w]}. Jaki dzień tygodnia wypada ${later} ${m.of}?`,
      kind: 'weekday',
      answer: (w + later - d) % 7,
    }
  },
  everyFewDays(q) {
    const m = q.pick(MONTHS)
    const [d, k] = [q.r(1, 7), q.r(3, 6)]
    return {
      text: `${q.people(1)[0].n} podlewa kaktusa co ${k} dni. Pierwsze podlewanie wypada ${d} ${m.of}. Ile razy kaktus zostanie podlany do końca miesiąca? ${m.name[0].toUpperCase()}${m.name.slice(1)} ma ${m.days} dni.`,
      answer: Math.floor((m.days - d) / k) + 1,
    }
  },
  meetAgain(q) {
    const [a, b, lcm] = q.pick([[3, 4, 12], [4, 6, 12], [3, 5, 15], [6, 8, 24], [4, 5, 20], [6, 9, 18], [3, 7, 21], [5, 6, 30], [8, 12, 24], [4, 10, 20]])
    const [x, y] = q.people(2)
    return {
      text: `${x.n} chodzi na basen co ${a} dni, a ${y.n} co ${b} dni. Dziś są tam razem. Za ile dni znowu spotkają się na basenie tego samego dnia?`,
      answer: lcm,
    }
  },
  weeksAndDays(q) {
    const [w, d, used] = [q.r(5, 9), q.r(1, 6), q.r(12, 25)]
    return {
      text: `Do wakacji brakowało ${w} tygodni i ${cnt(d, 'dnia|dni|dni')}. Od tamtej pory ${verb(used, 'minęło', 'minęły')} ${used} dni. Ile dni zostało do wakacji?`,
      answer: w * 7 + d - used,
    }
  },
}

export const BANK = { story, money, length, mass, capacity, perimeter, clock, calendar }
