import { useState } from 'react'
import { CATALOG, DECOR_UNLOCK, DEFAULT_DECOR, newItem } from '../game/decor.js'
import { isTestMode } from '../game/storage.js'
import Sprite from '../pixel/Sprite.jsx'
import RoomScene from './RoomScene.jsx'

// miniaturka mieści się w kafelku 80×60 px
function thumbPx(grid) {
  const w = Math.max(...grid.map((r) => r.length))
  return Math.min(4, 80 / w, 60 / grid.length)
}

// Lista rzeczy do wyboru – kliknięcie wstawia rzecz na środek pokoju.
function DecorPicker({ onAdd }) {
  return (
    <div className="decor-picker">
      <p className="picker-title">Dodaj do pokoju:</p>
      <div className="decor-grid">
        {Object.entries(CATALOG).map(([type, def]) => (
          <button key={type} className="decor-choice" onClick={() => onAdd(type)} title={def.label}>
            <span className="decor-thumb" style={{ '--px': `${thumbPx(def.frames[0])}px` }}>
              <Sprite frames={[def.frames[0]]} colors={def.colors} />
            </span>
            <span className="decor-label">{def.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function catsWord(n) {
  if (n === 1) return '1 kotka'
  if (n >= 2 && n <= 4) return `${n} kotki`
  return `${n} kotków`
}

export default function Room({ cats, decor, onDecorChange, onBack }) {
  const [editing, setEditing] = useState(false)
  const [selectedId, setSelectedId] = useState(null)
  const unlocked = cats.length >= DECOR_UNLOCK || isTestMode()
  const items = decor ?? DEFAULT_DECOR
  const selected = items.find((i) => i.id === selectedId)

  const change = (next) => onDecorChange(next)

  function add(type) {
    const item = newItem(items, type)
    change([...items, item])
    setSelectedId(item.id)
  }

  let hint
  if (editing) hint = 'Przeciągnij rzecz, żeby ją przesunąć. Kliknij, żeby ją wybrać.'
  else if (cats.length === 0) hint = 'Pokój czeka na pierwszego kotka. Uratuj go!'
  else hint = 'Kliknij kotka, żeby zobaczyć, jak ma na imię.'

  return (
    <div className="screen">
      <h2 className="screen-title">Pokój kotków</h2>
      <RoomScene
        cats={cats}
        decor={decor}
        editing={editing}
        selectedId={selectedId}
        onSelect={setSelectedId}
        onMove={(id, x, y) => change(items.map((i) => (i.id === id ? { ...i, x, y } : i)))}
      />
      <p className="hint">{hint}</p>

      {editing && (
        <div className="decor-toolbar">
          {selected ? (
            <>
              <span className="decor-selected">{CATALOG[selected.type]?.label}</span>
              <button
                className="btn btn-small"
                onClick={() => change(items.map((i) => (i.id === selected.id ? { ...i, flip: !i.flip } : i)))}
              >
                Odwróć ⇆
              </button>
              <button className="btn btn-small" onClick={() => add(selected.type)}>
                Jeszcze jeden
              </button>
              <button
                className="btn btn-small btn-danger"
                onClick={() => {
                  change(items.filter((i) => i.id !== selected.id))
                  setSelectedId(null)
                }}
              >
                Wyrzuć
              </button>
            </>
          ) : (
            <span className="decor-selected muted">Nic nie jest wybrane</span>
          )}
        </div>
      )}

      {editing && <DecorPicker onAdd={add} />}

      {!unlocked && (
        <p className="hint locked">
          🔒 Uratuj jeszcze {catsWord(DECOR_UNLOCK - cats.length)}, a będziesz móc urządzać ten pokój!
        </p>
      )}

      <div className="menu-buttons row">
        {unlocked ? (
          <button
            className={`btn ${editing ? 'btn-start' : ''}`}
            onClick={() => {
              setEditing((e) => !e)
              setSelectedId(null)
            }}
          >
            {editing ? 'Gotowe!' : 'Urządzaj pokój'}
          </button>
        ) : null}
        {editing && (
          <button
            className="btn"
            onClick={() => {
              if (confirm('Przywrócić pokój taki, jak na początku?')) {
                change(null)
                setSelectedId(null)
              }
            }}
          >
            Jak na początku
          </button>
        )}
        {!editing && (
          <button className="btn" onClick={onBack}>
            Wróć do menu
          </button>
        )}
      </div>
    </div>
  )
}
