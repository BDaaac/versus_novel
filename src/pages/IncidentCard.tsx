import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import CaseGraph, { type GNode, type NodeKind } from '../components/CaseGraph'
import Planet from '../components/Planet'
import { CLASS_COLOR, CLASS_NAME, Cleared, ClassMark, DocText, EditorNote, Frame, PhaseTag, ROMAN, Ref, StatusTag, fmtDate, fmtDateTime } from '../components/ui'
import { NOW, byId, caseOf, phaseOf, signals } from '../data'
import DecryptedText from '../vendor/reactbits/DecryptedText'

const TABS = [
  ['summary', 'Сводка'],
  ['timeline', 'Хронология'],
  ['tasks', 'Задачи'],
  ['reports', 'Отчёты'],
  ['docs', 'Документы'],
  ['people', 'Фигуранты'],
  ['effects', 'Эффекты'],
  ['mask', 'Маскировка'],
  ['graph', 'Связи'],
] as const

const ROLE_NAME = { commander: 'Командир дела', analyst: 'Аналитик', liaison: 'Связь и маскировка', science: 'Научный куратор' } as const
const REL: Record<string, string> = { подтверждено: '#7fcfa0', предположение: '#e8c766', опровергнуто: '#ff5d6c' }
const TASK: Record<string, string> = { открыта: '#8fd1c6', просрочена: '#ff5d6c', выполнена: '#56656f', отменена: '#56656f' }
const ALL_KINDS = new Set<NodeKind>(['incident', 'reality', 'subject', 'object', 'staff'])

export default function IncidentCard() {
  const { id = '' } = useParams()
  const [sp, setSp] = useSearchParams()
  const nav = useNavigate()
  const tab = sp.get('tab') ?? 'summary'
  const i = byId.incident(decodeURIComponent(id))
  const [openDoc, setOpenDoc] = useState<string | null>(null)
  const c = caseOf(i?.id ?? '')

  const timeline = useMemo(() => {
    if (!i) return []
    const ev: { at: string; kind: string; text: string; who?: string }[] = []
    i.log.forEach((l) => ev.push({ at: l.at, kind: 'журнал', text: l.text }))
    c.tasks.forEach((t) => {
      ev.push({ at: t.created, kind: 'задача', text: `Поставлена задача: ${t.title}`, who: t.owner })
      if (t.resolved) ev.push({ at: t.resolved, kind: 'задача', text: `${t.status === 'отменена' ? 'Отменена' : 'Выполнена'}: ${t.title}`, who: t.owner })
    })
    c.tactical.forEach((t) => ev.push({ at: t.at, kind: 'отчёт', text: `Тактический отчёт: ${t.conditions}`, who: t.author }))
    i.documents.forEach((d) => ev.push({ at: d.date, kind: 'документ', text: `${d.type}: ${d.title}`, who: undefined }))
    if (c.executive) ev.push({ at: c.executive.at, kind: 'отчёт', text: 'Исполнительная сводка для руководства', who: c.executive.author })
    if (c.review) ev.push({ at: c.review.at, kind: 'разбор', text: 'Проведён разбор после закрытия' })
    return ev.sort((a, b) => b.at.localeCompare(a.at))
  }, [i, c])

  if (!i) return <div className="py-16 text-center text-dim">Дело {id} не найдено.</div>

  const reality = byId.reality(i.reality)
  const phase = phaseOf(i)
  const linkedSignals = signals.filter((s) => s.incident === i.id)
  const color = CLASS_COLOR[i.threatClass]
  const openTasks = c.tasks.filter((t) => t.status === 'открыта' || t.status === 'просрочена').length
  const KIND_COLOR: Record<string, string> = { журнал: '#8c9ba5', задача: '#8fd1c6', отчёт: '#f0a35e', документ: '#e3eaed', разбор: '#b49cff' }

  return (
    <>
      <div className="mb-4 text-sm text-dim">
        <Link to="/incidents" className="hover:text-teal">
          ← Реестр дел
        </Link>
      </div>

      {/* Шапка дела */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Frame aug="tl-clip br-clip border" className="relative overflow-hidden p-6 md:p-8" style={{ ['--aug-border-bg' as string]: `color-mix(in srgb, ${color} 55%, transparent)` }}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="kicker">
              Дело № {i.id} · {i.reality} {reality && `«${reality.name}»`}
            </div>
            <PhaseTag p={phase} />
          </div>
          <h1 className="mt-4 font-display text-[32px] leading-tight md:text-[42px]">
            <DecryptedText text={i.title} animateOn="view" sequential speed={22} encryptedClassName="text-teal/60" />
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <ClassMark c={i.threatClass} label />
            <StatusTag s={i.status} />
            <span className="text-dim">
              приоритет <span className="text-ink">{c.priority}</span>
            </span>
            <span className="text-dim">
              задач открыто <span className="text-ink">{openTasks}</span>
            </span>
          </div>
          <dl className="mt-6 grid gap-x-8 gap-y-3 text-[14px] sm:grid-cols-2">
            {(
              [
                ['Место', i.location],
                ['Тип', i.types.join(', ')],
                ['Обнаружено', `${fmtDate(i.detectedAt)} · ${i.detection}`],
                ['Закрыто', i.closedAt ? fmtDate(i.closedAt) : 'дело открыто'],
              ] as const
            ).map(([k, v]) => (
              <div key={k} className="border-b border-line pb-2">
                <dt className="kicker text-[10px]!">{k}</dt>
                <dd className="mt-1">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 text-[14px] text-dim">
            Легенда прикрытия: <span className="font-display text-[16px] text-ink/85 italic">«{i.coverStory}»</span>
          </p>
        </Frame>

        <div className="space-y-4">
          <Frame className="overflow-hidden" aug="tl-clip br-clip border">
            <Planet compact height={250} focus={i.coords} points={[{ key: i.id, kind: phase === 'Закрыт' ? 'archive' : phase === 'Стабилизирован' ? 'watch' : 'open', lat: i.coords.lat, lng: i.coords.lng, color, ids: [i.id], label: i.title }]} />
            <div className="flex justify-between border-t border-line px-4 py-2 font-mono text-[11px] text-dim">
              <span>{i.region}</span>
              <span>
                {i.coords.lat.toFixed(2)}°, {i.coords.lng.toFixed(2)}°
              </span>
            </div>
          </Frame>
          <div className="grid grid-cols-3 gap-2 text-center">
            {(
              [
                ['погибли', i.casualties.dead],
                ['пропали', i.casualties.missing],
                ['наши', i.casualties.staff],
              ] as const
            ).map(([l, v]) => (
              <Frame key={l} className="py-3">
                <div className={`font-display text-3xl ${v ? 'text-ink' : 'text-faint'}`}>{v}</div>
                <div className="text-xs text-dim">{l}</div>
              </Frame>
            ))}
          </div>
        </div>
      </div>

      {/* Участники (роли по модели Dispatch) */}
      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(Object.keys(ROLE_NAME) as (keyof typeof ROLE_NAME)[]).map((r) => {
          const s = byId.staff(c.roles[r])
          return (
            <Link key={r} to={s ? `/staff/${encodeURIComponent(s.id)}` : '#'} className="block">
              <Frame className="h-full px-4 py-3 hover:bg-surface-2/80">
                <div className="kicker text-[10px]!">{ROLE_NAME[r]}</div>
                <div className="mt-1 font-display text-[17px]">{s?.callsign ?? '—'}</div>
                <div className={`text-[13px] ${s?.status === 'погиб' ? 'text-crit' : 'text-dim'}`}>
                  {s ? `${s.name}${s.status !== 'в строю' ? ` · ${s.status}` : ''}` : 'не назначен'}
                </div>
              </Frame>
            </Link>
          )
        })}
      </div>

      {/* Вкладки */}
      <div className="mt-10 flex gap-1 overflow-x-auto border-b border-line-2">
        {TABS.map(([k, label]) => (
          <button
            key={k}
            onClick={() => setSp({ tab: k })}
            className={`-mb-px shrink-0 border-b-2 px-4 py-2.5 text-sm ${tab === k ? 'border-teal text-ink' : 'border-transparent text-dim hover:text-ink'}`}
          >
            {label}
            {k === 'docs' && <span className="ml-1.5 text-faint">{i.documents.length}</span>}
            {k === 'tasks' && <span className="ml-1.5 text-faint">{c.tasks.length}</span>}
          </button>
        ))}
      </div>

      <div className="pt-8">
        {tab === 'summary' && (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="max-w-3xl">
              <p className="font-display text-[21px] leading-relaxed">{i.summary}</p>
              {c.executive && (
                <Frame tone="acc" className="mt-8 p-5">
                  <div className="kicker text-acc!">Исполнительная сводка · {fmtDate(c.executive.at)}</div>
                  <p className="mt-2 text-[15px] leading-relaxed">{c.executive.text}</p>
                  <div className="mt-2 text-[13px] text-dim">{byId.staff(c.executive.author)?.callsign}</div>
                </Frame>
              )}
              <EditorNote text={i.editorNote} />
            </div>
            <aside className="space-y-8">
              {linkedSignals.length > 0 && (
                <div>
                  <div className="kicker mb-2">Исходный сигнал</div>
                  {linkedSignals.map((s) => (
                    <p key={s.id} className="border-l-2 border-info/60 pl-3 font-mono text-[13px] leading-relaxed text-ink/85">
                      <span className="text-dim">
                        {fmtDateTime(s.at)} · {s.source}:
                      </span>{' '}
                      {s.text}
                    </p>
                  ))}
                </div>
              )}
              {i.related.length > 0 && (
                <div>
                  <div className="kicker mb-2">Связанные дела</div>
                  {i.related.map((r) => (
                    <div key={r} className="py-1">
                      <Ref to={`/incidents/${encodeURIComponent(r)}`}>{r}</Ref> <span className="text-dim">{byId.incident(r)?.title}</span>
                    </div>
                  ))}
                </div>
              )}
              <div>
                <div className="kicker mb-2">Последствия</div>
                <ul className="space-y-2 text-[14px]">
                  {i.consequences.map((x, n) => (
                    <li key={n} className="flex gap-3">
                      <span className="text-teal">—</span>
                      {x}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          </div>
        )}

        {tab === 'timeline' && (
          <ol className="relative max-w-4xl border-l border-line-2 pl-6">
            {timeline.map((e, n) => (
              <li key={n} className="relative pb-5">
                <span className="absolute top-1.5 -left-[29px] h-2.5 w-2.5 rotate-45" style={{ background: KIND_COLOR[e.kind] }} />
                <div className="font-mono text-[11px] text-dim">
                  {fmtDateTime(e.at)} · <span style={{ color: KIND_COLOR[e.kind] }}>{e.kind}</span>
                  {e.who && ` · ${byId.staff(e.who)?.callsign ?? e.who}`}
                </div>
                <div className="mt-0.5 text-[15px]">{e.text}</div>
              </li>
            ))}
          </ol>
        )}

        {tab === 'tasks' && (
          <div className="max-w-5xl space-y-2">
            {c.tasks.length === 0 && <p className="text-dim">Задач нет.</p>}
            {c.tasks.map((t) => {
              const late = t.status === 'просрочена' || (t.status === 'открыта' && t.due < NOW.toISOString().slice(0, 10))
              const s = byId.staff(t.owner)
              return (
                <Frame key={t.id} tone={late ? 'acc' : undefined} className="grid items-center gap-x-6 gap-y-1 px-5 py-3 md:grid-cols-[minmax(0,1fr)_220px_130px_110px]">
                  <div>
                    <div className="text-[15px]">{t.title}</div>
                    <div className="font-mono text-[11px] text-faint">
                      {t.id} · поставлена {fmtDate(t.created)}
                      {t.resolved && ` · закрыта ${fmtDate(t.resolved)}`}
                    </div>
                  </div>
                  <Link to={`/staff/${encodeURIComponent(t.owner)}`} className="text-[13px] hover:text-teal">
                    {s ? `${s.callsign} · ${s.name}` : t.owner}
                  </Link>
                  <span className={`font-mono text-xs ${late ? 'text-crit' : 'text-dim'}`}>до {fmtDate(t.due)}</span>
                  <span className="text-[13px]" style={{ color: late ? '#ff5d6c' : TASK[t.status] }}>
                    {late ? 'просрочена' : t.status}
                  </span>
                </Frame>
              )
            })}
          </div>
        )}

        {tab === 'reports' && (
          <Cleared level={Math.max(2, i.clearance - 1)}>
            <div className="grid max-w-5xl gap-8">
              {c.tactical.map((t, n) => (
                <Frame key={n} className="p-6">
                  <div className="flex flex-wrap justify-between gap-2">
                    <div className="kicker">Тактический отчёт № {n + 1}</div>
                    <div className="font-mono text-[11px] text-dim">
                      {fmtDateTime(t.at)} · {byId.staff(t.author)?.callsign ?? t.author}
                    </div>
                  </div>
                  <div className="mt-4 grid gap-5 md:grid-cols-3">
                    {(
                      [
                        ['Обстановка', t.conditions, '#7fb2e5'],
                        ['Действия', t.actions, '#8fd1c6'],
                        ['Нужно', t.needs, '#f0a35e'],
                      ] as const
                    ).map(([h, v, col]) => (
                      <div key={h}>
                        <div className="font-display text-[17px] italic" style={{ color: col }}>
                          {h}
                        </div>
                        <p className="mt-1 text-[14px] leading-relaxed text-ink/85">{v.replace(/^(Обстановка|Предпринятые действия|Действия|Нужно):\s*/, '')}</p>
                      </div>
                    ))}
                  </div>
                </Frame>
              ))}
              {c.review && (
                <Frame tone="void" className="p-6">
                  <div className="kicker text-void!">Разбор после закрытия · {fmtDate(c.review.at)}</div>
                  <div className="mt-4 grid gap-6 md:grid-cols-2">
                    <div>
                      <div className="font-display text-[17px] italic">Выводы</div>
                      <ul className="mt-2 space-y-2 text-[14px]">
                        {c.review.lessons.map((l, n) => (
                          <li key={n}>— {l}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="font-display text-[17px] italic">Принятые меры</div>
                      <ul className="mt-2 space-y-2 text-[14px]">
                        {c.review.actions.map((l, n) => (
                          <li key={n}>— {l}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Frame>
              )}
              {c.tactical.length === 0 && !c.review && <p className="text-dim">Отчётов нет.</p>}
            </div>
          </Cleared>
        )}

        {tab === 'docs' && (
          <Cleared level={i.clearance}>
            <div className="max-w-4xl space-y-3">
              {i.documents.map((d, n) => {
                const open = openDoc === d.id || (openDoc === null && n === 0)
                return (
                  <Frame key={d.id} className="overflow-hidden">
                    <button onClick={() => setOpenDoc(open ? '' : d.id)} className="flex w-full flex-wrap items-baseline gap-x-4 gap-y-1 px-6 py-4 text-left">
                      <span className="font-mono text-xs text-dim">{d.id}</span>
                      <span className="font-mono text-xs text-dim">{d.type}</span>
                      <span className="font-mono text-xs text-dim">{fmtDate(d.date)}</span>
                      <span className="ml-auto font-mono text-[11px] tracking-wider uppercase" style={{ color: REL[d.reliability] }}>
                        {d.reliability}
                      </span>
                      <span className={`w-full font-display text-[20px] leading-snug ${d.reliability === 'опровергнуто' ? 'line-through decoration-crit/60' : ''}`}>{d.title}</span>
                    </button>
                    {open && (
                      <div className="border-t border-line px-6 py-6">
                        <div className="mb-4 font-mono text-[11px] text-dim">Составил: {d.author}</div>
                        <DocText text={d.body} />
                      </div>
                    )}
                  </Frame>
                )
              })}
            </div>
          </Cleared>
        )}

        {tab === 'people' && (
          <div className="grid max-w-5xl gap-8 md:grid-cols-2">
            {(
              [
                ['Субъекты', i.subjects, (x: string) => byId.subject(x), '/subjects/'],
                ['Объекты', i.objects, (x: string) => byId.object(x), '/objects/'],
              ] as const
            ).map(([h, ids, get, base]) => (
              <div key={h}>
                <div className="kicker mb-3">{h}</div>
                {ids.length === 0 && <p className="text-dim">Нет.</p>}
                <div className="space-y-2">
                  {ids.map((x) => {
                    const e = get(x)
                    return (
                      <Link key={x} to={base + encodeURIComponent(x)} className="block">
                        <Frame className="px-4 py-3 hover:bg-surface-2/80">
                          <div className="font-mono text-xs text-teal">{x}</div>
                          <div className="font-display text-[17px]">{e?.name ?? '—'}</div>
                          <div className="text-[13px] text-dim">{e?.status}</div>
                        </Frame>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'effects' && (
          <Cleared level={i.clearance}>
            <p className="mb-5 max-w-3xl text-sm text-dim">Что удалось измерить. Наука фиксирует результат, а не механизм: причина эффектов, как правило, неизвестна.</p>
            <div className="max-w-4xl divide-y divide-line border-y border-line">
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
          <div className="grid max-w-5xl gap-8 md:grid-cols-2">
            <div>
              <div className="kicker mb-2">Официальная версия</div>
              <p className="font-display text-[19px] italic">«{i.coverStory}»</p>
              <div className="kicker mt-6 mb-2">Свидетели</div>
              <p className="text-[15px] text-ink/90">{i.masking.witnesses || '—'}</p>
            </div>
            <div>
              <div className="kicker mb-2">Утечки</div>
              {i.masking.leaks.length ? (
                <div className="space-y-2">
                  {i.masking.leaks.map((l, n) => (
                    <Frame key={n} tone="acc" className="px-4 py-3 text-sm">
                      {l}
                    </Frame>
                  ))}
                </div>
              ) : (
                <p className="text-dim">Не зафиксировано.</p>
              )}
            </div>
          </div>
        )}

        {tab === 'graph' && (
          <Frame className="overflow-hidden" aug="tl-clip br-clip border">
            <CaseGraph
              kinds={ALL_KINDS}
              height={520}
              focusId={i.id}
              onNode={(n: GNode) =>
                nav(({ incident: '/incidents/', subject: '/subjects/', object: '/objects/', reality: '/realities/', staff: '/staff/' } as const)[n.kind] + encodeURIComponent(n.id))
              }
            />
          </Frame>
        )}
      </div>
      <p className="mt-6 text-xs text-faint">
        Класс {ROMAN[i.threatClass]} · {CLASS_NAME[i.threatClass]} · гриф {i.clearance}
      </p>
    </>
  )
}
