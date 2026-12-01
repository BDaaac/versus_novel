import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useSession } from '../lib/session'
import DecryptedText from '../vendor/reactbits/DecryptedText'

export const CLASS_COLOR: Record<number, string> = {
  1: '#7fb2e5',
  2: '#8fd1c6',
  3: '#e8c766',
  4: '#f0954f',
  5: '#ff5d6c',
}
export const CLASS_NAME: Record<number, string> = {
  1: 'локальный',
  2: 'городской',
  3: 'региональный',
  4: 'государственный',
  5: 'глобальный',
}
export const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V']

/** Рамка в стиле sci-fi (augmented-ui) */
export function Frame({
  children,
  className = '',
  tone,
  aug = 'tl-clip br-clip border',
  style,
}: {
  children: ReactNode
  className?: string
  tone?: 'acc' | 'teal' | 'void'
  aug?: string
  style?: CSSProperties
}) {
  return (
    <div data-augmented-ui={aug} className={`frame ${tone ? `frame-${tone}` : ''} bg-surface/70 ${className}`} style={style}>
      {children}
    </div>
  )
}

export function ClassMark({ c, label }: { c: number; label?: boolean }) {
  const color = CLASS_COLOR[c] ?? '#8c9ba5'
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap" title={`Класс ${ROMAN[c]} · ${CLASS_NAME[c]}`}>
      <span className="inline-flex gap-[2px]">
        {[1, 2, 3, 4, 5].map((n) => (
          <span key={n} className="h-3 w-[5px] -skew-x-12" style={{ background: n <= c ? color : '#2b3c48' }} />
        ))}
      </span>
      <span className="font-mono text-[11px]" style={{ color }}>
        {ROMAN[c]}
      </span>
      {label && <span className="text-sm text-dim">{CLASS_NAME[c]}</span>}
    </span>
  )
}

/** Фаза дела по модели Dispatch */
export type Phase = 'Активен' | 'Стабилизирован' | 'Закрыт'
export function PhaseTag({ p }: { p: Phase }) {
  const map = { Активен: ['#f0a35e', '●'], Стабилизирован: ['#b49cff', '◆'], Закрыт: ['#8c9ba5', '○'] } as const
  const [c, g] = map[p]
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-wider uppercase" style={{ color: c }}>
      <span aria-hidden>{g}</span>
      {p}
    </span>
  )
}

const STATUS: Record<string, string> = {
  Сигнал: '#7fb2e5',
  Расследование: '#e8c766',
  Операция: '#f0a35e',
  'Под наблюдением': '#b49cff',
  'Урегулирование невозможно': '#b49cff',
  Нейтрализован: '#8c9ba5',
  Соглашение: '#7fcfa0',
  Изолирован: '#8c9ba5',
  Угас: '#56656f',
}
export function StatusTag({ s }: { s: string }) {
  return (
    <span className="text-[13px] whitespace-nowrap" style={{ color: STATUS[s] ?? '#8c9ba5' }}>
      {s}
    </span>
  )
}

export function Section({ title, right, children, className = '' }: { title: ReactNode; right?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={className}>
      <header className="mb-4 flex items-baseline gap-4">
        <h2 className="font-display text-[22px] leading-none whitespace-nowrap">{title}</h2>
        <span className="h-px flex-1 translate-y-[-4px] bg-gradient-to-r from-line-2 to-transparent" />
        {right}
      </header>
      {children}
    </section>
  )
}

/** Заголовок страницы: рубрика, заголовок с курсивным акцентом и эффектом расшифровки */
export function PageHead({ path, title, accent, sub, right }: { path: ReactNode; title: string; accent?: string; sub?: ReactNode; right?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-6">
      <div className="min-w-0">
        <div className="kicker">{path}</div>
        <h1 className="mt-3 font-display text-[34px] leading-[1.05] md:text-[46px]">
          <DecryptedText text={title} animateOn="view" sequential speed={28} revealDirection="start" encryptedClassName="text-teal/60" />
          {accent && (
            <>
              {' '}
              <em className="text-teal">{accent}</em>
            </>
          )}
        </h1>
        {sub && <p className="mt-3 max-w-3xl text-[15px] leading-relaxed text-dim">{sub}</p>}
      </div>
      {right}
    </div>
  )
}

export function Cleared({ level, children, inline }: { level: number; children: ReactNode; inline?: boolean }) {
  const { clearance } = useSession()
  if (clearance >= level) return <>{children}</>
  if (inline) return <span className="redacted">██████████</span>
  return (
    <Frame tone="void" className="p-5">
      <div className="flex items-center gap-4">
        <span className="font-mono text-2xl text-void">⊘</span>
        <p className="text-sm text-dim">
          Материал закрыт грифом <span className="text-void">{level}</span>. Ваш допуск — {clearance}. Расширение допуска оформляется через руководителя отдела.
        </p>
      </div>
    </Frame>
  )
}

export function DocText({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]*(?:УДАЛЕН|ИЗЪЯТ|ЗАСЕКРЕЧ|REDACT)[^\]]*\])/gi)
  return (
    <div className="doc-body font-mono text-[13.5px] leading-[1.8] text-ink/90">
      {parts.map((p, i) =>
        /^\[.*\]$/.test(p) ? (
          <span key={i} className="mx-0.5 bg-ink/85 px-1 text-[11px] text-bg">
            {p.replace(/[[\]]/g, '')}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </div>
  )
}

/** Справка редактора — внемировой слой */
export function EditorNote({ text, className = '' }: { text?: string; className?: string }) {
  const { editor } = useSession()
  if (!editor || !text) return null
  return (
    <aside className={`mt-6 border-l-2 border-void bg-void/[0.07] px-5 py-4 ${className}`}>
      <div className="kicker text-void!">✧ Справка редактора · вне мира</div>
      <p className="mt-2 font-display text-[17px] leading-relaxed text-ink/90 italic">{text}</p>
    </aside>
  )
}

export function Ref({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="font-mono text-teal underline decoration-teal/30 underline-offset-2 hover:decoration-teal">
      {children}
    </Link>
  )
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3.5 py-1.5 text-[13px] transition-colors ${active ? 'border-teal/70 bg-teal/15 text-ink' : 'border-line-2 text-dim hover:border-dim hover:text-ink'}`}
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
  return d.length > 10 ? `${fmtDate(d)} ${d.slice(11, 16)}` : fmtDate(d)
}
export function daysAgo(d: string, now: Date) {
  const diff = Math.round((now.getTime() - new Date(d.slice(0, 10)).getTime()) / 86400000)
  if (diff <= 0) return 'сегодня'
  if (diff === 1) return 'вчера'
  return `${diff} дн. назад`
}

/** Знак Управления: два пересекающихся мира */
export function Emblem({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="18.5" fill="none" stroke="currentColor" strokeOpacity=".35" />
      <circle cx="15.5" cy="20" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="24.5" cy="20" r="9" fill="none" stroke="currentColor" strokeWidth="1.6" />
      <path d="M20 12.6a9 9 0 0 1 0 14.8a9 9 0 0 1 0-14.8Z" fill="#f0a35e" />
    </svg>
  )
}

/** Значок метки из легенды карты */
export function MarkerGlyph({ kind }: { kind: 'open' | 'watch' | 'archive' | 'multi' | 'signal' }) {
  return (
    <span className="relative inline-block h-[22px] w-[22px] align-middle">
      <span className={`mk mk-${kind} pointer-events-none absolute! top-1/2 left-1/2`} />
    </span>
  )
}
