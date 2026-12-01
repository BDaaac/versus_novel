import { Link, useSearchParams } from 'react-router-dom'
import { ClassBadge, Cleared, DocText, PageTitle, Panel, Ref, StatusBadge, fmtDate } from '../components/ui'
import { byId, incidents, mail, tech } from '../data'
import { useSession } from '../lib/session'

/* ---------- Операции ---------- */
export function Operations() {
  const ops = incidents.flatMap((i) => i.operations.map((o) => ({ ...o, incident: i })))
  const order = { идёт: 0, провалена: 1, завершена: 2 } as Record<string, number>
  ops.sort((a, b) => (order[a.status] ?? 3) - (order[b.status] ?? 3) || b.incident.detectedAt.localeCompare(a.incident.detectedAt))
  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle code="ОП · диспетчерская" title="Операции" sub="Все операции по делам. Сначала идущие, затем проваленные и завершённые." />
      <div className="space-y-2">
        {ops.map((o, n) => (
          <div key={n} className="panel p-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-mono text-sm text-acc">{o.code}</span>
              <span className="text-xs text-dim">{o.team}</span>
              <span className={`ml-auto font-mono text-[11px] ${o.status === 'провалена' ? 'text-crit' : o.status === 'идёт' ? 'text-warn' : 'text-dim'}`}>{o.status}</span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
              <Ref to={`/incidents/${encodeURIComponent(o.incident.id)}?tab=ops`}>{o.incident.id}</Ref>
              <span className="text-dim">{o.incident.title}</span>
              <ClassBadge c={o.incident.threatClass} />
            </div>
            <Cleared level={Math.max(2, o.incident.clearance - 1)}>
              <p className="mt-2 text-sm text-ink/85">{o.outcome}</p>
            </Cleared>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Маскировка ---------- */
export function Masking() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle code="ОМ · отдел маскировки" title="Маскировка" sub="Легенды прикрытия, утечки и работа со свидетелями по всем делам." />
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              {['Дело', 'Легенда прикрытия', 'Утечки', 'Статус'].map((h) => (
                <th key={h} className="label px-3 py-2.5 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {incidents.map((i) => (
              <tr key={i.id} className="border-b border-line/60 align-top">
                <td className="px-3 py-3">
                  <Ref to={`/incidents/${encodeURIComponent(i.id)}?tab=mask`}>{i.id}</Ref>
                  <div className="text-xs text-dim">{i.location}</div>
                </td>
                <td className="px-3 py-3">{i.coverStory}</td>
                <td className="px-3 py-3 text-xs">
                  {i.masking.leaks.length ? (
                    <span className="text-warn">{i.masking.leaks.length} шт.</span>
                  ) : (
                    <span className="text-faint">нет</span>
                  )}
                </td>
                <td className="px-3 py-3">
                  <StatusBadge s={i.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/* ---------- Технологии ---------- */
export function Tech() {
  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle code="ТУ · каталог" title="Технологии Управления" sub="Скрытые технологии Управления: собственные разработки и воспроизведённые трофеи. Не применять при посторонних." />
      <div className="grid gap-4 md:grid-cols-2">
        {tech.map((t) => (
          <Panel key={t.id} title={`${t.id} · ${t.kind}`} right={<span className="font-mono text-[10px] text-dim">гриф {t.clearance}</span>}>
            <div className="font-semibold">{t.name}</div>
            <div className="mt-1 text-xs text-dim">{t.origin}</div>
            <Cleared level={t.clearance}>
              <p className="mt-3 text-sm leading-relaxed text-ink/90">{t.description}</p>
              <div className="label mt-4">Ограничения</div>
              <p className="mt-1 text-sm text-warn/90">{t.limits}</p>
              {t.incidents.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2 text-xs">
                  {t.incidents.map((id) => (
                    <Ref key={id} to={`/incidents/${encodeURIComponent(id)}`}>
                      {id}
                    </Ref>
                  ))}
                </div>
              )}
            </Cleared>
          </Panel>
        ))}
      </div>
    </div>
  )
}

/* ---------- Почта ---------- */
export function MailPage() {
  const [sp, setSp] = useSearchParams()
  const { clearance } = useSession()
  const sel = mail.find((m) => m.id === sp.get('id')) ?? mail[0]
  return (
    <div className="mx-auto max-w-6xl">
      <PageTitle code="СП · входящие" title="Служебная почта" />
      <div className="grid gap-4 md:grid-cols-[320px_1fr]">
        <div className="panel divide-y divide-line">
          {mail.map((m) => (
            <button key={m.id} onClick={() => setSp({ id: m.id })} className={`block w-full p-3 text-left hover:bg-panel-2 ${sel?.id === m.id ? 'bg-acc/10' : ''}`}>
              <div className="flex justify-between font-mono text-[11px] text-dim">
                <span>{fmtDate(m.date)}</span>
                <span>гриф {m.clearance}</span>
              </div>
              <div className="mt-0.5 text-sm">{m.clearance <= clearance ? m.subject : <span className="redacted">████████████████</span>}</div>
              <div className="truncate text-xs text-dim">{m.from}</div>
            </button>
          ))}
        </div>
        {sel && (
          <Panel title={sel.id}>
            <Cleared level={sel.clearance}>
              <div className="font-mono text-[11px] text-dim">
                ОТ: {sel.from}
                <br />
                КОМУ: {sel.to}
                <br />
                ДАТА: {fmtDate(sel.date)}
              </div>
              <h2 className="mt-4 text-lg font-semibold">{sel.subject}</h2>
              <div className="mt-3">
                <DocText text={sel.body} />
              </div>
              {sel.incident && (
                <div className="mt-4 text-sm">
                  По делу: <Ref to={`/incidents/${encodeURIComponent(sel.incident)}`}>{sel.incident}</Ref> {byId.incident(sel.incident)?.title}
                </div>
              )}
            </Cleared>
          </Panel>
        )}
      </div>
    </div>
  )
}

/* ---------- Регламенты ---------- */
export function Regulations() {
  return (
    <div className="mx-auto max-w-5xl space-y-4">
      <PageTitle code="РГ · справочник" title="Регламенты" sub="Основные понятия и порядок работы с делами." />
      <Panel title="Класс угрозы">
        <ul className="space-y-2 text-sm">
          {[
            [1, 'Последствия ограничены зданием или кварталом.'],
            [2, 'Угроза в пределах города.'],
            [3, 'Угроза для региона или нескольких городов.'],
            [4, 'Угроза для государства или нескольких государств.'],
            [5, 'Угроза глобального масштаба.'],
          ].map(([c, t]) => (
            <li key={c} className="flex items-center gap-3">
              <ClassBadge c={c as number} full /> <span className="text-ink/85">{t}</span>
            </li>
          ))}
        </ul>
      </Panel>
      <Panel title="Жизненный цикл дела">
        <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-ink/85">{`Сигнал ─► Подтверждён ─► Расследование ─► Операция ─► Урегулирование
   │                                                    ├─► Нейтрализован
   └─► Ложная тревога                                   ├─► Соглашение
                                                        ├─► Изолирован
                                                        ├─► Угас
                                                        ├─► Под наблюдением
                                                        └─► Урегулирование невозможно`}</pre>
        <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm text-ink/85">
          <li>Инцидент открывается только из сигнала.</li>
          <li>Переход к операции — после назначения ответственного и присвоения класса.</li>
          <li>Закрытие — только при наличии итогового заключения и подтверждённой легенды прикрытия.</li>
          <li>Статус «Урегулирование невозможно» требует подписи руководства. Такие дела пересматриваются регулярно.</li>
        </ul>
      </Panel>
      <Panel title="Типы инцидентов">
        <dl className="grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
          {[
            ['Субъект', 'Разумное лицо из другой реальности.'],
            ['Существо', 'Неразумная или неустановленной разумности форма жизни.'],
            ['Артефакт', 'Предмет с иномирными свойствами.'],
            ['Группировка', 'Организация, культ или группа лиц.'],
            ['Технология', 'Устройство или метод, работающие по известным физическим законам.'],
            ['Территория', 'Перенесённый или изменённый участок пространства.'],
            ['Система сил', 'Способ получения сверхъестественных способностей.'],
            ['Явление', 'Устойчивый эффект без явного носителя.'],
            ['Влияние', 'Прорыв без материального носителя: сны, голоса, внушение. Детекторами К не фиксируется.'],
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="font-mono text-acc">{k}</dt>
              <dd className="text-ink/85">{v}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <Panel title="Основные положения">
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-ink/85">
          <li>Своих сверхъестественных явлений на Земле не зафиксировано. Всё необычное имеет иномирное происхождение.</li>
          <li>Прорывы случайны. Предсказать место и время невозможно.</li>
          <li>Сущности высшего порядка пройти не могут. Через границу проходит только их влияние.</li>
          <li>Системы сил, зависящие от ресурса своего мира, на Земле слабеют.</li>
          <li>Системы сил разных реальностей между собой не взаимодействуют.</li>
          <li>Общество не должно узнать о прорывах. Каждое дело закрывается легендой прикрытия.</li>
        </ul>
        <div className="mt-4 text-xs text-dim">
          См. также: <Link to="/tech" className="text-acc hover:underline">Технологии Управления</Link>
        </div>
      </Panel>
    </div>
  )
}
