import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import GlobeView, { toMarkers, type Marker } from '../components/GlobeView'
import { ClassBadge, PageTitle, Panel, StatusBadge, fmtDate, fmtDateTime } from '../components/ui'
import { byId, incidents, signals } from '../data'

export default function Monitor() {
  const [layers, setLayers] = useState({ active: true, archive: true, signals: true })
  const [sel, setSel] = useState<Marker | null>(null)
  const markers = useMemo(() => toMarkers(incidents, signals, layers), [layers])
  const inc = sel?.kind === 'incident' ? byId.incident(sel.id) : undefined
  const sig = sel?.kind === 'signal' ? signals.find((s) => s.id === sel.id) : undefined

  const toggle = (k: keyof typeof layers) => setLayers((l) => ({ ...l, [k]: !l[k] }))

  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle code="ГМ · сеть К-5" title="Глобальный монитор" sub="Точки прорывов и неразобранные сигналы. Нажмите на точку, чтобы открыть сводку." />
      <div className="grid gap-4 lg:grid-cols-[200px_minmax(0,1fr)_280px]">
        <Panel title="Слои">
          {(
            [
              ['active', 'Активные инциденты', '#ff5a52'],
              ['archive', 'Закрытые дела', '#4c5c5a'],
              ['signals', 'Неразобранные сигналы', '#5aa9ff'],
            ] as const
          ).map(([k, label, c]) => (
            <label key={k} className="flex cursor-pointer items-center gap-2 py-1.5 text-sm">
              <input type="checkbox" checked={layers[k]} onChange={() => toggle(k)} style={{ accentColor: c }} />
              <span className="inline-block h-2 w-2 rounded-full" style={{ background: c }} />
              {label}
            </label>
          ))}
          <div className="label mt-5 mb-2">Классы</div>
          {[1, 2, 3, 4, 5].map((c) => (
            <div key={c} className="py-0.5">
              <ClassBadge c={c} full />
            </div>
          ))}
        </Panel>

        <div className="panel corner min-w-0">
          <GlobeView height={600} markers={markers} onSelect={setSel} focus={sel ? { lat: sel.lat, lng: sel.lng } : null} />
        </div>

        <Panel title="Сводка по точке">
          {!sel && <p className="text-sm text-dim">Точка не выбрана.</p>}
          {inc && (
            <div className="space-y-3">
              <div className="font-mono text-xs text-acc">{inc.id}</div>
              <div className="text-lg font-semibold">{inc.title}</div>
              <div className="flex flex-wrap gap-2">
                <ClassBadge c={inc.threatClass} full />
                <StatusBadge s={inc.status} />
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-sm">
                <dt className="text-dim">Место</dt>
                <dd>{inc.location}</dd>
                <dt className="text-dim">Обнаружен</dt>
                <dd>{fmtDate(inc.detectedAt)}</dd>
                <dt className="text-dim">Реальность</dt>
                <dd>{inc.reality}</dd>
                <dt className="text-dim">Координаты</dt>
                <dd className="font-mono text-xs">
                  {inc.coords.lat.toFixed(2)}°, {inc.coords.lng.toFixed(2)}°
                </dd>
              </dl>
              <p className="text-sm text-ink/80">{inc.summary}</p>
              <Link to={`/incidents/${encodeURIComponent(inc.id)}`} className="inline-block bg-acc px-3 py-1.5 font-mono text-xs font-bold text-bg">
                ОТКРЫТЬ ДЕЛО
              </Link>
            </div>
          )}
          {sig && (
            <div className="space-y-3">
              <div className="font-mono text-xs text-info">{sig.id}</div>
              <div className="font-mono text-xs text-dim">
                {sig.source} · {fmtDateTime(sig.at)}
              </div>
              <div className="text-sm">{sig.location}</div>
              <p className="text-sm text-ink/80">{sig.text}</p>
              <Link to="/signals" className="inline-block border border-info px-3 py-1.5 font-mono text-xs text-info">
                К РАЗБОРУ
              </Link>
            </div>
          )}
        </Panel>
      </div>
    </div>
  )
}
