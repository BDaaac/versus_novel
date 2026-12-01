import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ClassBadge, PageTitle, StatusBadge, fmtDate } from '../components/ui'
import { incidents, realities } from '../data'

const STATUSES = ['Сигнал', 'Расследование', 'Операция', 'Под наблюдением', 'Урегулирование невозможно', 'Нейтрализован', 'Соглашение', 'Изолирован', 'Угас']

export default function Incidents() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [cls, setCls] = useState(0)
  const [status, setStatus] = useState('')
  const [reality, setReality] = useState('')
  const [onlyActive, setOnlyActive] = useState(false)

  const rows = useMemo(
    () =>
      incidents.filter(
        (i) =>
          (!q || (i.id + i.title + i.location + i.region).toLowerCase().includes(q.toLowerCase())) &&
          (!cls || i.threatClass === cls) &&
          (!status || i.status === status) &&
          (!reality || i.reality === reality) &&
          (!onlyActive || i.active),
      ),
    [q, cls, status, reality, onlyActive],
  )

  const sel = 'max-w-full min-w-0 border border-line bg-bg px-2 py-1.5 font-mono text-xs text-ink focus:border-acc focus:outline-none'

  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle code="РИ · реестр" title="Реестр инцидентов" sub={`Всего дел: ${incidents.length}. Активных: ${incidents.filter((i) => i.active).length}.`} />
      <div className="panel mb-4 flex flex-wrap items-center gap-2 p-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Номер, название, место…" className={`${sel} w-full sm:w-auto sm:min-w-48 sm:flex-1`} />
        <select value={cls} onChange={(e) => setCls(+e.target.value)} className={sel}>
          <option value={0}>Класс: все</option>
          {[1, 2, 3, 4, 5].map((c) => (
            <option key={c} value={c}>
              Класс {c}
            </option>
          ))}
        </select>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className={sel}>
          <option value="">Статус: все</option>
          {STATUSES.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <select value={reality} onChange={(e) => setReality(e.target.value)} className={sel}>
          <option value="">Реальность: все</option>
          {realities.map((r) => (
            <option key={r.code} value={r.code}>
              {r.code} · {r.name}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 px-2 font-mono text-xs text-dim">
          <input type="checkbox" checked={onlyActive} onChange={(e) => setOnlyActive(e.target.checked)} className="accent-[#4fe0a6]" /> только активные
        </label>
      </div>

      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[860px] text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              {['Номер', 'Название', 'Класс', 'Тип', 'Место', 'Реальность', 'Статус', 'Обнаружен', 'Потери'].map((h) => (
                <th key={h} className="label px-3 py-2.5 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} onClick={() => nav(`/incidents/${encodeURIComponent(i.id)}`)} className="cursor-pointer border-b border-line/60 hover:bg-panel-2">
                <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-acc">
                  {i.active && <span className="blink mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-crit align-middle" />}
                  {i.id}
                </td>
                <td className="px-3 py-2.5">{i.title}</td>
                <td className="px-3 py-2.5">
                  <ClassBadge c={i.threatClass} />
                </td>
                <td className="px-3 py-2.5 text-xs text-dim">{i.types.join(', ')}</td>
                <td className="px-3 py-2.5 text-xs">{i.location}</td>
                <td className="px-3 py-2.5 font-mono text-xs text-dim">{i.reality}</td>
                <td className="px-3 py-2.5">
                  <StatusBadge s={i.status} />
                </td>
                <td className="px-3 py-2.5 font-mono text-xs whitespace-nowrap text-dim">{fmtDate(i.detectedAt)}</td>
                <td className="px-3 py-2.5 text-right font-mono text-xs tabular-nums">{i.casualties.dead + i.casualties.missing}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <div className="p-6 text-center text-sm text-dim">Ничего не найдено.</div>}
      </div>
    </div>
  )
}
