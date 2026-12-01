import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import WorldMap, { toPoints, type MapPoint } from '../components/WorldMap'
import { Box, Chip, ClassMark, PageHead, StatusTag, fmtDate, fmtDateTime } from '../components/ui'
import { byId, incidents, signals } from '../data'

const YEARS = [...new Set(incidents.map((i) => +i.detectedAt.slice(0, 4)))].sort()

export default function Monitor() {
  const [layers, setLayers] = useState({ active: true, archive: true, signals: true })
  const [year, setYear] = useState(YEARS[YEARS.length - 1])
  const [sel, setSel] = useState<MapPoint | null>(null)

  const visible = useMemo(() => incidents.filter((i) => +i.detectedAt.slice(0, 4) <= year), [year])
  const points = useMemo(() => toPoints(visible, signals, layers), [visible, layers])
  const inc = sel && sel.kind !== 'signal' ? byId.incident(sel.id) : undefined
  const sig = sel?.kind === 'signal' ? signals.find((s) => s.id === sel.id) : undefined
  const toggle = (k: keyof typeof layers) => setLayers((l) => ({ ...l, [k]: !l[k] }))

  return (
    <>
      <PageHead path="карта · сеть станций К-5" title="Карта обстановки" sub="Где и когда открывались прорывы. Сдвиньте шкалу лет, чтобы увидеть, как менялась обстановка." />

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Chip active={layers.active} onClick={() => toggle('active')}>
          ● Активные дела
        </Chip>
        <Chip active={layers.archive} onClick={() => toggle('archive')}>
          ○ Закрытые дела
        </Chip>
        <Chip active={layers.signals} onClick={() => toggle('signals')}>
          + Сигналы
        </Chip>
        <span className="ml-auto flex items-center gap-2 text-xs text-dim">
          класс:
          {[1, 2, 3, 4, 5].map((c) => (
            <ClassMark key={c} c={c} />
          ))}
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0">
          <Box className="overflow-hidden p-2">
            <WorldMap height={500} points={points} selected={sel?.id} onSelect={setSel} />
          </Box>
          <div className="mt-4 rounded-md border border-line bg-surface px-4 py-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-dim">Хронология: дела, обнаруженные до конца</span>
              <span className="font-display text-lg text-acc">{year}</span>
            </div>
            <input type="range" min={YEARS[0]} max={YEARS[YEARS.length - 1]} value={year} onChange={(e) => setYear(+e.target.value)} className="mt-2 w-full accent-[#ff6b2c]" />
            <div className="flex justify-between font-mono text-[10px] text-faint">
              {YEARS.map((y) => (
                <span key={y}>{y}</span>
              ))}
            </div>
          </div>
        </div>

        <aside>
          {!sel && (
            <div className="rounded-md border border-dashed border-line-2 p-6 text-sm text-dim">
              Выберите точку на карте.
              <div className="mt-4 space-y-2">
                {visible
                  .filter((i) => i.active)
                  .map((i) => (
                    <button key={i.id} onClick={() => setSel({ kind: 'active', id: i.id, lat: i.coords.lat, lng: i.coords.lng, c: i.threatClass, label: i.title })} className="flex w-full items-center gap-3 text-left text-ink hover:text-acc">
                      <ClassMark c={i.threatClass} />
                      <span className="truncate">{i.title}</span>
                    </button>
                  ))}
              </div>
            </div>
          )}
          {inc && (
            <div className="rounded-md border border-line bg-surface p-5">
              <div className="font-mono text-xs text-dim">{inc.id}</div>
              <h2 className="mt-1 font-display text-lg leading-snug">{inc.title}</h2>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <ClassMark c={inc.threatClass} label />
                <StatusTag s={inc.status} />
              </div>
              <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-sm">
                <dt className="text-dim">Место</dt>
                <dd>{inc.location}</dd>
                <dt className="text-dim">Обнаружен</dt>
                <dd>{fmtDate(inc.detectedAt)}</dd>
                <dt className="text-dim">Реальность</dt>
                <dd>{inc.reality}</dd>
              </dl>
              <p className="mt-4 text-sm leading-relaxed text-ink/85">{inc.summary}</p>
              <Link to={`/incidents/${encodeURIComponent(inc.id)}`} className="mt-5 inline-block rounded-md bg-acc px-4 py-2 text-sm font-medium text-bg hover:brightness-110">
                Открыть дело
              </Link>
            </div>
          )}
          {sig && (
            <div className="rounded-md border border-info/40 bg-surface p-5">
              <div className="font-mono text-xs text-info">{sig.id}</div>
              <div className="mt-1 text-sm text-dim">
                {sig.source} · {fmtDateTime(sig.at)}
              </div>
              <h2 className="mt-2 font-display text-base">{sig.location}</h2>
              <p className="mt-3 text-sm text-ink/85">{sig.text}</p>
              <Link to="/signals" className="mt-5 inline-block rounded-md border border-info px-4 py-2 text-sm text-info">
                К разбору сигналов
              </Link>
            </div>
          )}
        </aside>
      </div>
    </>
  )
}
