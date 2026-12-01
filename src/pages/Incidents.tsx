import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CLASS_COLOR, Chip, ClassMark, PageHead, StatusTag, fmtDate } from '../components/ui'
import { incidents, realities } from '../data'

export default function Incidents() {
  const [q, setQ] = useState('')
  const [cls, setCls] = useState(0)
  const [reality, setReality] = useState('')
  const [mode, setMode] = useState<'all' | 'active' | 'closed'>('all')

  const rows = useMemo(
    () =>
      incidents.filter(
        (i) =>
          (!q || (i.id + i.title + i.location + i.region).toLowerCase().includes(q.toLowerCase())) &&
          (!cls || i.threatClass === cls) &&
          (!reality || i.reality === reality) &&
          (mode === 'all' || (mode === 'active' ? i.active : !i.active)),
      ),
    [q, cls, reality, mode],
  )

  // группировка по годам
  const byYear = useMemo(() => {
    const m = new Map<string, typeof rows>()
    for (const r of rows) {
      const y = r.detectedAt.slice(0, 4)
      m.set(y, [...(m.get(y) ?? []), r])
    }
    return [...m.entries()]
  }, [rows])

  return (
    <>
      <PageHead path="дела · реестр" title="Реестр дел" sub={`${incidents.length} дел за всё время, ${incidents.filter((i) => i.active).length} в работе.`} />

      <div className="mb-8 space-y-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Номер, название, город…"
          className="w-full rounded-md border border-line-2 bg-surface px-4 py-2.5 text-[15px] placeholder:text-faint focus:border-acc focus:outline-none md:max-w-md"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Chip active={mode === 'all'} onClick={() => setMode('all')}>
            все
          </Chip>
          <Chip active={mode === 'active'} onClick={() => setMode('active')}>
            в работе
          </Chip>
          <Chip active={mode === 'closed'} onClick={() => setMode('closed')}>
            закрытые
          </Chip>
          <span className="mx-2 h-5 w-px bg-line-2" />
          {[1, 2, 3, 4, 5].map((c) => (
            <button key={c} onClick={() => setCls(cls === c ? 0 : c)} className={`rounded-md p-0.5 ${cls === c ? 'ring-2 ring-ink' : 'opacity-70 hover:opacity-100'}`}>
              <ClassMark c={c} />
            </button>
          ))}
          <span className="mx-2 h-5 w-px bg-line-2" />
          <select value={reality} onChange={(e) => setReality(e.target.value)} className="max-w-full rounded-md border border-line-2 bg-surface px-3 py-1.5 text-sm text-ink focus:outline-none">
            <option value="">все реальности</option>
            {realities.map((r) => (
              <option key={r.code} value={r.code}>
                {r.code} · {r.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {byYear.map(([y, list]) => (
        <section key={y} className="mb-8">
          <div className="mb-2 flex items-baseline gap-3">
            <span className="font-display text-xl text-dim">{y}</span>
            <span className="h-px flex-1 bg-line" />
            <span className="font-mono text-xs text-faint">{list.length}</span>
          </div>
          <div className="space-y-2">
            {list.map((i) => (
              <Link
                key={i.id}
                to={`/incidents/${encodeURIComponent(i.id)}`}
                className="group grid grid-cols-[6px_1fr] overflow-hidden rounded-md border border-line bg-surface transition-colors hover:border-line-2 hover:bg-surface-2"
              >
                <span style={{ background: i.active ? CLASS_COLOR[i.threatClass] : '#3d4145' }} />
                <div className="grid gap-x-6 gap-y-1 px-4 py-3.5 md:grid-cols-[130px_minmax(0,1fr)_160px_230px] md:items-center">
                  <div className="font-mono text-xs text-dim">{i.id}</div>
                  <div className="min-w-0">
                    <div className="font-medium group-hover:text-acc">{i.title}</div>
                    <div className="truncate text-sm text-dim">
                      {i.location} · {i.types.join(', ')}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <ClassMark c={i.threatClass} />
                    <span className="font-mono text-xs text-faint">{i.reality}</span>
                    <span className="font-mono text-xs text-faint">{fmtDate(i.detectedAt).slice(0, 5)}</span>
                  </div>
                  <StatusTag s={i.status} />
                </div>
              </Link>
            ))}
          </div>
        </section>
      ))}
      {rows.length === 0 && <div className="rounded-md border border-dashed border-line-2 p-10 text-center text-dim">Ничего не найдено.</div>}
    </>
  )
}
