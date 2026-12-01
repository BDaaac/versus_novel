import { Link, useSearchParams } from 'react-router-dom'
import { CLASS_NAME, ClassMark, Cleared, DocText, PageHead, ROMAN, Ref, Section, StatusTag, fmtDate } from '../components/ui'
import { byId, incidents, mail, tech } from '../data'
import { useSession } from '../lib/session'

/* ---------- Операции ---------- */
export function Operations() {
  const ops = incidents.flatMap((i) => i.operations.map((o) => ({ ...o, incident: i })))
  const groups: [string, string, typeof ops][] = [
    ['идёт', 'Идут сейчас', ops.filter((o) => o.status === 'идёт')],
    ['провалена', 'Провалены', ops.filter((o) => o.status === 'провалена')],
    ['завершена', 'Завершены', ops.filter((o) => o.status !== 'идёт' && o.status !== 'провалена')],
  ]
  return (
    <>
      <PageHead path="дела · диспетчерская" title="Операции" sub="Все операции по делам: что идёт сейчас, что провалилось и чем закончилось остальное." />
      <div className="space-y-12">
        {groups.map(([key, title, list], n) => (
          <Section key={key} n={String(n + 1).padStart(2, '0')} title={`${title} · ${list.length}`}>
            {list.length === 0 && <p className="text-dim">Нет.</p>}
            <div className="grid gap-3 md:grid-cols-2">
              {list.map((o, k) => (
                <div key={k} className="rounded-md border border-line bg-surface p-5" style={{ borderLeft: `3px solid ${key === 'идёт' ? '#ff6b2c' : key === 'провалена' ? '#b42a1f' : '#3d4145'}` }}>
                  <div className="font-display text-[15px]">{o.code}</div>
                  <div className="text-sm text-dim">{o.team}</div>
                  <Link to={`/incidents/${encodeURIComponent(o.incident.id)}?tab=ops`} className="mt-2 flex items-center gap-2 text-sm hover:text-acc">
                    <ClassMark c={o.incident.threatClass} />
                    <span className="truncate">{o.incident.title}</span>
                  </Link>
                  <Cleared level={Math.max(2, o.incident.clearance - 1)}>
                    <p className="mt-3 text-sm leading-relaxed text-ink/85">{o.outcome}</p>
                  </Cleared>
                </div>
              ))}
            </div>
          </Section>
        ))}
      </div>
    </>
  )
}

/* ---------- Маскировка ---------- */
export function Masking() {
  return (
    <>
      <PageHead path="дела · отдел маскировки" title="Маскировка" sub="Что узнало общество. Слева — что было на самом деле, справа — официальная версия." />
      <div className="space-y-3">
        {incidents.map((i) => (
          <div key={i.id} className="grid overflow-hidden rounded-md border border-line md:grid-cols-2">
            <Link to={`/incidents/${encodeURIComponent(i.id)}?tab=mask`} className="bg-surface p-4 hover:bg-surface-2">
              <div className="font-mono text-[11px] text-faint">
                {i.id} · {i.location}
              </div>
              <div className="mt-1 font-medium">{i.title}</div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <StatusTag s={i.status} />
                {i.masking.leaks.length > 0 && <span className="text-c2">утечек: {i.masking.leaks.length}</span>}
              </div>
            </Link>
            <div className="paper p-4">
              <div className="font-mono text-[10px] tracking-widest text-paper-dim uppercase">Официальная версия</div>
              <p className="mt-1 text-[15px] text-paper-ink">«{i.coverStory}»</p>
            </div>
          </div>
        ))}
      </div>
    </>
  )
}

/* ---------- Технологии ---------- */
export function Tech() {
  return (
    <>
      <PageHead path="картотека · спецсредства" title="Технологии Управления" sub="Собственные разработки и воспроизведённые трофеи. Общество о них не знает и не должно узнать." />
      <div className="grid gap-4 lg:grid-cols-2">
        {tech.map((t) => (
          <article key={t.id} className="rounded-md border border-line bg-surface p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-acc">
                  {t.id} · {t.kind}
                </div>
                <h2 className="mt-1 font-display text-lg leading-snug">{t.name}</h2>
                <div className="mt-1 text-sm text-dim">{t.origin}</div>
              </div>
              <span className="shrink-0 rounded-sm border border-line-2 px-2 py-1 font-mono text-[11px] text-dim">гриф {t.clearance}</span>
            </div>
            <div className="mt-4">
              <Cleared level={t.clearance}>
                <p className="text-[15px] leading-relaxed">{t.description}</p>
                <div className="mt-4 rounded-md bg-c3/10 p-3 text-sm">
                  <span className="font-medium text-c3">Ограничения. </span>
                  <span className="text-ink/85">{t.limits}</span>
                </div>
                {t.incidents.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-dim">
                    Применялось:
                    {t.incidents.map((id) => (
                      <Ref key={id} to={`/incidents/${encodeURIComponent(id)}`}>
                        {id}
                      </Ref>
                    ))}
                  </div>
                )}
              </Cleared>
            </div>
          </article>
        ))}
      </div>
    </>
  )
}

/* ---------- Почта ---------- */
export function MailPage() {
  const [sp, setSp] = useSearchParams()
  const { clearance } = useSession()
  const sel = mail.find((m) => m.id === sp.get('id')) ?? mail[0]
  return (
    <>
      <PageHead path="канцелярия · входящие" title="Служебная почта" />
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-md border border-line">
          {mail.map((m) => (
            <button
              key={m.id}
              onClick={() => setSp({ id: m.id })}
              className={`block w-full border-b border-line px-4 py-3.5 text-left last:border-b-0 ${sel?.id === m.id ? 'bg-surface-2 shadow-[inset_3px_0_0_#ff6b2c]' : 'bg-surface hover:bg-surface-2'}`}
            >
              <div className="flex justify-between font-mono text-[11px] text-faint">
                <span>{fmtDate(m.date)}</span>
                <span>гриф {m.clearance}</span>
              </div>
              <div className="mt-1">{m.clearance <= clearance ? m.subject : <span className="redacted">████████████████</span>}</div>
              <div className="truncate text-sm text-dim">{m.from}</div>
            </button>
          ))}
        </div>
        {sel && (
          <Cleared level={sel.clearance}>
            <article className="paper rounded-sm p-6 md:p-10">
              <div className="grid gap-1 font-mono text-[12px] text-paper-dim">
                <span>От: {sel.from}</span>
                <span>Кому: {sel.to}</span>
                <span>
                  Дата: {fmtDate(sel.date)} · Исх. № {sel.id}
                </span>
              </div>
              <h2 className="mt-6 font-display text-xl font-semibold">{sel.subject}</h2>
              <div className="mt-5">
                <DocText text={sel.body} onPaper />
              </div>
              {sel.incident && (
                <div className="mt-6 text-sm">
                  По делу: <Ref to={`/incidents/${encodeURIComponent(sel.incident)}`}>{sel.incident}</Ref> {byId.incident(sel.incident)?.title}
                </div>
              )}
            </article>
          </Cleared>
        )}
      </div>
    </>
  )
}

/* ---------- Регламенты ---------- */
export function Regulations() {
  return (
    <>
      <PageHead path="канцелярия · справочник" title="Регламенты" sub="Основные понятия и порядок работы с делами. Обязательно к прочтению при заступлении на службу." />
      <div className="grid max-w-5xl gap-12">
        <Section n="01" title="Основные положения">
          <ol className="space-y-3 text-[15px]">
            {[
              'Собственных сверхъестественных явлений на Земле не зафиксировано. Всё необычное имеет иномирное происхождение.',
              'Земля находится на пересечении границ множества миров. Прорывы случайны, предсказать место и время невозможно.',
              'Сущности высшего порядка пройти не могут. Через границу проходит только их влияние.',
              'Системы сил, зависящие от ресурса своего мира, на Земле слабеют.',
              'Системы сил разных реальностей между собой не взаимодействуют.',
              'Общество не должно узнать о прорывах. Каждое дело закрывается легендой прикрытия.',
            ].map((t, n) => (
              <li key={n} className="flex gap-4">
                <span className="font-mono text-acc">{n + 1}.</span>
                {t}
              </li>
            ))}
          </ol>
        </Section>
        <Section n="02" title="Класс угрозы">
          <div className="grid gap-2 sm:grid-cols-5">
            {[1, 2, 3, 4, 5].map((c) => (
              <div key={c} className="rounded-md border border-line bg-surface p-4">
                <ClassMark c={c} />
                <div className="mt-2 font-display text-sm">
                  {ROMAN[c]} · {CLASS_NAME[c]}
                </div>
                <div className="mt-1 text-sm text-dim">
                  {['', 'здание, квартал', 'город', 'регион, несколько городов', 'государство', 'весь мир'][c]}
                </div>
              </div>
            ))}
          </div>
        </Section>
        <Section n="03" title="Жизненный цикл дела">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {['Сигнал', 'Подтверждён', 'Расследование', 'Операция', 'Урегулирование'].map((s, n, a) => (
              <span key={s} className="flex items-center gap-2">
                <span className="rounded-md border border-line-2 bg-surface px-3 py-1.5">{s}</span>
                {n < a.length - 1 && <span className="text-faint">→</span>}
              </span>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2">
            {['Нейтрализован', 'Соглашение', 'Изолирован', 'Угас', 'Под наблюдением', 'Урегулирование невозможно'].map((s) => (
              <StatusTag key={s} s={s} />
            ))}
          </div>
          <ul className="mt-6 space-y-2 text-[15px] text-ink/90">
            <li>— Дело открывается только из сигнала.</li>
            <li>— К операции переходят после назначения ответственного и присвоения класса.</li>
            <li>— Дело закрывается только при наличии итогового заключения и подтверждённой легенды прикрытия.</li>
            <li>— Статус «Урегулирование невозможно» требует подписи руководства. Такие дела регулярно пересматриваются.</li>
          </ul>
        </Section>
        <Section n="04" title="Типы инцидентов">
          <dl className="grid gap-x-8 gap-y-3 text-[15px] md:grid-cols-2">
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
              <div key={k} className="border-b border-line pb-3">
                <dt className="font-display text-sm text-acc">{k}</dt>
                <dd className="mt-1 text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </>
  )
}
