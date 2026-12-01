import { geoGraticule10, geoNaturalEarth1, geoPath } from 'd3-geo'
import type { FeatureCollection } from 'geojson'
import { useMemo, useState } from 'react'
import { feature } from 'topojson-client'
import type { Topology } from 'topojson-specification'
import world from 'world-atlas/countries-110m.json'
import type { Incident, Signal } from '../types'
import { CLASS_COLOR } from './ui'

const countries = feature(world as unknown as Topology, (world as unknown as Topology).objects.countries) as unknown as FeatureCollection

export interface MapPoint {
  kind: 'active' | 'archive' | 'signal'
  id: string
  lat: number
  lng: number
  c: number
  label: string
}

export function toPoints(incidents: Incident[], signals: Signal[], layers: { active: boolean; archive: boolean; signals: boolean }): MapPoint[] {
  const pts: MapPoint[] = []
  for (const i of incidents) {
    if (i.active ? !layers.active : !layers.archive) continue
    pts.push({ kind: i.active ? 'active' : 'archive', id: i.id, lat: i.coords.lat, lng: i.coords.lng, c: i.threatClass, label: i.title })
  }
  if (layers.signals)
    for (const s of signals) if (s.verdict === 'не разобран') pts.push({ kind: 'signal', id: s.id, lat: s.coords.lat, lng: s.coords.lng, c: 0, label: s.location })
  return pts
}

export default function WorldMap({
  points,
  selected,
  onSelect,
  focus,
  height = 480,
  labels = true,
}: {
  points: MapPoint[]
  selected?: string | null
  onSelect?: (p: MapPoint) => void
  focus?: { lat: number; lng: number; zoom?: number }
  height?: number
  labels?: boolean
}) {
  const W = 960
  const H = height
  const [hover, setHover] = useState<MapPoint | null>(null)

  const { path, proj, grat } = useMemo(() => {
    const p = geoNaturalEarth1()
    if (focus) {
      p.rotate([-focus.lng, 0]).center([0, focus.lat]).scale(W * 0.55 * (focus.zoom ?? 4)).translate([W / 2, H / 2])
    } else {
      p.fitExtent(
        [
          [8, 8],
          [W - 8, H - 8],
        ],
        { type: 'Sphere' },
      )
    }
    return { proj: p, path: geoPath(p), grat: geoGraticule10() }
  }, [focus, H])

  // разводим совпадающие точки
  const placed = useMemo(() => {
    const seen = new Map<string, number>()
    return points
      .map((pt) => {
        const xy = proj([pt.lng, pt.lat])
        if (!xy) return null
        const k = `${Math.round(xy[0] / 6)},${Math.round(xy[1] / 6)}`
        const n = seen.get(k) ?? 0
        seen.set(k, n + 1)
        const off = n === 0 ? [0, 0] : [Math.cos(n * 2.2) * 9, Math.sin(n * 2.2) * 9]
        return { pt, x: xy[0] + off[0], y: xy[1] + off[1] }
      })
      .filter(Boolean) as { pt: MapPoint; x: number; y: number }[]
  }, [points, proj])

  const order = { archive: 0, signal: 1, active: 2 }
  placed.sort((a, b) => order[a.pt.kind] - order[b.pt.kind])

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full select-none" role="img" aria-label="Карта обстановки">
        <defs>
          <pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#2c2f32" strokeWidth="1" />
          </pattern>
        </defs>
        <path d={path({ type: 'Sphere' }) ?? ''} fill="#151617" stroke="#2c2f32" />
        <path d={path(grat) ?? ''} fill="none" stroke="#202224" strokeWidth={0.7} />
        <g>
          {countries.features.map((f, n) => (
            <path key={n} d={path(f) ?? ''} fill="url(#hatch)" stroke="#3d4145" strokeWidth={0.5} />
          ))}
        </g>
        {placed.map(({ pt, x, y }) => {
          const sel = selected === pt.id
          if (pt.kind === 'signal')
            return (
              <g key={pt.id} transform={`translate(${x},${y})`} className="cursor-pointer" onClick={() => onSelect?.(pt)} onMouseEnter={() => setHover(pt)} onMouseLeave={() => setHover(null)}>
                <circle r={10} fill="transparent" />
                <path d="M-5 0H5M0 -5V5" stroke="#7aa6c2" strokeWidth={sel ? 2.5 : 1.6} />
                <circle r={7} fill="none" stroke="#7aa6c2" strokeDasharray="2 2" opacity={0.7} />
              </g>
            )
          const color = pt.kind === 'active' ? CLASS_COLOR[pt.c] : '#7d786f'
          const r = pt.kind === 'active' ? 3 + pt.c * 1.1 : 3
          return (
            <g key={pt.id} transform={`translate(${x},${y})`} className="cursor-pointer" onClick={() => onSelect?.(pt)} onMouseEnter={() => setHover(pt)} onMouseLeave={() => setHover(null)}>
              <circle r={14} fill="transparent" />
              {pt.kind === 'active' && <circle className="pulse" r={3} fill="none" stroke={color} strokeWidth={1.5} />}
              {pt.kind === 'active' ? <circle r={r} fill={color} stroke="#121314" strokeWidth={1.5} /> : <circle r={r} fill="#121314" stroke={color} strokeWidth={1.3} />}
              {sel && <circle r={r + 6} fill="none" stroke="#ebe6db" strokeWidth={1.2} />}
              {labels && pt.kind === 'active' && (
                <text x={r + 6} y={4} fontSize={11} fontFamily="PT Mono, monospace" fill="#ebe6db" stroke="#121314" strokeWidth={3} paintOrder="stroke">
                  {pt.id.slice(-9)}
                </text>
              )}
            </g>
          )
        })}
      </svg>
      {hover && (
        <div className="pointer-events-none absolute top-3 left-3 max-w-xs rounded-md border border-line-2 bg-bg/95 px-3 py-2 text-sm shadow-xl">
          <div className="font-mono text-[11px] text-dim">{hover.id}</div>
          <div>{hover.label}</div>
        </div>
      )}
    </div>
  )
}
