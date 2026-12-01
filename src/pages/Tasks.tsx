import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip, Frame, PageHead, fmtDate } from '../components/ui'
import { NOW, allTasks, byId } from '../data'

const TODAY = NOW.toISOString().slice(0, 10)
const TONE: Record<string, string> = { открыта: '#8fd1c6', просрочена: '#ff5d6c', выполнена: '#56656f', отменена: '#56656f' }

export default function Tasks() {
  const [status, setStatus] = useState<'активные' | 'просроченные' | 'все'>('активные')
  const [owner, setOwner] = useState('')
  const owners = useMemo(() => [...new Set(allTasks.map((t) => t.owner))].map((id) => byId.staff(id)).filter(Boolean), [])
  const isOverdue = (t: (typeof allTasks)[number]) => t.status === 'просрочена' || (t.status === 'открыта' && t.due < TODAY)

  const rows = allTasks
    .filter((t) => (status === 'все' ? true : status === 'просроченные' ? isOverdue(t) : t.status === 'открыта' || t.status === 'просрочена'))
    .filter((t) => !owner || t.owner === owner)
    .sort((a, b) => a.due.localeCompare(b.due))

  return (
    <>
      <PageHead
        path="Дела · поручения"
        title="Задачи"
        sub="Поручения по всем делам: кто отвечает, к какому сроку, что сорвано. Дело нельзя закрыть, пока по нему остаются открытые задачи."
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {(['активные', 'просроченные', 'все'] as const).map((s) => (
          <Chip key={s} active={status === s} onClick={() => setStatus(s)}>
            {s}
          </Chip>
        ))}
        <select value={owner} onChange={(e) => setOwner(e.target.value)} className="rounded-md border border-line-2 bg-surface px-3 py-1.5 text-sm focus:outline-none">
          <option value="">все исполнители</option>
          {owners.map((s) => (
            <option key={s!.id} value={s!.id}>
              {s!.callsign} · {s!.name}
            </option>
          ))}
        </select>
      </div>
      {allTasks.length === 0 && <p className="text-dim">Данные о задачах ещё не загружены.</p>}
      <div className="space-y-2">
        {rows.map((t) => {
          const s = byId.staff(t.owner)
          const late = isOverdue(t)
          return (
            <Frame key={t.id} tone={late ? 'acc' : undefined} className="grid items-center gap-x-6 gap-y-1 px-5 py-3.5 md:grid-cols-[110px_minmax(0,1fr)_200px_120px_110px]">
              <span className="font-mono text-xs text-faint">{t.id}</span>
              <div className="min-w-0">
                <div className="text-[15px]">{t.title}</div>
                <Link to={`/incidents/${encodeURIComponent(t.incident.id)}?tab=tasks`} className="text-[13px] text-dim hover:text-teal">
                  {t.incident.id} · {t.incident.title}
                </Link>
              </div>
              <Link to={`/staff/${encodeURIComponent(t.owner)}`} className="text-[13px] hover:text-teal">
                {s ? `${s.callsign} · ${s.name}` : t.owner}
              </Link>
              <span className={`font-mono text-xs ${late ? 'text-crit' : 'text-dim'}`}>до {fmtDate(t.due)}</span>
              <span className="text-[13px]" style={{ color: late ? '#ff5d6c' : TONE[t.status] }}>
                {late && t.status === 'открыта' ? 'просрочена' : t.status}
              </span>
            </Frame>
          )
        })}
      </div>
    </>
  )
}
