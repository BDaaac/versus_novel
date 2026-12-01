import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import WorldMap from '../components/WorldMap'
import { CLASS_COLOR, CLASS_NAME, Cleared, DocText, EditorNote, ROMAN, Ref, StatusTag, fmtDate, fmtDateTime } from '../components/ui'
import { byId, signals } from '../data'
import { useSession } from '../lib/session'

const OUTCOMES = ['Нейтрализован', 'Соглашение', 'Изолирован', 'Угас', 'Под наблюдением', 'Урегулирование невозможно']
const TABS = [
  ['summary', 'Сводка'],
  ['docs', 'Документы'],
  ['log', 'Журнал'],
  ['people', 'Фигуранты'],
  ['ops', 'Операции'],
  ['effects', 'Эффекты'],
  ['mask', 'Маскировка'],
  ['after', 'Последствия'],
] as const

const REL_STAMP: Record<string, string> = {
  подтверждено: 'text-[#2f6b4f]',
  предположение: 'text-[#8a6a12]',
  опровергнуто: 'text-stamp',
}

export default function IncidentCard() {
  const { id = '' } = useParams()
  const [sp, setSp] = useSearchParams()
  const { clearance } = useSession()
  const tab = sp.get('tab') ?? 'summary'
  const i = byId.incident(decodeURIComponent(id))
  const [openDoc, setOpenDoc] = useState<string | null>(null)
  if (!i) return <div className="rounded-md border border-dashed border-line-2 p-10 text-center text-dim">Дело {id} не найдено.</div>

  const reality = byId.reality(i.reality)
  const settled = OUTCOMES.includes(i.status)
  const steps = [
    { label: 'Сигнал', date: i.detectedAt, done: true },
    { label: 'Подтверждён', date: i.confirmedAt, done: !!i.confirmedAt || i.status !== 'Сигнал' },
    { label: 'Расследование', date: null, done: i.status !== 'Сигнал' },
    { label: 'Операция', date: null, done: i.status === 'Операция' || settled },
    { label: settled ? i.status : 'Урегулирование', date: i.closedAt, done: settled },
  ]
  const current = settled ? 4 : i.status === 'Операция' ? 3 : i.status === 'Расследование' ? 2 : 0
  const linkedSignals = signals.filter((s) => s.incident === i.id)
  const color = CLASS_COLOR[i.threatClass]

  return (
    <>
      <div className="mb-4 text-sm text-dim">
        <Link to="/incidents" className="hover:text-acc">
          ← Реестр дел
        </Link>
      </div>

      {/* Обложка дела */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="paper relative overflow-hidden rounded-md">
          <div className="h-1.5" style={{ background: color }} />
          <div className="p-6 md:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4 font-mono text-[11px] tracking-wider text-paper-dim uppercase">
              <span>Управление по межмировым инцидентам</span>
              <span>Дело № {i.id}</span>
            </div>
            <h1 className="mt-5 max-w-2xl font-display text-2xl leading-tight font-semibold text-paper-ink md:text-[32px]">{i.title}</h1>
            <dl className="mt-6 grid gap-x-8 gap-y-3 text-[14px] sm:grid-cols-2">
              {(
                [
                  ['Место', i.location],
                  ['Регион', i.region],
                  ['Тип', i.types.join(', ')],
                  ['Реальность', `${i.reality}${reality ? ' · ' + reality.name : ''}`],
                  ['Обнаружен', `${fmtDate(i.detectedAt)} · ${i.detection}`],
                  ['Ответственный гриф', `${i.clearance}`],
                ] as const
              ).map(([k, v]) => (
                <div key={k} className="border-b border-paper-line pb-2">
                  <dt className="font-mono text-[10px] tracking-widest text-paper-dim uppercase">{k}</dt>
                  <dd className="mt-0.5 text-paper-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-5 text-[14px]">
              <span className="font-mono text-[10px] tracking-widest text-paper-dim uppercase">Легенда прикрытия: </span>
              <span className="text-paper-ink italic">«{i.coverStory}»</span>
            </div>
          </div>
          <div className="pointer-events-none absolute top-16 right-6 flex flex-col items-end gap-3 md:right-10">
            <span className="stamp rotate-[8deg] text-lg" style={{ color }}>
              Класс {ROMAN[i.threatClass]}
            </span>
            {i.clearance >= 3 && <span className="stamp rotate-[-6deg] text-xs text-stamp">Секретно</span>}
            {!i.active && <span className="stamp rotate-[4deg] text-xs text-paper-dim">Закрыто {fmtDate(i.closedAt)}</span>}
          </div>
        </div>

        <div className="space-y-4">
          <div className="overflow-hidden rounded-md border border-line bg-surface">
            <WorldMap height={330} labels={false} focus={{ ...i.coords, zoom: 3.2 }} points={[{ kind: i.active ? 'active' : 'archive', id: i.id, lat: i.coords.lat, lng: i.coords.lng, c: i.threatClass, label: i.title }]} />
            <div className="flex justify-between border-t border-line px-4 py-2 font-mono text-[11px] text-dim">
              <span>{i.region}</span>
              <span>
                {i.coords.lat.toFixed(2)}°, {i.coords.lng.toFixed(2)}°
              </span>
            </div>
          </div>
          <div className="grid grid-cols-3 overflow-hidden rounded-md border border-line bg-surface text-center">
            {(
              [
                ['погибли', i.casualties.dead],
                ['пропали', i.casualties.missing],
                ['наши', i.casualties.staff],
              ] as const
            ).map(([l, v]) => (
              <div key={l} className="border-r border-line py-3 last:border-r-0">
                <div className={`font-display text-2xl ${v ? 'text-ink' : 'text-faint'}`}>{v}</div>
                <div className="text-xs text-dim">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Маршрутный лист */}
      <ol className="mt-8 grid grid-cols-2 gap-y-4 sm:grid-cols-5">
        {steps.map((s, n) => (
          <li key={n} className="relative pr-4">
            <div className="flex items-center gap-2">
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 font-mono text-[11px] ${
                  n === current ? 'border-acc bg-acc text-bg' : s.done ? 'border-ink/60 text-ink' : 'border-line-2 text-faint'
                }`}
              >
                {s.done && n !== current ? '✓' : n + 1}
              </span>
              {n < steps.length - 1 && <span className={`h-0.5 flex-1 ${steps[n + 1].done ? 'bg-ink/40' : 'bg-line-2'}`} />}
            </div>
            <div className={`mt-2 text-sm ${n === current ? 'text-acc' : s.done ? 'text-ink' : 'text-faint'}`}>{s.label}</div>
            <div className="font-mono text-[11px] text-faint">{s.date ? fmtDate(s.date) : ''}</div>
          </li>
        ))}
      </ol>

      {/* Вкладки-разделители */}
      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-line-2">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setSp({ tab: k })}
            className={`shrink-0 rounded-t-md border border-b-0 px-4 py-2 text-sm transition-colors ${tab === k ? 'border-line-2 bg-surface text-ink' : 'border-transparent text-dim hover:text-ink'}`}
          >
            {label}
            {k === 'docs' && <span className="ml-1.5 text-faint">{i.documents.length}</span>}
          </button>
        ))}
      </div>

      <div className="rounded-b-md border border-t-0 border-line-2 bg-surface p-5 md:p-8">
        {tab === 'summary' && (
          <div className="max-w-3xl">
            <p className="text-[17px] leading-relaxed">{i.summary}</p>
            <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
              <StatusTag s={i.status} />
              <span className="text-dim">
                класс {ROMAN[i.threatClass]} · {CLASS_NAME[i.threatClass]}
              </span>
            </div>
            {i.related.length > 0 && (
              <div className="mt-8">
                <div className="kicker mb-2">Связанные дела</div>
                <ul className="space-y-1.5">
                  {i.related.map((r) => (
                    <li key={r}>
                      <Ref to={`/incidents/${encodeURIComponent(r)}`}>{r}</Ref> <span className="text-dim">{byId.incident(r)?.title}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {linkedSignals.length > 0 && (
              <div className="mt-8">
                <div className="kicker mb-2">С чего началось</div>
                {linkedSignals.map((s) => (
                  <p key={s.id} className="border-l-2 border-info/60 pl-3 font-mono text-sm text-ink/85">
                    <span className="text-dim">
                      {fmtDateTime(s.at)} · {s.source}:
                    </span>{' '}
                    {s.text}
                  </p>
                ))}
              </div>
            )}
            <EditorNote text={i.editorNote} />
          </div>
        )}

        {tab === 'docs' && (
          <Cleared level={i.clearance}>
            <div className="space-y-4">
              {i.documents.map((d, n) => {
                const open = openDoc === d.id || (openDoc === null && n === 0)
                return (
                  <article key={d.id} className="paper relative overflow-hidden rounded-sm">
                    <button onClick={() => setOpenDoc(open ? '' : d.id)} className="flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 px-5 py-4 text-left md:px-8">
                      <span className="font-mono text-xs text-paper-dim">{d.id}</span>
                      <span className="font-mono text-xs text-paper-dim">{d.type}</span>
                      <span className="font-mono text-xs text-paper-dim">{fmtDate(d.date)}</span>
                      <span className={`ml-auto font-display text-[10px] tracking-widest uppercase ${REL_STAMP[d.reliability]}`}>{d.reliability}</span>
                      <span className="w-full font-display text-[17px] leading-snug font-semibold">{d.title}</span>
                    </button>
                    {open && (
                      <div className="relative border-t border-dashed border-paper-line px-5 py-6 md:px-8">
                        <div className="mb-5 font-mono text-[11px] text-paper-dim">
                          Составил: {d.author} · Дело {i.id}
                        </div>
                        <DocText text={d.body} onPaper />
                        {d.reliability === 'опровергнуто' && (
                          <span className="stamp pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/2 rotate-[-14deg] text-3xl text-stamp">Опровергнуто</span>
                        )}
                      </div>
                    )}
                  </article>
                )
              })}
            </div>
          </Cleared>
        )}

        {tab === 'log' && (
          <ol className="max-w-3xl">
            {i.log.map((l, n) => (
              <li key={n} className="grid grid-cols-[130px_1fr] gap-4 border-b border-line py-3 last:border-b-0">
                <span className="font-mono text-xs text-dim">{l.at.length > 10 ? fmtDateTime(l.at) : fmtDate(l.at)}</span>
                <span className="text-[15px]">{l.text}</span>
              </li>
            ))}
          </ol>
        )}

        {tab === 'people' && (
          <div className="grid gap-8 md:grid-cols-2">
            <div>
              <div className="kicker mb-3">Субъекты</div>
              {i.subjects.length === 0 && <p className="text-dim">Нет.</p>}
              <ul className="space-y-3">
                {i.subjects.map((sid) => {
                  const s = byId.subject(sid)
                  return (
                    <li key={sid}>
                      <Link to={`/subjects/${encodeURIComponent(sid)}`} className="block rounded-md border border-line p-3 hover:border-line-2 hover:bg-surface-2">
                        <span className="font-mono text-xs text-acc">{sid}</span>
                        <div>{s?.name ?? '—'}</div>
                        <div className="text-sm text-dim">{s?.status}</div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
            <div>
              <div className="kicker mb-3">Объекты</div>
              {i.objects.length === 0 && <p className="text-dim">Нет.</p>}
              <ul className="space-y-3">
                {i.objects.map((oid) => {
                  const o = byId.object(oid)
                  return (
                    <li key={oid}>
                      <Link to={`/objects/${encodeURIComponent(oid)}`} className="block rounded-md border border-line p-3 hover:border-line-2 hover:bg-surface-2">
                        <span className="font-mono text-xs text-acc">{oid}</span>
                        <div>{o?.name ?? '—'}</div>
                        <div className="text-sm text-dim">
                          {o?.kind} · {o?.status}
                        </div>
                      </Link>
                    </li>
                  )
                })}
              </ul>
            </div>
          </div>
        )}

        {tab === 'ops' && (
          <Cleared level={Math.max(2, i.clearance - 1)}>
            {i.operations.length === 0 && <p className="text-dim">Операции не проводились.</p>}
            <div className="space-y-4">
              {i.operations.map((o) => (
                <div key={o.code} className="grid gap-2 border-l-2 pl-4 md:grid-cols-[220px_1fr]" style={{ borderColor: o.status === 'провалена' ? '#b42a1f' : o.status === 'идёт' ? '#ff6b2c' : '#3d4145' }}>
                  <div>
                    <div className="font-display text-sm">{o.code}</div>
                    <div className="text-sm text-dim">{o.team}</div>
                    <div className={`mt-1 text-sm ${o.status === 'провалена' ? 'text-stamp' : o.status === 'идёт' ? 'text-acc' : 'text-dim'}`}>{o.status}</div>
                  </div>
                  <p className="text-[15px] leading-relaxed text-ink/90">{o.outcome}</p>
                </div>
              ))}
            </div>
          </Cleared>
        )}

        {tab === 'effects' && (
          <Cleared level={i.clearance}>
            <p className="mb-5 max-w-3xl text-sm text-dim">Что удалось измерить. Причина эффектов, как правило, неизвестна: наука фиксирует результат, а не механизм.</p>
            <div className="divide-y divide-line">
              {i.effects.map((e, n) => (
                <div key={n} className="grid gap-2 py-3 md:grid-cols-[1fr_120px]">
                  <div>
                    <div className="text-[15px]">{e.observation}</div>
                    {e.note && <div className="mt-1 text-sm text-dim">{e.note}</div>}
                  </div>
                  <div className="font-mono text-sm text-c3 md:text-right">{e.reproducibility}</div>
                </div>
              ))}
            </div>
          </Cleared>
        )}

        {tab === 'mask' && (
          <div className="grid max-w-4xl gap-8 md:grid-cols-2">
            <div>
              <div className="kicker mb-2">Официальная версия</div>
              <p className="text-[15px]">«{i.coverStory}»</p>
              <div className="kicker mt-6 mb-2">Свидетели</div>
              <p className="text-[15px] text-ink/90">{i.masking.witnesses || '—'}</p>
            </div>
            <div>
              <div className="kicker mb-2">Утечки</div>
              {i.masking.leaks.length ? (
                <ul className="space-y-2">
                  {i.masking.leaks.map((l, n) => (
                    <li key={n} className="rounded-md border border-c2/30 bg-c2/5 p-3 text-sm">
                      {l}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-dim">Не зафиксировано.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'after' && (
          <ul className="max-w-3xl space-y-3">
            {i.consequences.map((c, n) => (
              <li key={n} className="flex gap-3 text-[15px]">
                <span className="font-mono text-acc">{String(n + 1).padStart(2, '0')}</span>
                {c}
              </li>
            ))}
          </ul>
        )}
      </div>
      {clearance < i.clearance && <p className="mt-3 text-xs text-faint">Часть материалов дела скрыта: ваш допуск ниже грифа дела.</p>}
    </>
  )
}
