import { geoEquirectangular, geoPath } from 'd3-geo'
import type { Feature, FeatureCollection } from 'geojson'
import { useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import { phaseOf } from '../data'
import type { Incident, Signal } from '../types'
import { CLASS_COLOR, MarkerGlyph } from './ui'

const BASE = import.meta.env.BASE_URL
const countries = feature(world as unknown as Topology, (world as unknown as Topology).objects.countries) as unknown as FeatureCollection

export type PointKind = 'open' | 'watch' | 'archive' | 'multi' | 'signal'
export interface PlanetPoint {
  key: string
  kind: PointKind
  lat: number
  lng: number
  color: string
  ids: string[]
  label: string
}

/** Сводит дела и сигналы в метки; близкие дела объединяются в «несколько дел» */
export function buildPoints(incidents: Incident[], signals: Signal[], layers: { active: boolean; archive: boolean; signals: boolean }): PlanetPoint[] {
  const pts: PlanetPoint[] = []
  for (const i of incidents) {
    const phase = phaseOf(i)
    if (phase === 'Закрыт' ? !layers.archive : !layers.active) continue
    const kind: PointKind = phase === 'Закрыт' ? 'archive' : phase === 'Стабилизирован' ? 'watch' : 'open'
    const near = pts.find((p) => p.kind !== 'signal' && Math.abs(p.lat - i.coords.lat) < 1.2 && Math.abs(p.lng - i.coords.lng) < 1.2)
    if (near) {
      near.ids.push(i.id)
      near.kind = 'multi'
      near.label = `${near.ids.length} дела · ${i.location.split(',')[0]}`
      continue
    }
    pts.push({ key: i.id, kind, lat: i.coords.lat, lng: i.coords.lng, color: CLASS_COLOR[i.threatClass], ids: [i.id], label: i.title })
  }
  if (layers.signals)
    for (const s of signals)
      if (s.verdict === 'не разобран') pts.push({ key: s.id, kind: 'signal', lat: s.coords.lat, lng: s.coords.lng, color: '#7fb2e5', ids: [s.id], label: s.location })
  return pts
}

/* ---------- звёздное небо с созвездиями ---------- */
function Sky() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const draw = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2)
      const { width, height } = c.getBoundingClientRect()
      c.width = width * dpr
      c.height = height * dpr
      const ctx = c.getContext('2d')!
      ctx.scale(dpr, dpr)
      let seed = 7
      const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646
      for (let n = 0; n < (width * height) / 900; n++) {
        ctx.fillStyle = `rgba(227,234,237,${0.15 + rnd() * 0.5})`
        const r = rnd() < 0.08 ? 1.3 : 0.6
        ctx.beginPath()
        ctx.arc(rnd() * width, rnd() * height, r, 0, Math.PI * 2)
        ctx.fill()
      }
      // созвездия: короткие ломаные из ярких звёзд
      ctx.strokeStyle = 'rgba(143,209,198,0.16)'
      ctx.lineWidth = 0.8
      for (let k = 0; k < 7; k++) {
        let x = rnd() * width
        let y = rnd() * height
        ctx.beginPath()
        ctx.moveTo(x, y)
        for (let j = 0; j < 3 + Math.floor(rnd() * 3); j++) {
          x += (rnd() - 0.5) * 140
          y += (rnd() - 0.5) * 110
          ctx.lineTo(x, y)
          ctx.fillStyle = 'rgba(227,234,237,0.7)'
          ctx.fillRect(x - 1, y - 1, 2, 2)
        }
        ctx.stroke()
      }
    }
    draw()
    const ro = new ResizeObserver(draw)
    ro.observe(c)
    return () => ro.disconnect()
  }, [])
  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden />
}

/* ---------- кольцо компаса и орбиты ---------- */
function Rings({ r, cx, cy }: { r: number; cx: number; cy: number }) {
  const ticks = Array.from({ length: 72 }, (_, n) => n)
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden>
      <g transform={`translate(${cx},${cy})`}>
        <circle r={r + 14} fill="none" stroke="rgba(143,209,198,0.25)" />
        {ticks.map((n) => {
          const a = (n / 72) * Math.PI * 2
          const l = n % 6 === 0 ? 7 : 3
          return (
            <line
              key={n}
              x1={Math.cos(a) * (r + 14)}
              y1={Math.sin(a) * (r + 14)}
              x2={Math.cos(a) * (r + 14 + l)}
              y2={Math.sin(a) * (r + 14 + l)}
              stroke="rgba(143,209,198,0.35)"
            />
          )
        })}
        <text y={-(r + 30)} textAnchor="middle" fontSize="11" fill="#8fd1c6" fontFamily="JetBrains Mono">
          С
        </text>
        <g className="orbit">
          <ellipse rx={r * 1.32} ry={r * 0.42} fill="none" stroke="rgba(227,234,237,0.12)" transform="rotate(-24)" />
          <circle cx={r * 1.32} cy={0} r={2.5} fill="#f0a35e" transform="rotate(-24)" />
        </g>
        <g className="orbit-rev">
          <ellipse rx={r * 1.12} ry={r * 1.2} fill="none" stroke="rgba(180,156,255,0.13)" strokeDasharray="2 6" transform="rotate(18)" />
        </g>
      </g>
    </svg>
  )
}

/* ---------- плоская карта ---------- */
function Flat({ points, selected, onSelect, borders, height }: { points: PlanetPoint[]; selected?: string | null; onSelect?: (p: PlanetPoint) => void; borders: boolean; height: number }) {
  const W = 1000
  const H = 500
  const proj = useMemo(() => geoEquirectangular().scale(W / (2 * Math.PI)).translate([W / 2, H / 2]), [])
  const path = useMemo(() => geoPath(proj), [proj])
  return (
    <div className="flex h-full items-center justify-center p-4" style={{ height }}>
      <svg viewBox={`0 0 ${W} ${H}`} className="max-h-full w-full" preserveAspectRatio="xMidYMid meet">
        <image href={`${BASE}planet/earth-relief-2k.jpg`} width={W} height={H} preserveAspectRatio="none" opacity={0.95} />
        <rect width={W} height={H} fill="none" stroke="rgba(143,209,198,0.25)" />
        {borders && countries.features.map((f: Feature, n) => <path key={n} d={path(f) ?? ''} fill="none" stroke="rgba(227,234,237,0.22)" strokeWidth={0.5} />)}
        {points.map((p) => {
          const xy = proj([p.lng, p.lat])
          if (!xy) return null
          return (
            <foreignObject key={p.key} x={xy[0] - 15} y={xy[1] - 15} width={30} height={30} className="overflow-visible">
              <button
                onClick={() => onSelect?.(p)}
                title={p.label}
                className={`mk mk-${p.kind} ${selected === p.key ? 'sel' : ''} absolute! top-1/2 left-1/2`}
                style={{ ['--c' as string]: p.color }}
              />
            </foreignObject>
          )
        })}
      </svg>
    </div>
  )
}

/* ---------- планета ---------- */
export default function Planet({
  points,
  selected,
  onSelect,
  height = 560,
  focus,
  compact,
}: {
  points: PlanetPoint[]
  selected?: string | null
  onSelect?: (p: PlanetPoint) => void
  height?: number
  focus?: { lat: number; lng: number } | null
  compact?: boolean
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const globe = useRef<GlobeMethods | undefined>(undefined)
  const [width, setWidth] = useState(700)
  const [mode, setMode] = useState<'globe' | 'flat'>('globe')
  const [borders, setBorders] = useState(false)
  const [pov, setPov] = useState({ lat: 20, lng: 40, altitude: 2.3 })

  useEffect(() => {
    if (!wrap.current) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const g = globe.current
    if (!g || mode !== 'globe') return
    const c = g.controls()
    c.autoRotate = !focus && !selected
    c.autoRotateSpeed = 0.25
    c.enableZoom = !compact
    if (focus) g.pointOfView({ lat: focus.lat, lng: focus.lng, altitude: compact ? 1.9 : 1.7 }, 1000)
  }, [focus, selected, mode, compact, width])

  const zoom = (k: number) => {
    const g = globe.current
    if (!g) return
    const p = g.pointOfView()
    g.pointOfView({ ...p, altitude: Math.min(4, Math.max(0.6, p.altitude * k)) }, 400)
  }

  // радиус глобуса на экране (камера с углом обзора 50°, радиус шара 100)
  const D = 100 * (1 + pov.altitude)
  const r = (height / 2) * (100 / Math.sqrt(D * D - 100 * 100)) / Math.tan((25 * Math.PI) / 180)

  const elFor = (d: object) => {
    const p = d as PlanetPoint
    const el = document.createElement('div')
    el.className = `mk mk-${p.kind}${selected === p.key ? ' sel' : ''}`
    el.style.setProperty('--c', p.color)
    el.title = p.label
    el.onclick = () => onSelect?.(p)
    return el
  }

  return (
    <div className="relative overflow-hidden" style={{ height }}>
      <Sky />
      <div ref={wrap} className="absolute inset-0">
        {mode === 'globe' ? (
          <>
            {!compact && <Rings r={r} cx={width / 2} cy={height / 2} />}
            <Globe
              ref={globe}
              width={width}
              height={height}
              backgroundColor="rgba(0,0,0,0)"
              globeImageUrl={`${BASE}planet/earth-relief.jpg`}
              bumpImageUrl={`${BASE}planet/earth-topology.png`}
              showAtmosphere
              atmosphereColor="#8fd1c6"
              atmosphereAltitude={0.13}
              showGraticules
              polygonsData={borders ? countries.features : []}
              polygonCapColor={() => 'rgba(0,0,0,0)'}
              polygonSideColor={() => 'rgba(0,0,0,0)'}
              polygonStrokeColor={() => 'rgba(227,234,237,0.35)'}
              polygonAltitude={0.004}
              htmlElementsData={points}
              htmlLat="lat"
              htmlLng="lng"
              htmlAltitude={0.01}
              htmlElement={elFor}
              htmlElementVisibilityModifier={(el, visible) => {
                el.style.opacity = visible ? '1' : '0'
                el.style.pointerEvents = visible ? 'auto' : 'none'
              }}
              onZoom={(p) => setPov({ lat: p.lat, lng: p.lng, altitude: p.altitude })}
              onGlobeReady={() => globe.current?.pointOfView(focus ? { ...focus, altitude: compact ? 1.9 : 1.7 } : { lat: 20, lng: 40, altitude: 2.3 }, 0)}
            />
          </>
        ) : (
          <Flat points={points} selected={selected} onSelect={onSelect} borders={borders} height={height} />
        )}
      </div>

      {!compact && (
        <>
          <div className="pointer-events-none absolute top-4 left-5">
            <div className="kicker">География наблюдений</div>
            <div className="mt-1 font-display text-lg italic">Земля</div>
          </div>
          {mode === 'globe' && (
            <div className="absolute right-4 bottom-4 flex flex-col overflow-hidden rounded-md border border-line-2 bg-bg/70 backdrop-blur">
              <button onClick={() => zoom(0.8)} className="h-9 w-9 text-lg text-dim hover:text-ink" aria-label="Приблизить">
                +
              </button>
              <button onClick={() => zoom(1.25)} className="h-9 w-9 border-t border-line-2 text-lg text-dim hover:text-ink" aria-label="Отдалить">
                −
              </button>
            </div>
          )}
          <div className="absolute bottom-4 left-4 flex flex-wrap items-center gap-2">
            <div className="flex rounded-full border border-line-2 bg-bg/70 p-1 backdrop-blur">
              {(
                [
                  ['globe', 'Глобус'],
                  ['flat', 'Плоскость'],
                ] as const
              ).map(([k, l]) => (
                <button key={k} onClick={() => setMode(k)} className={`rounded-full px-3.5 py-1 text-[13px] ${mode === k ? 'bg-surface-2 text-ink' : 'text-dim hover:text-ink'}`}>
                  {l}
                </button>
              ))}
            </div>
            <button
              onClick={() => setBorders((b) => !b)}
              className={`rounded-full border px-3.5 py-1.5 text-[13px] backdrop-blur ${borders ? 'border-teal/60 bg-teal/10 text-ink' : 'border-line-2 bg-bg/70 text-dim hover:text-ink'}`}
            >
              ◈ Границы стран
            </button>
          </div>
          <div className="pointer-events-none absolute top-4 right-5 hidden font-mono text-[11px] text-dim sm:block">
            {Math.abs(pov.lat).toFixed(1)}° {pov.lat >= 0 ? 'с. ш.' : 'ю. ш.'} · {Math.abs(pov.lng).toFixed(1)}° {pov.lng >= 0 ? 'в. д.' : 'з. д.'}
          </div>
        </>
      )}
    </div>
  )
}

export function PlanetLegend() {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13px] text-dim">
      <span>
        <MarkerGlyph kind="open" /> Активно
      </span>
      <span>
        <MarkerGlyph kind="watch" /> Стабилизировано
      </span>
      <span>
        <MarkerGlyph kind="archive" /> Закрыто
      </span>
      <span>
        <MarkerGlyph kind="multi" /> Несколько дел
      </span>
      <span>
        <MarkerGlyph kind="signal" /> Сигнал
      </span>
    </div>
  )
}
