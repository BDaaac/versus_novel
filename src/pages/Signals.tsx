import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip, PageHead, fmtDateTime } from '../components/ui'
import { signals as initial } from '../data'
import type { Signal } from '../types'

const SRC: Record<string, string> = {
  'Детектор К-3': 'К-3',
  'Детектор К-5': 'К-5',
  Полиция: 'ПОЛ',
  СМИ: 'СМИ',
  Соцсети: 'СЕТЬ',
  'Экстренные службы': '112',
  Агентура: 'АГТ',
}
const VERDICT: Record<Signal['verdict'], string> = {
  'не разобран': 'text-info',
  'ложная тревога': 'text-faint line-through',
  присоединён: 'text-c2',
  'открыт инцидент': 'text-acc',
}

export default function Signals() {
  const [list, setList] = useState<Signal[]>(() => initial.map((s) => ({ ...s })))
  const [filter, setFilter] = useState<'all' | Signal['verdict']>('не разобран')
  const shown = list.filter((s) => filter === 'all' || s.verdict === filter).sort((a, b) => b.at.localeCompare(a.at))
  const setVerdict = (id: string, v: Signal['verdict']) => setList((l) => l.map((s) => (s.id === id ? { ...s, verdict: v } : s)))

  return (
    <>
      <PageHead
        path="входящий поток · сеть К и открытые источники"
        title="Сигналы"
        sub="Сюда стекается всё подряд: срабатывания детекторов, сводки полиции и экстренных служб, новости, посты, донесения агентуры. Большинство сигналов — шум. Настоящий прорыв редко выглядит как прорыв."
      />
      <div className="mb-6 flex flex-wrap gap-2">
        {(['не разобран', 'открыт инцидент', 'присоединён', 'ложная тревога', 'all'] as const).map((f) => (
          <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
            {f === 'all' ? 'все' : f} <span className="opacity-60">{f === 'all' ? list.length : list.filter((s) => s.verdict === f).length}</span>
          </Chip>
        ))}
      </div>

      <div className="overflow-hidden rounded-md border border-line">
        {shown.map((s, n) => (
          <article key={s.id} className={`grid gap-x-5 gap-y-2 px-4 py-4 md:grid-cols-[150px_64px_minmax(0,1fr)_auto] ${n % 2 ? 'bg-bg-2' : 'bg-surface'}`}>
            <div className="font-mono text-xs text-dim">
              {fmtDateTime(s.at)}
              <div className="text-faint">{s.id}</div>
            </div>
            <div>
              <span className="inline-block rounded-sm border border-line-2 px-1.5 py-0.5 font-mono text-[11px] text-ink">{SRC[s.source] ?? s.source}</span>
              {s.strength !== undefined && (
                <div className="mt-2 h-1 w-14 rounded-full bg-line-2" title={`сила ${s.strength}`}>
                  <div className="h-1 rounded-full" style={{ width: `${Math.max(6, s.strength * 100)}%`, background: s.strength >= 0.5 ? '#ff6b2c' : '#7aa6c2' }} />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <div className="text-sm text-dim">{s.location}</div>
              <p className="mt-0.5 font-mono text-[14px] leading-relaxed">{s.text}</p>
              {s.incident && (
                <div className="mt-1.5 text-sm text-dim">
                  → дело{' '}
                  <Link className="font-mono text-acc hover:underline" to={`/incidents/${encodeURIComponent(s.incident)}`}>
                    {s.incident}
                  </Link>
                </div>
              )}
            </div>
            <div className="md:text-right">
              <div className={`text-sm ${VERDICT[s.verdict]}`}>{s.verdict}</div>
              {s.verdict === 'не разобран' && (
                <div className="mt-2 flex flex-wrap gap-1.5 md:justify-end">
                  <button onClick={() => setVerdict(s.id, 'ложная тревога')} className="rounded-md border border-line-2 px-2.5 py-1 text-xs text-dim hover:text-ink">
                    Шум
                  </button>
                  <button onClick={() => setVerdict(s.id, 'присоединён')} className="rounded-md border border-line-2 px-2.5 py-1 text-xs text-dim hover:text-ink">
                    К делу
                  </button>
                  <button onClick={() => setVerdict(s.id, 'открыт инцидент')} className="rounded-md bg-acc px-2.5 py-1 text-xs text-bg hover:brightness-110">
                    Открыть дело
                  </button>
                </div>
              )}
            </div>
          </article>
        ))}
        {shown.length === 0 && <div className="p-10 text-center text-sm text-dim">Пусто. Хорошая смена.</div>}
      </div>
      <p className="mt-3 text-xs text-faint">Решения по сигналам в этой версии терминала не сохраняются в реестре.</p>
    </>
  )
}
