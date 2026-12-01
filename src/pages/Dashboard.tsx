import { Link, useNavigate } from 'react-router-dom'
import GlobeView, { toMarkers } from '../components/GlobeView'
import { ClassBadge, Panel, PageTitle, Stat, StatusBadge, fmtDate, fmtDateTime } from '../components/ui'
import { incidents, mail, realities, signals } from '../data'
import { useSession } from '../lib/session'

export default function Dashboard() {
  const nav = useNavigate()
  const { operator, clearance } = useSession()
  const active = incidents.filter((i) => i.active)
  const year = incidents.filter((i) => i.detectedAt.startsWith('2026'))
  const pending = signals.filter((s) => s.verdict === 'не разобран')
  const impossible = incidents.filter((i) => i.status === 'Урегулирование невозможно')
  const losses = incidents.reduce((a, i) => a + i.casualties.dead + i.casualties.missing, 0)
  const staff = incidents.reduce((a, i) => a + i.casualties.staff, 0)
  const index = Math.min(100, Math.round(active.reduce((a, i) => a + i.threatClass ** 2, 0) * 0.9))

  const recentDocs = incidents
    .flatMap((i) => i.documents.map((d) => ({ ...d, incident: i })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6)

  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle code="КЦ · сводка дежурной смены" title="Командный центр" sub={`Добро пожаловать, ${operator}. Сводка на текущий момент.`} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Активные инциденты" value={active.length} tone="text-crit" hint={`из ${incidents.length} в реестре`} />
        <Stat label="Сигналы к разбору" value={pending.length} tone="text-info" hint="поток сигналов" />
        <Stat label="Инцидентов за 2026" value={year.length} tone="text-warn" hint={`реальностей известно: ${realities.length}`} />
        <Stat label="Потери (всего)" value={losses} hint={`в т.ч. сотрудники Управления: ${staff}`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="Глобальный монитор" right={<Link to="/monitor" className="font-mono text-[11px] text-acc hover:underline">открыть →</Link>} className="min-w-0 lg:col-span-2">
          <GlobeView
            height={380}
            markers={toMarkers(incidents, signals, { active: true, archive: false, signals: true })}
            onSelect={(m) => nav(m.kind === 'incident' ? `/incidents/${encodeURIComponent(m.id)}` : '/signals')}
          />
        </Panel>
        <div className="flex flex-col gap-4">
          <Panel title="Индекс угрозы">
            <div className="flex items-center gap-5">
              <div className="relative h-24 w-24 shrink-0">
                <svg viewBox="0 0 36 36" className="h-24 w-24 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#1f2a2c" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke={index > 66 ? '#ff5a52' : index > 33 ? '#f2b84b' : '#4fe0a6'} strokeWidth="3" strokeDasharray={`${index} 100`} />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center font-mono text-xl font-bold">{index}</div>
              </div>
              <p className="text-xs leading-relaxed text-dim">Сумма квадратов классов активных дел, нормированная к 100. Не учитывает неразобранные сигналы.</p>
            </div>
          </Panel>
          <Panel title="Урегулирование невозможно">
            {impossible.length === 0 && <div className="text-sm text-dim">Нет дел.</div>}
            <ul className="space-y-2">
              {impossible.map((i) => (
                <li key={i.id}>
                  <Link to={`/incidents/${encodeURIComponent(i.id)}`} className="block hover:text-void">
                    <span className="font-mono text-xs text-void">{i.id}</span>
                    <div className="text-sm">{i.title}</div>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Panel title="Активные инциденты">
          <ul className="divide-y divide-line">
            {active.sort((a, b) => b.threatClass - a.threatClass).map((i) => (
              <li key={i.id}>
                <Link to={`/incidents/${encodeURIComponent(i.id)}`} className="flex flex-wrap items-center gap-x-3 gap-y-1 py-2.5 hover:bg-panel-2">
                  <ClassBadge c={i.threatClass} />
                  <span className="font-mono text-xs text-dim">{i.id}</span>
                  <span className="min-w-0 flex-1 text-sm">{i.title}</span>
                  <StatusBadge s={i.status} />
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Свежие сигналы" right={<Link to="/signals" className="font-mono text-[11px] text-acc hover:underline">все →</Link>}>
          <ul className="divide-y divide-line">
            {pending.slice(0, 6).map((s) => (
              <li key={s.id} className="py-2.5">
                <div className="flex gap-3 font-mono text-[11px] text-dim">
                  <span className="text-info">{s.source}</span>
                  <span>{fmtDateTime(s.at)}</span>
                  <span className="truncate">{s.location}</span>
                </div>
                <div className="mt-0.5 line-clamp-2 text-sm text-ink/85">{s.text}</div>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Последние документы">
          <ul className="divide-y divide-line">
            {recentDocs.map((d) => (
              <li key={d.id}>
                <Link to={`/incidents/${encodeURIComponent(d.incident.id)}?tab=docs`} className="block py-2.5 hover:bg-panel-2">
                  <div className="flex gap-3 font-mono text-[11px] text-dim">
                    <span>{fmtDate(d.date)}</span>
                    <span>{d.type}</span>
                    <span className="text-acc">{d.incident.id}</span>
                  </div>
                  <div className="text-sm">{d.title}</div>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="Служебная почта" right={<Link to="/mail" className="font-mono text-[11px] text-acc hover:underline">все →</Link>}>
          <ul className="divide-y divide-line">
            {mail.filter((m) => m.clearance <= clearance).slice(0, 4).map((m) => (
              <li key={m.id}>
                <Link to={`/mail?id=${m.id}`} className="block py-2.5 hover:bg-panel-2">
                  <div className="flex gap-3 font-mono text-[11px] text-dim">
                    <span>{fmtDate(m.date)}</span>
                    <span className="truncate">{m.from}</span>
                  </div>
                  <div className="text-sm">{m.subject}</div>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}
