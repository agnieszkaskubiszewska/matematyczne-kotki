// Kolejne nagrody za uratowane kotki:
// 1. urządzanie pokoju (DECOR_UNLOCK kotków),
// 2. dziewczynka z obrazka wychodzi do pokoju i można nią sterować (state.girlUnlockAt),
// 3. po kolejnych kotkach dziewczynka może karmić kotki.
import { isTestMode } from './storage.js'

// ile kotków po dziewczynce trzeba uratować, żeby móc karmić
export const FEED_AFTER_GIRL = 2

export function unlocksFor(state) {
  const saved = state.days.filter((d) => d.result === 'saved').length
  const girlAt = state.girlUnlockAt
  const feedAt = girlAt + FEED_AFTER_GIRL
  const test = isTestMode()
  return {
    girlAt,
    feedAt,
    girl: test || saved >= girlAt,
    feed: test || saved >= feedAt,
  }
}
