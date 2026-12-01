import { useEffect, useMemo, useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { incidents, objects, signals, subjects } from '../data'
import { CLEARANCE_NAMES, useSession } from '../lib/session'

const NAV: { group: string; items: { to: string; label: string; badge?: () => number }[] }[] = [
  {
    group: 'Обзор',
    items: [
      { to: '/', label: 'Командный центр' },
      { to: '/monitor', label: 'Глобальный монитор' },
      { to: '/signals', label: 'Поток сигналов', badge: () => signals.filter((s) => s.verdict === 'не разобран').length },
    ],
  },
  {
    group: 'Дела',
    items: [
      { to: '/incidents', label: 'Реестр инцидентов', badge: () => incidents.filter((i) => i.active).length },
      { to: '/operations', label: 'Операции' },
      { to: '/masking', label: 'Маскировка' },
    ],
  },
  {
    group: 'Реестры',
    items: [
      { to: '/subjects', label: 'Субъекты' },
      { to: '/objects', label: 'Объекты' },
      { to: '/realities', label: 'Реальности' },
      { to: '/tech', label: 'Технологии Управления' },
    ],
  },
  {
    group: 'Служебное',
    items: [
      { to: '/mail', label: 'Служебная почта' },
      { to: '/regulations', label: 'Регламенты' },
    ],
  },
]

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function Layout() {
  const { operator, clearance, editor, setEditor, logout } = useSession()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const loc = useLocation()
  const nav = useNavigate()
  const now = useClock()

  useEffect(() => setOpen(false), [loc.pathname])

  const active = incidents.filter((i) => i.active)
  const ticker = useMemo(() => {
    const items = active
      .sort((a, b) => b.threatClass - a.threatClass)
      .map((i) => `${i.id} · ${i.title.toUpperCase()} · КЛ-${i.threatClass} · ${i.status.toUpperCase()}`)
    return items.length ? items.join('   ///   ') : 'АКТИВНЫХ ИНЦИДЕНТОВ НЕТ'
  }, [active])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    const r: { to: string; code: string; title: string }[] = []
    for (const i of incidents) if ((i.id + i.title + i.location).toLowerCase().includes(s)) r.push({ to: `/incidents/${encodeURIComponent(i.id)}`, code: i.id, title: i.title })
    for (const x of subjects) if ((x.id + x.name + (x.alias ?? '')).toLowerCase().includes(s)) r.push({ to: `/subjects/${encodeURIComponent(x.id)}`, code: x.id, title: x.name })
    for (const x of objects) if ((x.id + x.name).toLowerCase().includes(s)) r.push({ to: `/objects/${encodeURIComponent(x.id)}`, code: x.id, title: x.name })
    return r.slice(0, 8)
  }, [q])

  return (
    <div className="flex h-full">
      {/* Боковая панель */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-panel transition-transform md:static md:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
      >
        <div className="flex items-center gap-3 border-b border-line px-4 py-4">
          <svg viewBox="0 0 32 32" className="h-8 w-8 shrink-0">
            <path d="M16 3 28 10v12L16 29 4 22V10Z" fill="none" stroke="#4fe0a6" strokeWidth="2" />
            <circle cx="16" cy="16" r="4" fill="#4fe0a6" />
          </svg>
          <div>
            <div className="font-mono text-sm font-bold tracking-widest text-acc">УПРАВЛЕНИЕ</div>
            <div className="font-mono text-[10px] text-dim">УМИ · рабочий терминал</div>
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto py-3">
          {NAV.map((g) => (
            <div key={g.group} className="mb-3">
              <div className="label px-4 py-1.5">{g.group}</div>
              {g.items.map((it) => {
                const b = it.badge?.()
                return (
                  <NavLink
                    key={it.to}
                    to={it.to}
                    end={it.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between border-l-2 px-4 py-2 text-sm transition-colors ${
                        isActive ? 'border-acc bg-acc/10 text-acc' : 'border-transparent text-ink/75 hover:bg-panel-2 hover:text-ink'
                      }`
                    }
                  >
                    <span>{it.label}</span>
                    {!!b && <span className="font-mono text-[10px] text-crit">{b}</span>}
                  </NavLink>
                )
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-line p-4">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-sm text-ink">{operator}</div>
              <div className="font-mono text-[10px] text-dim">
                Допуск {clearance} · {CLEARANCE_NAMES[clearance]}
              </div>
            </div>
            <button onClick={logout} className="border border-line-2 px-2 py-1 font-mono text-[10px] text-dim hover:border-crit hover:text-crit">
              ВЫХОД
            </button>
          </div>
          <label className="mt-3 flex cursor-pointer items-center justify-between gap-2 text-xs text-dim">
            <span>Справка редактора (вне мира)</span>
            <input type="checkbox" checked={editor} onChange={(e) => setEditor(e.target.checked)} className="accent-[#b07cff]" />
          </label>
        </div>
      </aside>
      {open && <div className="fixed inset-0 z-30 bg-black/60 md:hidden" onClick={() => setOpen(false)} />}

      {/* Основная область */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-line bg-panel px-4 py-2.5">
          <button className="border border-line-2 px-2 py-1 font-mono text-xs md:hidden" onClick={() => setOpen(true)}>
            ☰
          </button>
          <div className="relative min-w-0 flex-1 md:max-w-md">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Поиск: дела, субъекты, объекты…"
              className="w-full border border-line bg-bg px-3 py-1.5 font-mono text-xs text-ink placeholder:text-faint focus:border-acc focus:outline-none"
            />
            {results.length > 0 && (
              <div className="absolute top-full right-0 left-0 z-50 mt-1 border border-line-2 bg-panel shadow-xl">
                {results.map((r) => (
                  <button
                    key={r.to}
                    onClick={() => {
                      nav(r.to)
                      setQ('')
                    }}
                    className="flex w-full gap-3 px-3 py-2 text-left text-sm hover:bg-panel-2"
                  >
                    <span className="shrink-0 font-mono text-xs text-acc">{r.code}</span>
                    <span className="truncate">{r.title}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="ml-auto hidden items-center gap-4 font-mono text-xs sm:flex">
            <span className="flex items-center gap-1.5 text-acc">
              <span className="blink inline-block h-2 w-2 rounded-full bg-acc" /> СЕТЬ К-5 В НОРМЕ
            </span>
            <span className="tabular-nums text-dim">
              {now.toLocaleDateString('ru-RU')} {now.toLocaleTimeString('ru-RU')}
            </span>
          </div>
        </header>
        <div className="flex items-stretch overflow-hidden border-b border-crit/40 bg-crit/10">
          <div className="shrink-0 bg-crit px-3 py-1.5 font-mono text-[11px] font-bold text-bg">АКТИВНО</div>
          <div className="relative flex-1 overflow-hidden">
            <div className="ticker absolute flex whitespace-nowrap py-1.5 font-mono text-[11px] text-crit">
              <span className="px-6">{ticker}</span>
              <span className="px-6">{ticker}</span>
            </div>
          </div>
        </div>
        <main className="flex-1 overflow-y-auto px-4 py-6 md:px-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
