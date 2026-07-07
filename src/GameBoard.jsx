import { useEffect, useRef } from 'react'
import { GRID_SIZE } from './useSnakeGame'

const CELL = 22
const BOARD_PX = GRID_SIZE * CELL

const BODY_COLORS = ['#4fa8e0', '#3ecf8e']

function drawGrid(ctx) {
  ctx.strokeStyle = 'rgba(70, 200, 150, 0.12)'
  ctx.lineWidth = 1
  for (let i = 0; i <= GRID_SIZE; i += 1) {
    ctx.beginPath()
    ctx.moveTo(i * CELL + 0.5, 0)
    ctx.lineTo(i * CELL + 0.5, BOARD_PX)
    ctx.stroke()

    ctx.beginPath()
    ctx.moveTo(0, i * CELL + 0.5)
    ctx.lineTo(BOARD_PX, i * CELL + 0.5)
    ctx.stroke()
  }
}

function drawFood(ctx, food, pulse) {
  const cx = food.x * CELL + CELL / 2
  const cy = food.y * CELL + CELL / 2
  const r = CELL / 2 - 3 + pulse

  ctx.save()
  ctx.shadowColor = '#f5a623'
  ctx.shadowBlur = 12
  ctx.fillStyle = '#f5a623'
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawSnake(ctx, snake) {
  snake.forEach((seg, i) => {
    const cx = seg.x * CELL + CELL / 2
    const cy = seg.y * CELL + CELL / 2
    const r = CELL / 2 - 2

    if (i === 0) {
      ctx.save()
      ctx.shadowColor = 'rgba(255,255,255,0.6)'
      ctx.shadowBlur = 8
      ctx.fillStyle = '#f4f6f5'
      ctx.beginPath()
      ctx.arc(cx, cy, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      ctx.fillStyle = '#1c2b27'
      ctx.beginPath()
      ctx.ellipse(cx - r * 0.35, cy, r * 0.16, r * 0.22, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(cx + r * 0.35, cy, r * 0.16, r * 0.22, 0, 0, Math.PI * 2)
      ctx.fill()
      return
    }

    ctx.fillStyle = BODY_COLORS[i % BODY_COLORS.length]
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  })
}

export default function GameBoard({ snake, food, justAte }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const dpr = window.devicePixelRatio || 1

    canvas.width = BOARD_PX * dpr
    canvas.height = BOARD_PX * dpr
    canvas.style.width = `${BOARD_PX}px`
    canvas.style.height = `${BOARD_PX}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    ctx.fillStyle = '#0a1512'
    ctx.fillRect(0, 0, BOARD_PX, BOARD_PX)
    drawGrid(ctx)
    drawFood(ctx, food, justAte ? 2 : 0)
    drawSnake(ctx, snake)
  }, [snake, food, justAte])

  return <canvas ref={canvasRef} className="board-canvas" />
}
