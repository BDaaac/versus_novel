import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { incidents, objects, realities, signals, subjects } from '../data'
import { CLEARANCE_NAMES, useSession } from '../lib/session'
import Backdrop from './Backdrop'
import { Emblem } from './ui'

type Item = { to: string; label: string }
const GROUPS: { key: string; label: string; items: Item[]; count?: () => number }[] = [
  { key: 'brief', label: 'Сводка', items: [{ to: '/', label: 'Сводка' }] },
  { key: 'map', label: 'Карта', items: [{ to: '/monitor', label: 'Карта' }] },
  { key: 'sig', label: 'Сигналы', items: [{ to: '/signals', label: 'Сигналы' }], count: () => signals.filter((s) => s.verdict === 'не разобран').length },
  {
    key: 'cases',
    label: 'Дела',
    items: [
      { to: '/incidents', label: 'Реестр дел' },
      { to: '/tasks', label: 'Задачи' },
      { to: '/operations', label: 'Операции' },
      { to: '/masking', label: 'Маскировка' },
    ],
    count: () => incidents.filter((i) => i.active).length,
  },
  { key: 'graph', label: 'Связи', items: [{ to: '/graph', label: 'Связи' }] },
  {
    key: 'files',
    label: 'Картотека',
    items: [
      { to: '/subjects', label: 'Субъекты' },
      { to: '/objects', label: 'Объекты' },
      { to: '/realities', label: 'Реальности' },
      { to: '/staff', label: 'Сотрудники' },
      { to: '/tech', label: 'Технологии' },
    ],
  },
  {
    key: 'office',
    label: 'Канцелярия',
    items: [
      { to: '/mail', label: 'Почта' },
      { to: '/regulations', label: 'Регламенты' },
    ],
  },
]

function groupOf(path: string) {
  if (path === '/') return GROUPS[0]
  return GROUPS.find((g) => g.items.some((i) => i.to !== '/' && path.startsWith(i.to))) ?? GROUPS[0]
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000)
    return () => clearInterval(t)
  }, [])
  return now
}

function Palette({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const nav = useNavigate()
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus(), [])
  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const r: { to: string; code: string; title: string; kind: string }[] = []
    const ok = (t: string) => !s || t.toLowerCase().includes(s)
    for (const i of incidents) if (ok(i.id + i.title + i.location)) r.push({ to: `/incidents/${encodeURIComponent(i.id)}`, code: i.id, title: i.title, kind: 'дело' })
    for (const x of subjects) if (ok(x.id + x.name + (x.alias ?? ''))) r.push({ to: `/subjects/${encodeURIComponent(x.id)}`, code: x.id, title: x.name, kind: 'субъект' })
    for (const x of objects) if (ok(x.id + x.name)) r.push({ to: `/objects/${encodeURIComponent(x.id)}`, code: x.id, title: x.name, kind: 'объект' })
    for (const x of realities) if (ok(x.code + x.name)) r.push({ to: `/realities/${encodeURIComponent(x.code)}`, code: x.code, title: x.name, kind: 'реальность' })
    return r.slice(0, 12)
  }, [q])
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-[12vh] backdrop-blur-sm" onClick={onClose}>
      <div className="w-full max-w-xl overflow-hidden rounded-lg border border-line-2 bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <input
          ref={ref}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onClose()
            if (e.key === 'Enter' && results[0]) {
              nav(results[0].to)
              onClose()
            }
          }}
          placeholder="Номер дела, имя субъекта, объект, реальность…"
          className="w-full border-b border-line bg-transparent px-5 py-4 text-[15px] placeholder:text-faint focus:outline-none"
        />
        <ul className="max-h-[50vh] overflow-y-auto py-1">
          {results.map((r) => (
            <li key={r.to}>
              <button
                onClick={() => {
                  nav(r.to)
                  onClose()
                }}
                className="flex w-full items-baseline gap-3 px-5 py-2.5 text-left hover:bg-surface-2"
              >
                <span className="w-32 shrink-0 font-mono text-xs text-teal">{r.code}</span>
                <span className="min-w-0 flex-1 truncate">{r.title}</span>
                <span className="text-xs text-faint">{r.kind}</span>
              </button>
            </li>
          ))}
          {results.length === 0 && <li className="px-5 py-6 text-center text-sm text-dim">Ничего не найдено.</li>}
        </ul>
      </div>
    </div>
  )
}

export default function Layout() {
  const { operator, clearance, editor, setEditor, logout } = useSession()
  const loc = useLocation()
  const now = useClock()
  const [palette, setPalette] = useState(false)
  const [menu, setMenu] = useState(false)
  const group = groupOf(loc.pathname)

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPalette(true)
      }
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])
  useEffect(() => {
    setMenu(false)
    window.scrollTo(0, 0)
  }, [loc.pathname])

  return (
    <div className="relative min-h-full">
      <Backdrop />
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1400px] items-center gap-4 px-4 md:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 py-3 text-ink">
            <Emblem className="h-9 w-9 text-teal" />
            <span className="hidden leading-none sm:block">
              <span className="block font-display text-[19px] leading-none">Управление</span>
              <span className="mt-1 block font-mono text-[10px] text-dim">по межмировым инцидентам</span>
            </span>
          </Link>

          <nav className="-mb-px flex min-w-0 flex-1 gap-1 overflow-x-auto md:ml-6">
            {GROUPS.map((g) => {
              const on = g === group
              const n = g.count?.()
              return (
                <NavLink
                  key={g.key}
                  to={g.items[0].to}
                  className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-[18px] text-[14px] transition-colors ${on ? 'border-teal text-ink' : 'border-transparent text-dim hover:text-ink'}`}
                >
                  {g.label}
                  {!!n && <span className={`rounded-full px-1.5 font-mono text-[10px] ${on ? 'bg-teal text-bg' : 'bg-surface-2 text-dim'}`}>{n}</span>}
                </NavLink>
              )
            })}
          </nav>

          <button onClick={() => setPalette(true)} className="hidden shrink-0 items-center gap-3 rounded-md border border-line-2 px-3 py-1.5 text-sm text-dim hover:text-ink lg:flex">
            Поиск <kbd className="font-mono text-[10px] text-faint">Ctrl K</kbd>
          </button>
          <button onClick={() => setPalette(true)} className="shrink-0 rounded-md border border-line-2 px-2.5 py-1.5 text-sm text-dim lg:hidden" aria-label="Поиск">
            ⌕
          </button>

          <div className="relative shrink-0">
            <button onClick={() => setMenu((m) => !m)} className="flex items-center gap-2.5 rounded-md py-1.5 pr-1 pl-2 hover:bg-surface">
              <span className="hidden text-right leading-tight md:block">
                <span className="block text-[13px]">{operator}</span>
                <span className="block font-mono text-[10px] text-dim">{now.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })} · смена 2</span>
              </span>
              <span className="flex gap-[2px]" title={`Допуск ${clearance}`}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className={`h-4 w-1.5 -skew-x-12 ${n <= clearance ? 'bg-teal' : 'bg-line-2'}`} />
                ))}
              </span>
            </button>
            {menu && (
              <div className="absolute top-full right-0 mt-2 w-72 rounded-lg border border-line-2 bg-surface p-4 shadow-2xl">
                <div className="kicker">Сотрудник</div>
                <div className="mt-1 font-display text-sm">{operator}</div>
                <div className="mt-1 text-sm text-dim">
                  Допуск {clearance} · {CLEARANCE_NAMES[clearance]}
                </div>
                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-md bg-void/10 p-3">
                  <input type="checkbox" checked={editor} onChange={(e) => setEditor(e.target.checked)} className="mt-1 accent-[#b49cff]" />
                  <span>
                    <span className="block text-sm">Справка редактора</span>
                    <span className="block text-xs text-dim">Показывать пометки о каноне оригинальных произведений (вне мира)</span>
                  </span>
                </label>
                <button onClick={logout} className="mt-4 w-full rounded-md border border-line-2 py-2 text-sm text-dim hover:border-crit hover:text-crit">
                  Завершить смену
                </button>
              </div>
            )}
          </div>
        </div>

        {group.items.length > 1 && (
          <div className="border-t border-line bg-bg-2/70">
            <div className="mx-auto flex max-w-[1400px] gap-1 overflow-x-auto px-4 py-1.5 md:px-8">
              {group.items.map((i) => (
                <NavLink
                  key={i.to}
                  to={i.to}
                  className={({ isActive }) =>
                    `shrink-0 rounded-md px-3 py-1.5 text-[13px] ${isActive || loc.pathname.startsWith(i.to + '/') ? 'bg-surface-2 text-ink' : 'text-dim hover:text-ink'}`
                  }
                >
                  {i.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-8 md:py-10">
        <Outlet />
      </main>

      <footer className="mx-auto max-w-[1400px] border-t border-line px-4 py-6 font-mono text-[11px] text-faint md:px-8">
        УМИ · внутренняя сеть · все действия протоколируются · {now.toLocaleDateString('ru-RU')}
      </footer>

      {palette && <Palette onClose={() => setPalette(false)} />}
    </div>
  )
}
