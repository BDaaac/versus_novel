import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../lib/session'

export const CLASS_COLOR: Record<number, string> = {
  1: '#7aa6c2',
  2: '#c8b560',
  3: '#e8913a',
  4: '#e0542b',
  5: '#d0234a',
}
export const CLASS_NAME: Record<number, string> = {
  1: 'локальный',
  2: 'городской',
  3: 'региональный',
  4: 'государственный',
  5: 'глобальный',
}
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V']

/** Класс угрозы: квадратная метка с римской цифрой */
export function ClassMark({ c, label }: { c: number; label?: boolean }) {
  const color = CLASS_COLOR[c] ?? '#a29d92'
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <span
        className="inline-flex h-6 min-w-6 items-center justify-center rounded-[3px] px-1 font-display text-[10px] text-bg"
        style={{ background: color, fontWeight: 800 }}
        title={`Класс ${ROMAN[c]} · ${CLASS_NAME[c]}`}
      >
        {ROMAN[c] ?? c}
      </span>
      {label && <span className="text-sm text-dim">{CLASS_NAME[c]}</span>}
    </span>
  )
}

/** Шкала из пяти делений */
export function ClassScale({ c }: { c: number }) {
  return (
    <span className="inline-flex gap-[3px]" title={`Класс ${ROMAN[c]}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="h-3 w-1.5 rounded-[1px]" style={{ background: n <= c ? CLASS_COLOR[c] : '#3d4145' }} />
      ))}
    </span>
  )
}

const STATUS: Record<string, { glyph: string; color: string }> = {
  Сигнал: { glyph: '◌', color: '#7aa6c2' },
  Расследование: { glyph: '◐', color: '#e8913a' },
  Операция: { glyph: '●', color: '#ff6b2c' },
  'Под наблюдением': { glyph: '◉', color: '#c8b560' },
  'Урегулирование невозможно': { glyph: '⊘', color: '#b79be0' },
  Нейтрализован: { glyph: '■', color: '#a29d92' },
  Соглашение: { glyph: '◆', color: '#86b59c' },
  Изолирован: { glyph: '▣', color: '#a29d92' },
  Угас: { glyph: '○', color: '#66625a' },
}
export function StatusTag({ s }: { s: string }) {
  const st = STATUS[s] ?? { glyph: '·', color: '#a29d92' }
  return (
    <span className="inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap" style={{ color: st.color }}>
      <span aria-hidden>{st.glyph}</span>
      {s}
    </span>
  )
}

/** Заголовок раздела с номером и линией */
export function Section({ n, title, right, children, className = '' }: { n?: string; title: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <header className="mb-3 flex items-baseline gap-3">
        {n && <span className="font-mono text-xs text-acc">{n}</span>}
        <h2 className="font-display text-[13px] font-semibold tracking-wide whitespace-nowrap text-ink uppercase">{title}</h2>
        <span className="h-px flex-1 translate-y-[-3px] bg-line-2" />
        {right}
      </header>
      {children}
    </section>
  )
}

export function Box({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-md border border-line bg-surface ${className}`}>{children}</div>
}

export function PageHead({ path, title, sub, right }: { path: ReactNode; title: ReactNode; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <div className="kicker">{path}</div>
        <h1 className="mt-2 font-display text-2xl leading-tight font-semibold md:text-[34px]">{title}</h1>
        {sub && <p className="mt-2 max-w-3xl text-[15px] text-dim">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

/** Скрывает содержимое, если допуска не хватает */
export function Cleared({ level, children, inline }: { level: number; children: ReactNode; inline?: boolean }) {
  const { clearance } = useSession()
  if (clearance >= level) return <>{children}</>
  if (inline) return <span className="redacted">██████████</span>
  return (
    <div className="flex items-center gap-4 rounded-md border border-dashed border-stamp/60 p-5">
      <span className="stamp -rotate-3 text-sm text-stamp">Гриф {level}</span>
      <p className="text-sm text-dim">
        Материал закрыт. Ваш допуск — {clearance}, требуется {level}. Запрос на расширение допуска подаётся через руководителя отдела.
      </p>
    </div>
  )
}

/** Текст документа с вымарываниями */
export function DocText({ text, onPaper }: { text: string; onPaper?: boolean }) {
  const parts = text.split(/(\[[^\]]*(?:УДАЛЕН|ИЗЪЯТ|ЗАСЕКРЕЧ|REDACT)[^\]]*\])/gi)
  return (
    <div className={`doc-body font-mono text-[14px] leading-[1.75] ${onPaper ? 'text-paper-ink' : 'text-ink/90'}`}>
      {parts.map((p, i) =>
        /^\[.*\]$/.test(p) ? (
          <span key={i} className={`mx-0.5 px-1 text-[11px] ${onPaper ? 'bg-paper-ink text-paper' : 'bg-ink text-bg'}`}>
            {p.replace(/[[\]]/g, '')}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  )
}

/** Справка редактора — стикер «вне мира» */
export function EditorNote({ text, className = '' }: { text?: string; className?: string }) {
  const { editor } = useSession()
  if (!editor || !text) return null
  return (
    <aside className={`note-card relative mt-6 rotate-[-0.6deg] rounded-sm p-4 pt-5 ${className}`}>
      <span className="absolute -top-2 left-6 h-4 w-16 rotate-2 bg-white/40" aria-hidden />
      <div className="font-sans text-[10px] font-semibold tracking-widest text-black/50 uppercase">Справка редактора · вне мира</div>
      <p className="mt-1 text-[21px] leading-[1.15]">{text}</p>
    </aside>
  )
}

export function Ref({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-mono text-acc underline decoration-acc/30 underline-offset-2 hover:decoration-acc">
      {children}
    </Link>
  )
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-[13px] transition-colors ${active ? 'border-acc bg-acc text-bg' : 'border-line-2 text-dim hover:border-dim hover:text-ink'}`}
    >
      {children}
    </button>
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
export function daysAgo(d: string, now: Date) {
  const diff = Math.round((now.getTime() - new Date(d.slice(0, 10)).getTime()) / 86400000)
  if (diff <= 0) return 'сегодня'
  if (diff === 1) return 'вчера'
  return `${diff} дн. назад`
}

/** Знак Управления: два пересекающихся мира и перекрестье */
export function Emblem({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="15" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <circle cx="25" cy="20" r="10" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M20 12.2a10 10 0 0 1 0 15.6a10 10 0 0 1 0-15.6Z" fill="#ff6b2c" />
      <path d="M20 3v6M20 31v6" stroke="currentColor" strokeWidth="2" />
    </svg>
  )
}
