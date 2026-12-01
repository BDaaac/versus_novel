import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Chip, Frame, PageHead, Section, fmtDateTime } from '../components/ui'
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
  'не разобран': '#7fb2e5',
  'ложная тревога': '#56656f',
  присоединён: '#e8c766',
  'открыт инцидент': '#f0a35e',
}

/** Правила обработки сигналов (определения сигналов в терминах Dispatch) */
const RULES = [
  { name: 'Искажение К-5 ≥ 0,5', source: 'Детектор К-5', action: 'Сразу открыть дело, класс не ниже III', dedup: '6 ч в радиусе 50 км' },
  { name: 'Искажение К-3/К-5 < 0,1', source: 'Детекторы К', action: 'Отложить на 24 ч, если нет повторов — шум', dedup: '24 ч' },
  { name: 'Серия пропаж', source: 'Полиция', action: 'Разбор аналитиком в течение 24 ч', dedup: '30 дн. в одном районе' },
  { name: 'Видео с «аномалией»', source: 'Соцсети', action: 'Проверка на генерацию нейросетью, затем разбор', dedup: '72 ч, совпадение по месту' },
  { name: 'Донесение с чёрного рынка', source: 'Агентура', action: 'Передать в отдел изъятия', dedup: 'нет' },
]

export default function Signals() {
  const [list, setList] = useState<Signal[]>(() => initial.map((s) => ({ ...s })))
  const [filter, setFilter] = useState<'all' | Signal['verdict']>('не разобран')
  const shown = list.filter((s) => filter === 'all' || s.verdict === filter).sort((a, b) => b.at.localeCompare(a.at))
  const setVerdict = (id: string, v: Signal['verdict']) => setList((l) => l.map((s) => (s.id === id ? { ...s, verdict: v } : s)))

  return (
    <>
      <PageHead
        path="Входящий поток · сеть К и открытые источники"
        title="Сигналы"
        sub="Срабатывания детекторов, сводки полиции и экстренных служб, новости, посты, донесения агентуры. Каждый сигнал проходит через правила: часть отсеивается сама, часть сразу превращается в дело, остальное разбирает дежурный."
      />

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          <div className="mb-5 flex flex-wrap gap-2">
            {(['не разобран', 'открыт инцидент', 'присоединён', 'ложная тревога', 'all'] as const).map((f) => (
              <Chip key={f} active={filter === f} onClick={() => setFilter(f)}>
                {f === 'all' ? 'все' : f} <span className="opacity-60">{f === 'all' ? list.length : list.filter((s) => s.verdict === f).length}</span>
              </Chip>
            ))}
          </div>
          <div className="space-y-2.5">
            {shown.map((s) => (
              <Frame key={s.id} tone={s.verdict === 'не разобран' ? 'teal' : undefined} className="grid gap-x-5 gap-y-2 px-5 py-4 md:grid-cols-[140px_minmax(0,1fr)_auto]">
                <div>
                  <div className="font-mono text-xs text-dim">{fmtDateTime(s.at)}</div>
                  <div className="mt-1 flex items-center gap-2">
                    <span className="border border-line-2 px-1.5 py-0.5 font-mono text-[11px]">{SRC[s.source] ?? s.source}</span>
                    {s.strength !== undefined && (
                      <span className="h-1 w-12 bg-line-2" title={`сила ${s.strength}`}>
                        <span className="block h-1" style={{ width: `${Math.max(6, s.strength * 100)}%`, background: s.strength >= 0.5 ? '#f0a35e' : '#7fb2e5' }} />
                      </span>
                    )}
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-faint">{s.id}</div>
                </div>
                <div className="min-w-0">
                  <div className="font-display text-[17px]">{s.location}</div>
                  <p className="mt-0.5 font-mono text-[13px] leading-relaxed text-ink/85">{s.text}</p>
                  {s.incident && (
                    <div className="mt-1.5 text-sm text-dim">
                      → дело{' '}
                      <Link className="font-mono text-teal hover:underline" to={`/incidents/${encodeURIComponent(s.incident)}`}>
                        {s.incident}
                      </Link>
                    </div>
                  )}
                </div>
                <div className="md:text-right">
                  <div className="text-sm" style={{ color: VERDICT[s.verdict] }}>
                    {s.verdict}
                  </div>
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
              </Frame>
            ))}
            {shown.length === 0 && <div className="py-10 text-center text-dim">Пусто.</div>}
          </div>
          <p className="mt-3 text-xs text-faint">Решения по сигналам в этой версии не сохраняются.</p>
        </div>

        <Section title="Правила обработки">
          <div className="space-y-3">
            {RULES.map((r) => (
              <Frame key={r.name} className="px-4 py-3">
                <div className="font-display text-[17px]">{r.name}</div>
                <div className="font-mono text-[11px] text-dim">{r.source}</div>
                <div className="mt-2 text-[13px] text-ink/85">{r.action}</div>
                <div className="mt-1 text-[12px] text-faint">Склейка дублей: {r.dedup}</div>
              </Frame>
            ))}
          </div>
        </Section>
      </div>
    </>
  )
}
