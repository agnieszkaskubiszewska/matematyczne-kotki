// Postęp gry trzymamy w localStorage przeglądarki – GitHub Pages
// to statyczna strona, więc nie ma serwera ani bazy danych.
import { DECOR_UNLOCK } from './decor.js'

const KEY = 'matematyczne-kotki-v1'

export const TOTAL_DAYS = 30
export const RATS_PER_DAY = 30
export const MAX_MISTAKES = 3

export function todayStr(date = new Date()) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function newState() {
  return {
    seed: Math.floor(Math.random() * 1e9),
    // { day, date, result: 'saved' | 'lost', cat: { name, palette } }
    days: [],
    // trwająca walka: { day, date, cat, tasks, index, chased, mistakes, warned, wrongAnswers }
    battle: null,
    // zadania z błędną odpowiedzią: { day, topic, text, answer, given: [...], fixed }
    // (starsze zapisy nie mają tego pola – loadState uzupełnia je pustą listą)
    mistakesLog: [],
    // zadania, które już były, od najdawniejszych – żeby się nie powtarzały
    // (keys – skróty treści, tpls – szablony z bazy zadań)
    history: { keys: [], tpls: [] },
    // ostatnio wybrane kategorie zadań (null – wszystkie)
    topics: null,
    // urządzony pokój kotków: [{ id, type, x, y, flip }] (null – pokój domyślny)
    decor: null,
    // przy ilu uratowanych kotkach dziewczynka wychodzi z obrazka
    girlUnlockAt: DECOR_UNLOCK + 1,
    // czy dziewczynka jest teraz w pokoju (a nie na obrazku)
    girlOut: false,
  }
}

export function loadState() {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const saved = JSON.parse(raw)
      const state = { ...newState(), ...saved }
      // Zapis sprzed nagrody z dziewczynką: odblokuje się przy następnym uratowanym kotku
      // (ale nie wcześniej niż po urządzaniu pokoju).
      if (saved.girlUnlockAt == null) {
        const savedCats = state.days.filter((d) => d.result === 'saved').length
        state.girlUnlockAt = Math.max(savedCats, DECOR_UNLOCK) + 1
        saveState(state)
      }
      return state
    }
  } catch {
    // uszkodzony zapis – zaczynamy od nowa
  }
  return newState()
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // brak miejsca albo tryb prywatny – gra działa dalej bez zapisu
  }
}

export function isTestMode() {
  return new URLSearchParams(window.location.search).has('test')
}

export function playedToday(state) {
  return state.days.some((d) => d.date === todayStr())
}
