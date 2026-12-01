import { createBackgroundDots, createBackgroundGridLines } from '@arwes/bgs'
import { useEffect, useRef } from 'react'

/** Фон всего терминала: сетка и точки Arwes + мягкое свечение */
export default function Backdrop() {
  const grid = useRef<HTMLCanvasElement>(null)
  const dots = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!grid.current || !dots.current) return
    const g = createBackgroundGridLines({
      canvas: grid.current,
      settingsRef: { current: { lineColor: 'rgba(143,209,198,0.045)', lineWidth: 1, distance: 44, horizontalLineDash: [4], verticalLineDash: [] } },
    })
    const d = createBackgroundDots({
      canvas: dots.current,
      settingsRef: { current: { color: 'rgba(143,209,198,0.08)', type: 'cross', distance: 44, size: 7, crossSize: 1, origin: 'top' } },
    })
    return () => {
      g.cancel()
      d.cancel()
    }
  }, [])

  return (
    <div className="pointer-events-none fixed inset-0 -z-10" aria-hidden>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_-10%,rgba(143,209,198,0.10),transparent_55%),radial-gradient(ellipse_at_0%_100%,rgba(180,156,255,0.07),transparent_50%)]" />
      <canvas ref={grid} className="absolute inset-0 h-full w-full" />
      <canvas ref={dots} className="absolute inset-0 h-full w-full" />
    </div>
  )
}
