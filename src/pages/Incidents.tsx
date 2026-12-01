import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Chip, ClassMark, Frame, PageHead, PhaseTag, type Phase, StatusTag, fmtDate } from '../components/ui'
import { byId, caseOf, incidents, phaseOf, realities } from '../data'

const PRIO: Record<string, string> = { высокий: '#ff5d6c', средний: '#e8c766', низкий: '#8c9ba5' }

export default function Incidents() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [phase, setPhase] = useState<'' | Phase>('')
  const [reality, setReality] = useState('')

  const rows = useMemo(
    () =>
      incidents.filter(
        (i) =>
          (!q || (i.id + i.title + i.location).toLowerCase().includes(q.toLowerCase())) &&
          (!phase || phaseOf(i) === phase) &&
          (!reality || i.reality === reality),
      ),
    [q, phase, reality],
  )

  return (
    <>
      <PageHead path="Дела · реестр" title="Реестр" accent="дел" sub="Каждое дело проходит три фазы: активно, пока идёт работа; стабилизировано, когда угроза сдержана, но не снята; закрыто после итогового заключения и разбора." />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Номер, название, город…"
          className="w-full rounded-md border border-line-2 bg-surface/70 px-4 py-2 text-[15px] placeholder:text-faint focus:border-teal focus:outline-none sm:w-72"
        />
        {(['', 'Активен', 'Стабилизирован', 'Закрыт'] as const).map((p) => (
          <Chip key={p || 'all'} active={phase === p} onClick={() => setPhase(p)}>
            {p || 'все'} <span className="opacity-60">{p ? incidents.filter((i) => phaseOf(i) === p).length : incidents.length}</span>
          </Chip>
        ))}
        <select value={reality} onChange={(e) => setReality(e.target.value)} className="max-w-full rounded-md border border-line-2 bg-surface px-3 py-1.5 text-sm focus:outline-none">
          <option value="">все реальности</option>
          {realities.map((r) => (
            <option key={r.code} value={r.code}>
              {r.code} · {r.name}
            </option>
          ))}
        </select>
      </div>

      <Frame className="overflow-x-auto">
        <table className="w-full min-w-[980px] text-[14px]">
          <thead>
            <tr className="border-b border-line text-left">
              {['Дело', 'Название', 'Фаза', 'Итог / статус', 'Приоритет', 'Класс', 'Командир', 'Задачи', 'Открыто'].map((h) => (
                <th key={h} className="kicker px-4 py-3 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => {
              const c = caseOf(i.id)
              const open = c.tasks.filter((t) => t.status === 'открыта' || t.status === 'просрочена').length
              return (
                <tr key={i.id} onClick={() => nav(`/incidents/${encodeURIComponent(i.id)}`)} className="cursor-pointer border-b border-line/60 hover:bg-surface-2/70">
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-dim">{i.id}</td>
                  <td className="px-4 py-3">
                    <div className="font-display text-[17px] leading-snug">{i.title}</div>
                    <div className="text-[12px] text-faint">
                      {i.reality} · {i.location.split(',').slice(-1)[0].trim()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <PhaseTag p={phaseOf(i)} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusTag s={i.status} />
                  </td>
                  <td className="px-4 py-3 text-[13px]" style={{ color: PRIO[c.priority] }}>
                    {c.priority}
                  </td>
                  <td className="px-4 py-3">
                    <ClassMark c={i.threatClass} />
                  </td>
                  <td className="px-4 py-3 text-[13px] text-dim">{byId.staff(c.roles.commander)?.callsign ?? '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{c.tasks.length ? `${open} / ${c.tasks.length}` : '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-dim">{fmtDate(i.detectedAt)}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-10 text-center text-dim">Ничего не найдено.</div>}
      </Frame>
    </>
  )
}
