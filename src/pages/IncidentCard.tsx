import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import GlobeView from '../components/GlobeView'
import { CLASS_COLOR, ClassBadge, Cleared, DocText, EditorNote, PageTitle, Panel, Ref, StatusBadge, fmtDate, fmtDateTime } from '../components/ui'
import { byId, signals } from '../data'

const FLOW = ['Сигнал', 'Расследование', 'Операция', 'Урегулирование']
const OUTCOMES = ['Нейтрализован', 'Соглашение', 'Изолирован', 'Угас', 'Под наблюдением', 'Урегулирование невозможно']

const TABS = [
  ['summary', 'Сводка'],
  ['log', 'Журнал'],
  ['docs', 'Документы'],
  ['people', 'Фигуранты'],
  ['ops', 'Операции'],
  ['mask', 'Маскировка'],
  ['effects', 'Эффекты'],
  ['after', 'Последствия'],
] as const

const REL_TONE: Record<string, string> = {
  подтверждено: 'text-acc border-acc/40',
  предположение: 'text-warn border-warn/40',
  опровергнуто: 'text-crit border-crit/40 line-through',
}

export default function IncidentCard() {
  const { id = '' } = useParams()
  const [sp, setSp] = useSearchParams()
  const tab = sp.get('tab') ?? 'summary'
  const i = byId.incident(decodeURIComponent(id))
  const [openDoc, setOpenDoc] = useState<string | null>(null)

  if (!i) return <div className="panel p-8 text-center text-dim">Дело {id} не найдено.</div>

  const reality = byId.reality(i.reality)
  const stage = OUTCOMES.includes(i.status) ? 3 : FLOW.indexOf(i.status)
  const linkedSignals = signals.filter((s) => s.incident === i.id)

  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-3 font-mono text-xs text-dim">
        <Link to="/incidents" className="hover:text-acc">Реестр инцидентов</Link> / {i.id}
      </div>
      <PageTitle code={`${i.id} · гриф ${i.clearance}`} title={i.title} />

      {/* Рабочий процесс */}
      <div className="panel mb-4 flex flex-wrap items-center gap-2 p-3 font-mono text-[11px]">
        {FLOW.map((f, n) => (
          <div key={f} className="flex items-center gap-2">
            <span className={`border px-2 py-1 ${n < stage ? 'border-acc/40 text-acc' : n === stage ? 'border-acc bg-acc text-bg' : 'border-line text-faint'}`}>
              {n === 3 && stage === 3 ? i.status : f}
            </span>
            {n < FLOW.length - 1 && <span className="text-faint">→</span>}
          </div>
        ))}
        <span className="ml-auto text-dim">{i.active ? '● дело открыто' : `закрыто ${fmtDate(i.closedAt)}`}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap gap-1 border-b border-line">
            {TABS.map(([k, label]) => (
              <button
                key={k}
                onClick={() => setSp({ tab: k })}
                className={`-mb-px border-b-2 px-3 py-2 font-mono text-xs ${tab === k ? 'border-acc text-acc' : 'border-transparent text-dim hover:text-ink'}`}
              >
                {label}
                {k === 'docs' && ` · ${i.documents.length}`}
              </button>
            ))}
          </div>

          {tab === 'summary' && (
            <Panel title="Сводка">
              <p className="leading-relaxed text-ink/90">{i.summary}</p>
              {i.related.length > 0 && (
                <div className="mt-5">
                  <div className="label mb-2">Связанные дела</div>
                  <ul className="space-y-1">
                    {i.related.map((r) => {
                      const ri = byId.incident(r)
                      return (
                        <li key={r} className="text-sm">
                          <Ref to={`/incidents/${encodeURIComponent(r)}`}>{r}</Ref> {ri && <span className="text-dim">· {ri.title}</span>}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              )}
              {linkedSignals.length > 0 && (
                <div className="mt-5">
                  <div className="label mb-2">Исходные сигналы</div>
                  {linkedSignals.map((s) => (
                    <div key={s.id} className="text-sm text-ink/80">
                      <span className="font-mono text-xs text-info">{s.id}</span> · {s.text}
                    </div>
                  ))}
                </div>
              )}
              <EditorNote text={i.editorNote} />
            </Panel>
          )}

          {tab === 'log' && (
            <Panel title="Журнал событий">
              <ol className="relative space-y-4 border-l border-line-2 pl-5">
                {i.log.map((l, n) => (
                  <li key={n} className="relative">
                    <span className="absolute top-1.5 -left-[25px] h-2 w-2 rounded-full bg-acc" />
                    <div className="font-mono text-[11px] text-dim">{l.at.length > 10 ? fmtDateTime(l.at) : fmtDate(l.at)}</div>
                    <div className="text-sm">{l.text}</div>
                  </li>
                ))}
              </ol>
            </Panel>
          )}

          {tab === 'docs' && (
            <Cleared level={i.clearance}>
              <div className="space-y-2">
                {i.documents.map((d) => {
                  const open = openDoc === d.id
                  return (
                    <article key={d.id} className="panel">
                      <button onClick={() => setOpenDoc(open ? null : d.id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-left hover:bg-panel-2">
                        <span className="font-mono text-xs text-acc">{d.id}</span>
                        <span className="font-mono text-[11px] text-dim">{d.type}</span>
                        <span className="font-mono text-[11px] text-dim">{fmtDate(d.date)}</span>
                        <span className={`ml-auto border px-1.5 py-0.5 font-mono text-[10px] ${REL_TONE[d.reliability] ?? 'text-dim border-line'}`}>{d.reliability}</span>
                        <span className="w-full text-sm font-medium">{d.title}</span>
                      </button>
                      {open && (
                        <div className="border-t border-line p-5">
                          <div className="mb-4 grid gap-1 font-mono text-[11px] text-dim sm:grid-cols-3">
                            <span>АВТОР: {d.author}</span>
                            <span>ДАТА: {fmtDate(d.date)}</span>
                            <span>ДЕЛО: {i.id}</span>
                          </div>
                          <DocText text={d.body} />
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </Cleared>
          )}

          {tab === 'people' && (
            <div className="grid gap-4 md:grid-cols-2">
              <Panel title="Субъекты">
                {i.subjects.length === 0 && <div className="text-sm text-dim">Нет.</div>}
                <ul className="space-y-3">
                  {i.subjects.map((sid) => {
                    const s = byId.subject(sid)
                    return (
                      <li key={sid}>
                        <Ref to={`/subjects/${encodeURIComponent(sid)}`}>{sid}</Ref>
                        {s && (
                          <>
                            <div className="text-sm">{s.name}</div>
                            <div className="text-xs text-dim">{s.status}</div>
                          </>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </Panel>
              <Panel title="Объекты">
                {i.objects.length === 0 && <div className="text-sm text-dim">Нет.</div>}
                <ul className="space-y-3">
                  {i.objects.map((oid) => {
                    const o = byId.object(oid)
                    return (
                      <li key={oid}>
                        <Ref to={`/objects/${encodeURIComponent(oid)}`}>{oid}</Ref>
                        {o && (
                          <>
                            <div className="text-sm">{o.name}</div>
                            <div className="text-xs text-dim">
                              {o.kind} · {o.status}
                            </div>
                          </>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </Panel>
            </div>
          )}

          {tab === 'ops' && (
            <Cleared level={Math.max(2, i.clearance - 1)}>
              <div className="space-y-2">
                {i.operations.length === 0 && <div className="panel p-4 text-sm text-dim">Операции не проводились.</div>}
                {i.operations.map((o) => (
                  <div key={o.code} className="panel p-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm text-acc">{o.code}</span>
                      <span className="text-xs text-dim">{o.team}</span>
                      <span className={`ml-auto font-mono text-[11px] ${o.status === 'провалена' ? 'text-crit' : o.status === 'идёт' ? 'text-warn' : 'text-dim'}`}>{o.status}</span>
                    </div>
                    <p className="mt-2 text-sm text-ink/85">{o.outcome}</p>
                  </div>
                ))}
              </div>
            </Cleared>
          )}

          {tab === 'mask' && (
            <Panel title="Маскировка">
              <div className="label">Легенда прикрытия</div>
              <p className="mt-1 mb-4 text-sm">{i.coverStory}</p>
              <div className="label">Утечки</div>
              <ul className="mt-1 mb-4 list-disc space-y-1 pl-5 text-sm">
                {i.masking.leaks.length ? i.masking.leaks.map((l, n) => <li key={n}>{l}</li>) : <li className="text-dim">Не зафиксировано.</li>}
              </ul>
              <div className="label">Свидетели</div>
              <p className="mt-1 text-sm">{i.masking.witnesses || '—'}</p>
            </Panel>
          )}

          {tab === 'effects' && (
            <Cleared level={i.clearance}>
              <Panel title="Наблюдаемые эффекты">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left">
                      <th className="label py-2 font-normal">Наблюдение</th>
                      <th className="label py-2 font-normal">Воспроизводимость</th>
                    </tr>
                  </thead>
                  <tbody>
                    {i.effects.map((e, n) => (
                      <tr key={n} className="border-b border-line/50 align-top">
                        <td className="py-2.5 pr-4">
                          {e.observation}
                          {e.note && <div className="mt-1 text-xs text-dim">{e.note}</div>}
                        </td>
                        <td className="py-2.5 font-mono text-xs whitespace-nowrap text-warn">{e.reproducibility}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Panel>
            </Cleared>
          )}

          {tab === 'after' && (
            <Panel title="Последствия">
              <ul className="list-disc space-y-2 pl-5 text-sm">
                {i.consequences.map((c, n) => (
                  <li key={n}>{c}</li>
                ))}
              </ul>
            </Panel>
          )}
        </div>

        {/* Шапка дела */}
        <aside className="space-y-4">
          <Panel title="Карточка">
            <div className="mb-3 flex flex-wrap gap-2">
              <ClassBadge c={i.threatClass} full />
              <StatusBadge s={i.status} />
            </div>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-sm">
              <dt className="text-dim">Тип</dt>
              <dd>{i.types.join(', ')}</dd>
              <dt className="text-dim">Регион</dt>
              <dd>{i.region}</dd>
              <dt className="text-dim">Место</dt>
              <dd>{i.location}</dd>
              <dt className="text-dim">Обнаружен</dt>
              <dd className="font-mono text-xs">{fmtDate(i.detectedAt)}</dd>
              <dt className="text-dim">Подтверждён</dt>
              <dd className="font-mono text-xs">{fmtDate(i.confirmedAt)}</dd>
              <dt className="text-dim">Способ</dt>
              <dd>{i.detection}</dd>
              <dt className="text-dim">Реальность</dt>
              <dd>
                <Ref to={`/realities/${encodeURIComponent(i.reality)}`}>{i.reality}</Ref>
                {reality && <span className="text-dim"> · {reality.name}</span>}
              </dd>
              <dt className="text-dim">Гриф</dt>
              <dd className="font-mono text-xs">{i.clearance}</dd>
            </dl>
          </Panel>
          <Panel title="Потери">
            <div className="grid grid-cols-3 gap-2 text-center">
              {(
                [
                  ['погибли', i.casualties.dead],
                  ['пропали', i.casualties.missing],
                  ['сотрудники', i.casualties.staff],
                ] as const
              ).map(([l, v]) => (
                <div key={l}>
                  <div className={`font-mono text-2xl font-bold ${v ? 'text-crit' : 'text-faint'}`}>{v}</div>
                  <div className="label">{l}</div>
                </div>
              ))}
            </div>
          </Panel>
          <div className="panel corner">
            <GlobeView height={260} markers={[{ kind: 'incident', id: i.id, lat: i.coords.lat, lng: i.coords.lng, color: CLASS_COLOR[i.threatClass], size: 0.6, label: i.title, pulse: i.active }]} focus={i.coords} />
            <div className="border-t border-line px-4 py-2 font-mono text-[11px] text-dim">
              {i.coords.lat.toFixed(3)}°, {i.coords.lng.toFixed(3)}°
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}
