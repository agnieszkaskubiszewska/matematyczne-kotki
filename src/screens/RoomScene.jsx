import { useEffect, useRef, useState } from 'react'
import { catColors } from '../game/cats.js'
import Sprite from '../pixel/Sprite.jsx'
import { CAT_SIT, CAT_WALK } from '../pixel/sprites.js'
import { CATALOG, DEFAULT_DECOR, clampPos } from '../game/decor.js'

// Kotki chodzą po podłodze: x i y w % sceny (y liczone od dołu).
const FLOOR = { minX: 2, maxX: 84, minY: 2, maxY: 20 }
const SPEED = 9 // % na sekundę

const rand = (min, max) => min + Math.random() * (max - min)

function RoomCat({ cat, highlight }) {
  const [view, setView] = useState(() => ({
    x: rand(FLOOR.minX, FLOOR.maxX),
    y: rand(FLOOR.minY, FLOOR.maxY),
    mode: 'sit',
    dir: 1,
    duration: 0,
  }))
  const pos = useRef(view)
  const [showName, setShowName] = useState(highlight)

  useEffect(() => {
    let timer
    function act() {
      if (Math.random() < 0.4) {
        setView((v) => ({ ...v, mode: 'sit', duration: 0 }))
        timer = setTimeout(act, rand(2500, 6000))
        return
      }
      const from = pos.current
      const to = { x: rand(FLOOR.minX, FLOOR.maxX), y: rand(FLOOR.minY, FLOOR.maxY) }
      const duration = (Math.hypot(to.x - from.x, to.y - from.y) / SPEED) * 1000
      pos.current = to
      setView({ ...to, mode: 'walk', dir: to.x >= from.x ? 1 : -1, duration })
      timer = setTimeout(() => {
        setView((v) => ({ ...v, mode: 'stand', duration: 0 }))
        timer = setTimeout(act, rand(600, 2000))
      }, duration)
    }
    timer = setTimeout(act, rand(500, 2500))
    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!showName) return
    const t = setTimeout(() => setShowName(false), highlight ? 6000 : 2500)
    return () => clearTimeout(t)
  }, [showName, highlight])

  return (
    <div
      className="room-cat"
      onClick={() => setShowName(true)}
      style={{
        left: `${view.x}%`,
        bottom: `${view.y}%`,
        zIndex: Math.round(100 - view.y),
        transition: `left ${view.duration}ms linear, bottom ${view.duration}ms linear`,
      }}
    >
      {showName && (
        <span className="name-tag room-name">
          ♥ {cat.cat.name}
          <small>dzień {cat.day}</small>
        </span>
      )}
      {view.mode === 'sit' ? (
        <Sprite frames={CAT_SIT} colors={catColors(cat.cat.palette)} fps={0.4} />
      ) : (
        <Sprite
          frames={CAT_WALK}
          colors={catColors(cat.cat.palette)}
          fps={view.mode === 'walk' ? 5 : 0}
          flip={view.dir < 0}
        />
      )}
    </div>
  )
}

function DecorItem({ item, editing, selected, onPointerDown }) {
  const def = CATALOG[item.type]
  if (!def) return null
  return (
    <div
      className={`furniture ${editing ? 'editable' : ''} ${selected ? 'selected' : ''}`}
      onPointerDown={onPointerDown}
      style={{
        left: `${item.x}%`,
        bottom: `${item.y}%`,
        // rzeczy bliżej dołu są bliżej nas; przesuwana zawsze na wierzchu
        zIndex: selected ? 150 : Math.round(100 - item.y),
      }}
    >
      <Sprite frames={def.frames} colors={def.colors} fps={def.fps ?? 0} flip={item.flip} />
    </div>
  )
}

// decor – lista rzeczy w pokoju (null – pokój domyślny).
// W trybie urządzania (editing) rzeczy można przeciągać myszką albo palcem.
export default function RoomScene({ cats, highlightDay, decor, editing = false, selectedId, onSelect, onMove }) {
  const items = decor ?? DEFAULT_DECOR
  const innerRef = useRef(null)
  const drag = useRef(null)
  const [dragPos, setDragPos] = useState(null)

  function startDrag(e, item) {
    if (!editing) return
    e.preventDefault()
    e.stopPropagation()
    onSelect?.(item.id)
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = {
      item,
      rect: innerRef.current.getBoundingClientRect(),
      startX: e.clientX,
      startY: e.clientY,
    }
  }

  function moveDrag(e) {
    const d = drag.current
    if (!d) return
    const x = d.item.x + ((e.clientX - d.startX) / d.rect.width) * 100
    const y = d.item.y - ((e.clientY - d.startY) / d.rect.height) * 100
    setDragPos({ id: d.item.id, ...clampPos(d.item.type, x, y) })
  }

  function endDrag() {
    if (!drag.current) return
    if (dragPos?.id === drag.current.item.id) onMove?.(dragPos.id, dragPos.x, dragPos.y)
    drag.current = null
    setDragPos(null)
  }

  return (
    <div className="room">
      <div
        ref={innerRef}
        className={`room-inner ${editing ? 'editing' : ''}`}
        style={{ '--px': '0.7cqw' }}
        onPointerMove={moveDrag}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onPointerDown={() => editing && onSelect?.(null)}
      >
        <div className="window" />
        <div className="rug" />
        {items.map((item) => (
          <DecorItem
            key={item.id}
            item={dragPos?.id === item.id ? { ...item, ...dragPos } : item}
            editing={editing}
            selected={editing && item.id === selectedId}
            onPointerDown={(e) => startDrag(e, item)}
          />
        ))}
        {cats.map((cat) => (
          <RoomCat key={cat.day} cat={cat} highlight={cat.day === highlightDay} />
        ))}
      </div>
    </div>
  )
}
