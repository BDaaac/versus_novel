import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import Planet, { PlanetLegend, buildPoints, type PlanetPoint } from '../components/Planet'
import { Chip, ClassMark, Frame, PageHead, PhaseTag, fmtDate } from '../components/ui'
import { byId, incidents, phaseOf, realities, signals } from '../data'

export default function Monitor() {
  const [layers, setLayers] = useState({ active: true, archive: true, signals: true })
  const [reality, setReality] = useState('')
  const [sel, setSel] = useState<PlanetPoint | null>(null)
  const list = useMemo(() => incidents.filter((i) => !reality || i.reality === reality), [reality])
  const points = useMemo(() => buildPoints(list, reality ? [] : signals, layers), [list, layers, reality])
  const toggle = (k: keyof typeof layers) => setLayers((l) => ({ ...l, [k]: !l[k] }))
  const focusOn = (id: string) => {
    const i = byId.incident(id)
    if (i) setSel({ key: id, kind: 'open', lat: i.coords.lat, lng: i.coords.lng, color: '', ids: [id], label: i.title })
  }
  const selIncidents = sel?.kind !== 'signal' ? (sel?.ids ?? []).map((id) => byId.incident(id)).filter(Boolean) : []
  const selSignal = sel?.kind === 'signal' ? signals.find((s) => s.id === sel.key) : undefined

  return (
    <>
      <PageHead path="Земля · полевые наблюдения" title="Карта" accent="прорывов" />
      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap gap-2">
            <Chip active={layers.active} onClick={() => toggle('active')}>
              Открытые дела
            </Chip>
            <Chip active={layers.archive} onClick={() => toggle('archive')}>
              Архив
            </Chip>
            <Chip active={layers.signals} onClick={() => toggle('signals')}>
              Сигналы
            </Chip>
          </div>
          <Frame className="overflow-hidden" aug="tl-clip tr-clip br-clip bl-clip border">
            <Planet height={640} points={points} selected={sel?.key} onSelect={setSel} focus={sel ? { lat: sel.lat, lng: sel.lng } : null} />
          </Frame>
          <div className="mt-3">
            <PlanetLegend />
          </div>
        </div>

        <aside className="space-y-6">
          {(selIncidents.length > 0 || selSignal) && (
            <Frame tone="teal" className="p-5">
              {selSignal && (
                <>
                  <div className="kicker text-info!">{selSignal.source}</div>
                  <div className="mt-1 font-display text-xl">{selSignal.location}</div>
                  <p className="mt-2 font-mono text-[13px] leading-relaxed text-ink/85">{selSignal.text}</p>
                  <Link to="/signals" className="mt-4 inline-block text-sm text-teal hover:underline">
                    К разбору →
                  </Link>
                </>
              )}
              {selIncidents.map(
                (i) =>
                  i && (
                    <div key={i.id} className="mb-4 last:mb-0">
                      <div className="flex justify-between font-mono text-[11px] text-dim">
                        <span>{i.id}</span>
                        <PhaseTag p={phaseOf(i)} />
                      </div>
                      <div className="mt-1 font-display text-xl leading-snug">{i.title}</div>
                      <div className="mt-1 text-sm text-dim">{i.location}</div>
                      <p className="mt-2 text-sm leading-relaxed text-ink/85">{i.summary}</p>
                      <Link to={`/incidents/${encodeURIComponent(i.id)}`} className="mt-3 inline-block text-sm text-teal hover:underline">
                        Открыть дело →
                      </Link>
                    </div>
                  ),
              )}
            </Frame>
          )}

          <div>
            <div className="mb-3 flex items-baseline justify-between">
              <h2 className="font-display text-[22px]">Журнал дел</h2>
              <span className="font-mono text-xs text-dim">
                {list.length} / {incidents.length}
              </span>
            </div>
            <label className="mb-3 flex items-center gap-3 text-sm text-dim">
              Реальность
              <select value={reality} onChange={(e) => setReality(e.target.value)} className="min-w-0 flex-1 rounded-md border border-line-2 bg-surface px-3 py-1.5 text-ink focus:outline-none">
                <option value="">все</option>
                {realities.map((r) => (
                  <option key={r.code} value={r.code}>
                    {r.code} · {r.name}
                  </option>
                ))}
              </select>
            </label>
            <ul className="max-h-[560px] divide-y divide-line overflow-y-auto border-y border-line">
              {list.map((i) => (
                <li key={i.id}>
                  <button onClick={() => focusOn(i.id)} className={`flex w-full gap-3 px-1 py-3 text-left hover:bg-surface/60 ${sel?.ids.includes(i.id) ? 'bg-surface' : ''}`}>
                    <span className="mt-1">
                      <ClassMark c={i.threatClass} />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-mono text-[11px] text-faint">
                        {i.id.slice(4)} · {fmtDate(i.detectedAt)}
                      </span>
                      <span className="block font-display text-[17px] leading-snug">{i.title}</span>
                      <span className="block truncate text-[13px] text-dim">{i.location}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  )
}
