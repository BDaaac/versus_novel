import { useEffect, useMemo, useRef, useState } from 'react'
import Globe, { type GlobeMethods } from 'react-globe.gl'
import type { Incident, Signal } from '../types'
import { CLASS_COLOR } from './ui'

export interface Marker {
  kind: 'incident' | 'signal'
  id: string
  lat: number
  lng: number
  color: string
  size: number
  label: string
  pulse: boolean
}

export function toMarkers(incidents: Incident[], signals: Signal[], layers: { active: boolean; archive: boolean; signals: boolean }): Marker[] {
  const m: Marker[] = []
  const seen = new Map<string, number>()
  const spread = (lat: number, lng: number) => {
    const k = `${lat.toFixed(1)},${lng.toFixed(1)}`
    const n = seen.get(k) ?? 0
    seen.set(k, n + 1)
    return n === 0 ? { lat, lng } : { lat: lat + 0.6 * Math.sin(n * 2.1), lng: lng + 0.6 * Math.cos(n * 2.1) }
  }
  for (const i of incidents) {
    if (!i.coords) continue
    if (i.active ? !layers.active : !layers.archive) continue
    m.push({
      kind: 'incident',
      id: i.id,
      ...spread(i.coords.lat, i.coords.lng),
      color: i.active ? CLASS_COLOR[i.threatClass] : '#4c5c5a',
      size: i.active ? 0.35 + i.threatClass * 0.08 : 0.25,
      label: `${i.id} · ${i.title}`,
      pulse: i.active,
    })
  }
  if (layers.signals)
    for (const s of signals) {
      if (s.verdict !== 'не разобран') continue
      m.push({ kind: 'signal', id: s.id, lat: s.coords.lat, lng: s.coords.lng, color: '#5aa9ff', size: 0.25, label: `${s.id} · ${s.source}`, pulse: true })
    }
  return m
}

export default function GlobeView({
  markers,
  onSelect,
  height = 520,
  focus,
}: {
  markers: Marker[]
  onSelect?: (m: Marker) => void
  height?: number
  focus?: { lat: number; lng: number } | null
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const globe = useRef<GlobeMethods | undefined>(undefined)
  const [width, setWidth] = useState(600)

  useEffect(() => {
    if (!wrap.current) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const g = globe.current
    if (!g) return
    const c = g.controls()
    c.autoRotate = !focus
    c.autoRotateSpeed = 0.35
    c.enableZoom = true
    if (focus) g.pointOfView({ lat: focus.lat, lng: focus.lng, altitude: 1.6 }, 1200)
    else g.pointOfView({ lat: 35, lng: 60, altitude: 1.9 }, 0)
  }, [focus, width])

  const rings = useMemo(() => markers.filter((m) => m.pulse), [markers])

  return (
    <div ref={wrap} className="w-full overflow-hidden" style={{ height }}>
      <Globe
        ref={globe}
        width={width}
        height={height}
        backgroundColor="rgba(0,0,0,0)"
        globeImageUrl={`${import.meta.env.BASE_URL}textures/earth-night.jpg`}
        bumpImageUrl={`${import.meta.env.BASE_URL}textures/earth-topology.png`}
        showAtmosphere
        atmosphereColor="#4fe0a6"
        atmosphereAltitude={0.12}
        pointsData={markers}
        pointLat="lat"
        pointLng="lng"
        pointColor="color"
        pointAltitude={(d) => ((d as Marker).kind === 'incident' ? 0.02 + (d as Marker).size * 0.05 : 0.01)}
        pointRadius="size"
        pointLabel={(d) => `<div style="font-family:JetBrains Mono,monospace;font-size:11px;background:#0d1112;border:1px solid #2c3b3e;padding:4px 8px;color:#d6e2e0">${(d as Marker).label}</div>`}
        onPointClick={(d) => onSelect?.(d as Marker)}
        ringsData={rings}
        ringLat="lat"
        ringLng="lng"
        ringColor={(d: object) => (t: number) => {
          const c = (d as Marker).color
          const a = Math.round((1 - t) * 255).toString(16).padStart(2, '0')
          return c + a
        }}
        ringMaxRadius={(d: object) => ((d as Marker).kind === 'signal' ? 2 : 4)}
        ringPropagationSpeed={1.5}
        ringRepeatPeriod={(d: object) => ((d as Marker).kind === 'signal' ? 2200 : 1400)}
      />
    </div>
  )
}
