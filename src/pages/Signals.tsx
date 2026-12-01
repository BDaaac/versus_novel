import { useState } from 'react'
import { Link } from 'react-router-dom'
import { PageTitle, fmtDateTime } from '../components/ui'
import { signals as initial } from '../data'
import type { Signal } from '../types'

const VERDICT_TONE: Record<Signal['verdict'], string> = {
  'не разобран': 'text-info border-info/50',
  'ложная тревога': 'text-faint border-line-2',
  присоединён: 'text-warn border-warn/40',
  'открыт инцидент': 'text-crit border-crit/50',
}

export default function Signals() {
  const [list, setList] = useState<Signal[]>(() => initial.map((s) => ({ ...s })))
  const [filter, setFilter] = useState<'all' | Signal['verdict']>('не разобран')

  const shown = list.filter((s) => filter === 'all' || s.verdict === filter).sort((a, b) => b.at.localeCompare(a.at))
  const setVerdict = (id: string, v: Signal['verdict']) => setList((l) => l.map((s) => (s.id === id ? { ...s, verdict: v } : s)))

  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle
        code="ПС · входящий поток"
        title="Поток сигналов"
        sub="Срабатывания детекторов серии К и косвенные признаки: сводки полиции, экстренных служб, СМИ и соцсетей. Большинство сигналов — ложные тревоги. Решения в этой сессии не сохраняются в реестре."
      />
      <div className="mb-4 flex flex-wrap gap-1">
        {(['не разобран', 'присоединён', 'открыт инцидент', 'ложная тревога', 'all'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`border px-3 py-1.5 font-mono text-xs ${filter === f ? 'border-acc bg-acc/15 text-acc' : 'border-line text-dim hover:border-line-2'}`}
          >
            {f === 'all' ? 'все' : f} · {f === 'all' ? list.length : list.filter((s) => s.verdict === f).length}
          </button>
        ))}
      </div>
      <div className="space-y-2">
        {shown.map((s) => (
          <article key={s.id} className="panel p-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[11px]">
              <span className="text-ink">{s.id}</span>
              <span className="text-info">{s.source}</span>
              <span className="text-dim">{fmtDateTime(s.at)}</span>
              <span className="text-dim">{s.location}</span>
              {s.strength !== undefined && (
                <span className={s.strength >= 0.5 ? 'text-crit' : 'text-dim'}>сила {s.strength.toFixed(2)}</span>
              )}
              <span className={`ml-auto border px-1.5 py-0.5 ${VERDICT_TONE[s.verdict]}`}>{s.verdict}</span>
            </div>
            <p className="mt-2 text-sm text-ink/90">{s.text}</p>
            {s.incident && (
              <div className="mt-2 text-xs text-dim">
                Связан с делом{' '}
                <Link className="font-mono text-acc hover:underline" to={`/incidents/${encodeURIComponent(s.incident)}`}>
                  {s.incident}
                </Link>
              </div>
            )}
            {s.verdict === 'не разобран' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={() => setVerdict(s.id, 'ложная тревога')} className="border border-line-2 px-2.5 py-1 font-mono text-[11px] text-dim hover:text-ink">
                  Ложная тревога
                </button>
                <button onClick={() => setVerdict(s.id, 'присоединён')} className="border border-warn/50 px-2.5 py-1 font-mono text-[11px] text-warn hover:bg-warn/10">
                  Присоединить к делу
                </button>
                <button onClick={() => setVerdict(s.id, 'открыт инцидент')} className="border border-crit/50 px-2.5 py-1 font-mono text-[11px] text-crit hover:bg-crit/10">
                  Открыть инцидент
                </button>
              </div>
            )}
          </article>
        ))}
        {shown.length === 0 && <div className="panel p-6 text-center text-sm text-dim">Сигналов нет.</div>}
      </div>
    </div>
  )
}
