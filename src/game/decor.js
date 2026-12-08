// Urządzanie pokoju kotków – odblokowuje się po uratowaniu kilku kotków.
// Każdy przedmiot w pokoju to { id, type, x, y, flip }, gdzie x i y to
// pozycja lewego dolnego rogu w % sceny (y liczone od dołu, jak u kotków).
import {
  ARMCHAIR,
  ARMCHAIR_COLORS,
  BOOKSHELF,
  BOWL,
  BOWL_COLORS,
  CACTUS,
  CAT_BED,
  CAT_PORTRAIT,
  CLOCK,
  FIREPLACE,
  FIREPLACE_COLORS,
  FISHBOWL,
  HEART,
  HEART_COLORS,
  LAMP,
  LANDSCAPE,
  PLANT,
  POSTER,
  POSTER_COLORS,
  SCRATCHER,
  SCRATCHER_COLORS,
  SOFA,
  SOFA_COLORS,
  TABLE,
  XMAS_TREE,
  YARN,
} from '../pixel/sprites.js'
import { catColors } from './cats.js'

export const DECOR_UNLOCK = 6

const O = '#2a1f2b'
const WOOD = '#7a4a2a'

// wall: true – rzecz na ścianę, nowa pojawia się wysoko
export const CATALOG = {
  sofa: { label: 'Kanapa', frames: [SOFA], colors: SOFA_COLORS },
  sofaPink: { label: 'Różowa kanapa', frames: [SOFA], colors: { ...SOFA_COLORS, A: '#f08cb0', a: '#d0668f' } },
  armchair: { label: 'Fotel', frames: [ARMCHAIR], colors: ARMCHAIR_COLORS },
  armchairGreen: { label: 'Zielony fotel', frames: [ARMCHAIR], colors: { ...ARMCHAIR_COLORS, A: '#5fae5a', a: '#438a40' } },
  armchairYellow: { label: 'Żółty fotel', frames: [ARMCHAIR], colors: { ...ARMCHAIR_COLORS, A: '#f2c14e', a: '#d19c2a' } },
  fireplace: { label: 'Kominek', frames: FIREPLACE, colors: FIREPLACE_COLORS, fps: 5 },
  scratcher: { label: 'Drapak', frames: [SCRATCHER], colors: SCRATCHER_COLORS },
  bowl: { label: 'Miska', frames: [BOWL], colors: BOWL_COLORS },
  bed: { label: 'Legowisko', frames: [CAT_BED], colors: { O, B: '#8e6bbf', c: '#f7d8e8' } },
  bedBlue: { label: 'Niebieskie legowisko', frames: [CAT_BED], colors: { O, B: '#4f7cc0', c: '#fff4e0' } },
  yarn: { label: 'Kłębek', frames: [YARN], colors: { O, Y: '#ff6f91', y: '#d94870' } },
  yarnBlue: { label: 'Niebieski kłębek', frames: [YARN], colors: { O, Y: '#7fd3ff', y: '#4f9cc0' } },
  table: { label: 'Stolik', frames: [TABLE], colors: { O, W: '#b07a4a' } },
  bookshelf: {
    label: 'Regał z książkami',
    frames: [BOOKSHELF],
    colors: { O, W: '#9c6233', k: '#4a2e1c', R: '#d94848', B: '#4f7cc0', G: '#5fae5a', Y: '#f2c14e', P: '#b799e6' },
  },
  lamp: { label: 'Lampa', frames: [LAMP], colors: { O, Y: '#ffe08a', P: '#8e6bbf' } },
  plant: { label: 'Kwiatek', frames: [PLANT], colors: { O, G: '#5fae5a', g: '#3f8a3c', P: '#e07a5f', p: '#b5523b' } },
  cactus: { label: 'Kaktus', frames: [CACTUS], colors: { O, G: '#6fbf4a', g: '#4c9a3c', F: '#ff6f91', P: '#e0c58a', p: '#c2a266' } },
  fishbowl: { label: 'Akwarium z rybką', frames: [FISHBOWL], colors: { O, w: '#cdeeff', T: '#7fd3ff', F: '#ff8a3d', g: '#3fa34d', S: WOOD } },
  tree: {
    label: 'Choinka',
    frames: [XMAS_TREE],
    colors: { O, G: '#3fa34d', Y: '#ffd93b', R: '#ff4d6d', B: '#7fd3ff', L: WOOD, P: '#d94848' },
  },
  poster: { label: 'Plakat', frames: [POSTER], colors: POSTER_COLORS, wall: true },
  landscape: {
    label: 'Obrazek z górami',
    frames: [LANDSCAPE],
    colors: { F: WOOD, s: '#9fd8ff', Y: '#ffd93b', M: '#8a7fa8', m: '#6f6690', w: '#ffffff', G: '#5fae5a', g: '#4c9a3c' },
    wall: true,
  },
  portrait: { label: 'Portret kotka', frames: [CAT_PORTRAIT], colors: { ...catColors('rudy'), F: '#e8c26a', b: '#b6e3c6' }, wall: true },
  portraitBlack: { label: 'Portret czarnego kotka', frames: [CAT_PORTRAIT], colors: { ...catColors('czarny'), F: WOOD, b: '#f7d8e8' }, wall: true },
  clock: { label: 'Zegar', frames: [CLOCK], colors: { O, W: '#fff4e0' }, wall: true },
  heart: { label: 'Serduszko', frames: [HEART], colors: HEART_COLORS, wall: true },
}

// Rozmiar sceny w pikselach sprite'a: --px to 0.7cqw, a scena ma proporcje 16:10.
const PX_W = 0.7 // % szerokości sceny na jeden piksel
const PX_H = (0.7 / 62.5) * 100 // % wysokości sceny na jeden piksel

export function itemSize(type) {
  const grid = CATALOG[type].frames[0]
  return { w: Math.max(...grid.map((r) => r.length)) * PX_W, h: grid.length * PX_H }
}

export function clampPos(type, x, y) {
  const { w, h } = itemSize(type)
  return {
    x: Math.min(Math.max(x, 0), 100 - w),
    y: Math.min(Math.max(y, 0), 100 - h),
  }
}

// Pokój taki, jaki był od zawsze – z niego zaczyna się urządzanie.
export const DEFAULT_DECOR = [
  { id: 1, type: 'poster', x: 32, y: 69.6 },
  { id: 2, type: 'fireplace', x: 3, y: 32 },
  { id: 3, type: 'sofa', x: 30, y: 28 },
  { id: 4, type: 'armchair', x: 66, y: 28 },
  { id: 5, type: 'scratcher', x: 88, y: 25 },
  { id: 6, type: 'bowl', x: 24, y: 18 },
]

export function newItem(items, type) {
  const id = Math.max(0, ...items.map((i) => i.id)) + 1
  // nowe rzeczy pojawiają się na środku – trochę przesunięte, żeby nie wpadały na siebie
  const nudge = (id % 5) * 3
  const { x, y } = clampPos(type, 38 + nudge, CATALOG[type].wall ? 60 : 22 + nudge / 3)
  return { id, type, x, y, flip: false }
}
