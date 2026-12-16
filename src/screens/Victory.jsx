import { DECOR_UNLOCK } from '../game/decor.js'
import RoomScene from './RoomScene.jsx'

export default function Victory({ record, cats, decor, unlocks, onGo }) {
  return (
    <div className="screen">
      <h2 className="screen-title good">Hurra! Kotek {record.cat.name} jest uratowany!</h2>
      <p className="hint">Wszystkie szczury przegonione. {record.cat.name} ma teraz ciepły dom.</p>
      {cats.length === DECOR_UNLOCK && (
        <div className="unlock-banner">
          <strong>Nowość!</strong> Udało się uratować już {DECOR_UNLOCK} kotków – teraz możesz urządzać ich pokój: przesuwać meble,
          wieszać obrazki i dodawać nowe rzeczy!
        </div>
      )}
      {cats.length === unlocks.girlAt && (
        <div className="unlock-banner">
          <strong>Nowość!</strong> Dziewczynka z obrazka może teraz wyjść do kotków! Zaproś ją w pokoju i chodź nią
          strzałkami na klawiaturze.
        </div>
      )}
      {cats.length === unlocks.feedAt && (
        <div className="unlock-banner">
          <strong>Nowość!</strong> Dziewczynka może teraz karmić kotki! Podejdź nią do miski i naciśnij spację.
        </div>
      )}
      <RoomScene cats={cats} decor={decor} highlightDay={record.day} />
      <div className="menu-buttons row">
        <button className="btn" onClick={() => onGo('menu')}>
          Menu
        </button>
        {cats.length >= DECOR_UNLOCK && (
          <button className="btn btn-start" onClick={() => onGo('room')}>
            {cats.length >= unlocks.girlAt ? 'Do pokoju kotków' : 'Urządzaj pokój'}
          </button>
        )}
      </div>
    </div>
  )
}
