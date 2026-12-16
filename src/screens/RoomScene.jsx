import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { catColors } from '../game/cats.js'
import Sprite from '../pixel/Sprite.jsx'
import {
  CAT_SIT,
  CAT_WALK,
  GIRL_COLORS,
  GIRL_STAND,
  GIRL_WALK,
  HEART,
  HEART_COLORS,
  POSTER_EMPTY_COLORS,
} from '../pixel/sprites.js'
import { CATALOG, DEFAULT_DECOR, clampPos, itemSize } from '../game/decor.js'

// Kotki chodzą po podłodze: x i y w % sceny (y liczone od dołu).
const FLOOR = { minX: 2, maxX: 84, minY: 2, maxY: 20 }
const SPEED = 9 // % na sekundę

const rand = (min, max) => min + Math.random() * (max - min)
const clamp = (v, min, max) => Math.min(Math.max(v, min), max)

// Dziewczynka chodzi po podłodze: x i y lewego dolnego rogu w % sceny.
const GIRL_W = 14 * 0.7 // sprite ma 14 pikseli szerokości, piksel to 0.7% sceny
const GIRL_FLOOR = { minX: 0, maxX: 100 - GIRL_W, minY: 0, maxY: 22 }
const GIRL_SPEED = { x: 28, y: 16 } // % na sekundę
const FEED_TIME = 9000 // ms – tyle kotki jedzą
const NEAR_BOWL = { x: 11, y: 12 }

// strzałki i WASD → kierunek ruchu
const DIRS = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, 1],
  ArrowDown: [0, -1],
  a: [-1, 0],
  d: [1, 0],
  w: [0, 1],
  s: [0, -1],
}

const keyName = (e) => (e.key.length === 1 ? e.key.toLowerCase() : e.key)

function RoomCat({ cat, highlight, feed }) {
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
      walkTo({ x: rand(FLOOR.minX, FLOOR.maxX), y: rand(FLOOR.minY, FLOOR.maxY) }, SPEED, () => {
        setView((v) => ({ ...v, mode: 'stand', duration: 0 }))
        timer = setTimeout(act, rand(600, 2000))
      })
    }
    function walkTo(to, speed, then) {
      const from = pos.current
      const duration = (Math.hypot(to.x - from.x, to.y - from.y) / speed) * 1000
      pos.current = to
      setView({ ...to, mode: 'walk', dir: to.x >= from.x ? 1 : -1, duration })
      timer = setTimeout(then, duration)
    }

    if (feed) {
      // jedzenie w misce – kotek biegnie do niej i je, a potem wraca do zabawy
      walkTo(feed, SPEED * 2.5, () => {
        setView((v) => ({ ...v, mode: 'eat', duration: 0 }))
        timer = setTimeout(act, Math.max(800, feed.until - Date.now()))
      })
    } else {
      timer = setTimeout(act, rand(500, 2500))
    }
    return () => clearTimeout(timer)
  }, [feed])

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
      {view.mode === 'eat' && (
        <span className="eat-heart" style={{ '--px': '0.4cqw' }}>
          <Sprite frames={[HEART]} colors={HEART_COLORS} />
        </span>
      )}
      {view.mode === 'sit' || view.mode === 'eat' ? (
        <Sprite frames={CAT_SIT} colors={catColors(cat.cat.palette)} fps={view.mode === 'eat' ? 3 : 0.4} />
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

function DecorItem({ item, editing, selected, girlOut, onPointerDown }) {
  const def = CATALOG[item.type]
  if (!def) return null
  // gdy dziewczynka jest w pokoju, na plakacie zostaje samo tło
  const colors = girlOut && item.type === 'poster' ? POSTER_EMPTY_COLORS : def.colors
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
      <Sprite frames={def.frames} colors={colors} fps={def.fps ?? 0} flip={item.flip} />
    </div>
  )
}

// Dziewczynka startuje pod plakatem (z którego wyszła), a bez plakatu – na środku.
function girlStart(items) {
  const poster = items.find((i) => i.type === 'poster')
  const x = poster ? poster.x + (itemSize('poster').w - GIRL_W) / 2 : 45
  return { x: clamp(x, GIRL_FLOOR.minX, GIRL_FLOOR.maxX), y: 14, walking: false }
}

// Miejsca dla kotków wokół miski – na zmianę z lewej i z prawej.
function spotsAround(bowl, count, until) {
  const { w } = itemSize('bowl')
  return Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1
    const step = Math.floor(i / 2)
    const x = side < 0 ? bowl.x - 8.4 - step * 6 : bowl.x + w + step * 6
    const y = bowl.y - 2 - (step % 3) * 2
    return {
      x: clamp(x, FLOOR.minX, FLOOR.maxX),
      y: clamp(y, FLOOR.minY, FLOOR.maxY),
      until,
    }
  })
}

function Girl({ pos, message }) {
  return (
    <div
      className="room-girl"
      style={{ left: `${pos.x}%`, bottom: `${pos.y}%`, zIndex: Math.round(100 - pos.y) }}
    >
      {message && <span className="name-tag room-name girl-says">{message}</span>}
      {pos.walking ? (
        <Sprite frames={GIRL_WALK} colors={GIRL_COLORS} fps={6} />
      ) : (
        <Sprite frames={GIRL_STAND} colors={GIRL_COLORS} fps={0} />
      )}
    </div>
  )
}

// Przyciski do sterowania na ekranie dotykowym (działają jak strzałki i spacja).
function GirlPad({ keys, canFeed, onFeed }) {
  const hold = (key) => ({
    onPointerDown: (e) => {
      e.preventDefault()
      e.currentTarget.setPointerCapture(e.pointerId)
      keys.current.add(key)
    },
    onPointerUp: () => keys.current.delete(key),
    onPointerCancel: () => keys.current.delete(key),
  })
  return (
    <div className="girl-pad">
      <button className="pad-btn pad-up" aria-label="W górę" {...hold('ArrowUp')}>
        ▲
      </button>
      <button className="pad-btn pad-left" aria-label="W lewo" {...hold('ArrowLeft')}>
        ◀
      </button>
      <button className="pad-btn pad-down" aria-label="W dół" {...hold('ArrowDown')}>
        ▼
      </button>
      <button className="pad-btn pad-right" aria-label="W prawo" {...hold('ArrowRight')}>
        ▶
      </button>
      {canFeed && (
        <button className="btn btn-small btn-start pad-feed" onClick={onFeed}>
          Nakarm 🐟
        </button>
      )}
    </div>
  )
}

// decor – lista rzeczy w pokoju (null – pokój domyślny).
// W trybie urządzania (editing) rzeczy można przeciągać myszką albo palcem.
// girl – dziewczynka z obrazka chodzi po pokoju (strzałki / WASD),
// canFeed – spacją przy misce karmi kotki.
export default function RoomScene({
  cats,
  highlightDay,
  decor,
  editing = false,
  selectedId,
  onSelect,
  onMove,
  girl = false,
  canFeed = false,
}) {
  const items = decor ?? DEFAULT_DECOR
  const innerRef = useRef(null)
  const drag = useRef(null)
  const [dragPos, setDragPos] = useState(null)

  const [girlPos, setGirlPos] = useState(() => girlStart(items))
  const girlRef = useRef(girlPos)
  const keys = useRef(new Set())
  const [message, setMessage] = useState(null)
  const [feed, setFeed] = useState(null) // { bowl, until }
  const controls = girl && !editing

  // dymek nad dziewczynką znika po chwili
  useEffect(() => {
    if (!message) return
    const t = setTimeout(() => setMessage(null), 2500)
    return () => clearTimeout(t)
  }, [message])

  // kotki jedzą przez chwilę, potem miska jest pusta
  useEffect(() => {
    if (!feed) return
    const t = setTimeout(() => setFeed(null), feed.until - Date.now())
    return () => clearTimeout(t)
  }, [feed])

  const feedCats = useCallback(() => {
    const g = girlRef.current
    const gx = g.x + GIRL_W / 2
    const bowls = items
      .filter((i) => i.type === 'bowl')
      .map((b) => ({ b, dx: Math.abs(b.x + itemSize('bowl').w / 2 - gx), dy: Math.abs(b.y - g.y) }))
      .sort((p, q) => p.dx + p.dy - (q.dx + q.dy))
    if (bowls.length === 0) return setMessage('Nie ma miski! Dodaj ją do pokoju.')
    const near = bowls[0]
    if (near.dx > NEAR_BOWL.x || near.dy > NEAR_BOWL.y) return setMessage('Podejdź bliżej miski!')
    if (cats.length === 0) return setMessage('Nie ma jeszcze kotków…')
    setFeed({ bowl: near.b, until: Date.now() + FEED_TIME })
    setMessage('Kici, kici! Smacznego!')
  }, [items, cats.length])

  const spots = useMemo(
    () => (feed ? spotsAround(feed.bowl, cats.length, feed.until) : null),
    [feed, cats.length],
  )

  // sterowanie klawiaturą i pętla ruchu
  useEffect(() => {
    if (!controls) return
    const pressed = keys.current

    function down(e) {
      if (e.target.closest?.('input, textarea, select')) return
      const k = keyName(e)
      if (DIRS[k]) {
        e.preventDefault()
        pressed.add(k)
      } else if (k === ' ' && canFeed) {
        // spacja nie może przy okazji „kliknąć” przycisku, który ma fokus
        e.preventDefault()
        document.activeElement?.blur?.()
        if (!e.repeat) feedCats()
      }
    }
    function up(e) {
      pressed.delete(keyName(e))
    }
    function clear() {
      pressed.clear()
    }

    let last = performance.now()
    let raf
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      let dx = 0
      let dy = 0
      for (const k of pressed) {
        dx += DIRS[k][0]
        dy += DIRS[k][1]
      }
      const g = girlRef.current
      if (dx || dy) {
        const len = Math.hypot(dx, dy)
        girlRef.current = {
          x: clamp(g.x + (dx / len) * GIRL_SPEED.x * dt, GIRL_FLOOR.minX, GIRL_FLOOR.maxX),
          y: clamp(g.y + (dy / len) * GIRL_SPEED.y * dt, GIRL_FLOOR.minY, GIRL_FLOOR.maxY),
          walking: true,
        }
        setGirlPos(girlRef.current)
      } else if (g.walking) {
        girlRef.current = { ...g, walking: false }
        setGirlPos(girlRef.current)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', clear)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', clear)
      pressed.clear()
    }
  }, [controls, canFeed, feedCats])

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
    <>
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
              girlOut={girl}
              onPointerDown={(e) => startDrag(e, item)}
            />
          ))}
          {cats.map((cat, i) => (
            <RoomCat key={cat.day} cat={cat} highlight={cat.day === highlightDay} feed={spots?.[i] ?? null} />
          ))}
          {girl && <Girl pos={girlPos} message={message} />}
        </div>
      </div>
      {controls && <GirlPad keys={keys} canFeed={canFeed} onFeed={feedCats} />}
    </>
  )
}
