import { useCallback, useEffect, useRef, useState } from 'react'

export const GRID_SIZE = 22
const TICK_MS = 130
const BEST_KEY = 'snakerush-best-score'

const DIRECTIONS = {
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  w: { x: 0, y: -1 },
  s: { x: 0, y: 1 },
  a: { x: -1, y: 0 },
  d: { x: 1, y: 0 },
}

function isOpposite(a, b) {
  return a.x === -b.x && a.y === -b.y
}

function randomCell() {
  return {
    x: Math.floor(Math.random() * GRID_SIZE),
    y: Math.floor(Math.random() * GRID_SIZE),
  }
}

function randomFood(snake) {
  let cell
  do {
    cell = randomCell()
  } while (snake.some((seg) => seg.x === cell.x && seg.y === cell.y))
  return cell
}

function initialSnake() {
  const mid = Math.floor(GRID_SIZE / 2)
  return [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
    { x: mid - 3, y: mid },
  ]
}

export function useSnakeGame() {
  const [snake, setSnake] = useState(initialSnake)
  const [food, setFood] = useState(() => randomFood(initialSnake()))
  const [score, setScore] = useState(0)
  const [best, setBest] = useState(() => Number(localStorage.getItem(BEST_KEY)) || 0)
  const [status, setStatus] = useState('ready') // ready | running | paused | over
  const [justAte, setJustAte] = useState(false)

  const directionRef = useRef({ x: 1, y: 0 })
  const nextDirectionRef = useRef({ x: 1, y: 0 })
  const statusRef = useRef(status)
  statusRef.current = status

  const reset = useCallback(() => {
    const fresh = initialSnake()
    setSnake(fresh)
    setFood(randomFood(fresh))
    setScore(0)
    directionRef.current = { x: 1, y: 0 }
    nextDirectionRef.current = { x: 1, y: 0 }
    setStatus('ready')
  }, [])

  const start = useCallback(() => {
    if (statusRef.current === 'ready' || statusRef.current === 'over') reset()
    setStatus('running')
  }, [reset])

  const togglePause = useCallback(() => {
    setStatus((s) => {
      if (s === 'running') return 'paused'
      if (s === 'paused') return 'running'
      return s
    })
  }, [])

  const setDirection = useCallback((key) => {
    const dir = DIRECTIONS[key]
    if (!dir) return false
    if (isOpposite(dir, directionRef.current)) return true
    nextDirectionRef.current = dir
    if (statusRef.current === 'ready') setStatus('running')
    return true
  }, [])

  useEffect(() => {
    if (status !== 'running') return undefined

    const id = setInterval(() => {
      directionRef.current = nextDirectionRef.current

      setSnake((prev) => {
        const head = prev[0]
        const dir = directionRef.current
        const newHead = { x: head.x + dir.x, y: head.y + dir.y }

        const hitWall =
          newHead.x < 0 || newHead.x >= GRID_SIZE || newHead.y < 0 || newHead.y >= GRID_SIZE
        // Exclude the tail segment: it vacates this cell the same tick unless the snake is growing.
        const bodyWithoutTail = prev.slice(0, -1)
        const hitSelf = bodyWithoutTail.some((seg) => seg.x === newHead.x && seg.y === newHead.y)

        if (hitWall || hitSelf) {
          setStatus('over')
          setBest((b) => {
            const nextBest = Math.max(b, score)
            localStorage.setItem(BEST_KEY, String(nextBest))
            return nextBest
          })
          return prev
        }

        const ateFood = newHead.x === food.x && newHead.y === food.y
        const body = [newHead, ...prev]

        if (ateFood) {
          setScore((s) => s + 10)
          setFood(randomFood(body))
          setJustAte(true)
          setTimeout(() => setJustAte(false), 150)
          return body
        }

        body.pop()
        return body
      })
    }, TICK_MS)

    return () => clearInterval(id)
  }, [status, food, score])

  return {
    snake,
    food,
    score,
    best,
    status,
    justAte,
    start,
    reset,
    togglePause,
    setDirection,
  }
}
