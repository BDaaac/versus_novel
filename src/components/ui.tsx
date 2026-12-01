import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../lib/session'
import type { IncidentStatus } from '../types'

export const CLASS_COLOR: Record<number, string> = {
  1: '#5aa9ff',
  2: '#4fe0a6',
  3: '#f2b84b',
  4: '#ff8a3d',
  5: '#ff5a52',
}
export const CLASS_NAME: Record<number, string> = {
  1: 'Локальный',
  2: 'Городской',
  3: 'Региональный',
  4: 'Государственный',
  5: 'Глобальный',
}
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V']

export function ClassBadge({ c, full }: { c: number; full?: boolean }) {
  const color = CLASS_COLOR[c] ?? '#7d8f8c'
  return (
    <span
      className="inline-flex items-center gap-1.5 border px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap"
      style={{ color, borderColor: color + '66', background: color + '14' }}
    >
      КЛ-{ROMAN[c] ?? c}
      {full && <span className="opacity-80">· {CLASS_NAME[c]}</span>}
    </span>
  )
}

const STATUS_TONE: Record<string, string> = {
  Сигнал: 'text-info border-info/40',
  Расследование: 'text-warn border-warn/40',
  Операция: 'text-crit border-crit/50',
  'Под наблюдением': 'text-warn border-warn/40',
  'Урегулирование невозможно': 'text-void border-void/50',
  Нейтрализован: 'text-dim border-line-2',
  Соглашение: 'text-acc border-acc/40',
  Изолирован: 'text-dim border-line-2',
  Угас: 'text-faint border-line',
}
export function StatusBadge({ s }: { s: IncidentStatus | string }) {
  return (
    <span className={`inline-block border px-1.5 py-0.5 font-mono text-[11px] whitespace-nowrap ${STATUS_TONE[s] ?? 'text-dim border-line-2'}`}>
      {s}
    </span>
  )
}

export function Panel({ title, right, children, className = '' }: { title?: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`panel corner ${className}`}>
      {title && (
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
          <h2 className="label text-acc!">{title}</h2>
          {right}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  )
}

export function Stat({ label, value, tone = 'text-ink', hint }: { label: string; value: ReactNode; tone?: string; hint?: string }) {
  return (
    <div className="panel corner p-4">
      <div className="label">{label}</div>
      <div className={`mt-2 font-mono text-3xl font-bold tabular-nums ${tone}`}>{value}</div>
      {hint && <div className="mt-1 text-xs text-dim">{hint}</div>}
    </div>
  )
}

export function PageTitle({ code, title, sub }: { code: string; title: string; sub?: string }) {
  return (
    <div className="mb-6">
      <div className="label">{code}</div>
      <h1 className="mt-1 font-mono text-2xl font-bold tracking-tight text-ink md:text-3xl">{title}</h1>
      {sub && <p className="mt-1 max-w-3xl text-sm text-dim">{sub}</p>}
    </div>
  )
}

/** Скрывает содержимое, если допуска не хватает */
export function Cleared({ level, children, inline }: { level: number; children: ReactNode; inline?: boolean }) {
  const { clearance } = useSession()
  if (clearance >= level) return <>{children}</>
  if (inline) return <span className="redacted">██████████</span>
  return (
    <div className="border border-dashed border-crit/40 bg-crit/5 p-4 font-mono text-xs text-crit">
      ДОСТУП ОГРАНИЧЕН · требуется допуск {level} · ваш допуск {clearance}
    </div>
  )
}

/** Подсвечивает [ДАННЫЕ УДАЛЕНЫ] и аналогичные вставки */
export function DocText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]*(?:УДАЛЕН|ИЗЪЯТ|ЗАСЕКРЕЧ|REDACT)[^\]]*\])/gi)
  return (
    <div className="doc-body text-[14px] text-ink/90">
      {parts.map((p, i) =>
        /^\[.*\]$/.test(p) ? (
          <span key={i} className="mx-0.5 bg-ink/90 px-1 font-mono text-[11px] text-bg">
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  )
}

/** Внемировой слой: справка редактора */
export function EditorNote({ text }: { text?: string }) {
  const { editor } = useSession()
  if (!editor || !text) return null
  return (
    <aside className="mt-4 border-l-2 border-void bg-void/5 p-4 text-sm text-ink/85">
      <div className="label mb-1 text-void!">Справка редактора · вне мира</div>
      <p className="leading-relaxed">{text}</p>
    </aside>
  )
}

export function Ref({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-mono text-acc hover:underline">
      {children}
    </Link>
  )
}

export function fmtDate(d?: string | null) {
  if (!d) return '—'
  const [y, m, day] = d.slice(0, 10).split('-')
  return `${day}.${m}.${y}`
}
export function fmtDateTime(d: string) {
  return `${fmtDate(d)} ${d.slice(11, 16)}`
}
