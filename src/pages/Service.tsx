import { Link, useSearchParams } from 'react-router-dom'
import { CLASS_NAME, ClassMark, Cleared, DocText, Frame, PageHead, ROMAN, Ref, Section, StatusTag, fmtDate } from '../components/ui'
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
      <PageHead path="Дела · диспетчерская" title="Операции" sub="Все операции по делам: что идёт сейчас, что провалилось и чем закончилось остальное." />
      <div className="space-y-12">
        {groups.map(([key, title, list]) => (
          <Section key={key} title={`${title} · ${list.length}`}>
            {list.length === 0 && <p className="text-dim">Нет.</p>}
            <div className="grid gap-3 md:grid-cols-2">
              {list.map((o, k) => (
                <Frame key={k} tone={key === 'идёт' ? 'acc' : key === 'провалена' ? 'void' : undefined} className="p-5">
                  <div className="font-display text-[19px]">{o.code}</div>
                  <div className="text-sm text-dim">{o.team}</div>
                  <Link to={`/incidents/${encodeURIComponent(o.incident.id)}?tab=ops`} className="mt-2 flex items-center gap-2 text-sm hover:text-teal">
                    <ClassMark c={o.incident.threatClass} />
                    <span className="truncate">{o.incident.title}</span>
                  </Link>
                  <Cleared level={Math.max(2, o.incident.clearance - 1)}>
                    <p className="mt-3 text-sm leading-relaxed text-ink/85">{o.outcome}</p>
                  </Cleared>
                </Frame>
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
      <PageHead path="Дела · отдел маскировки" title="Маскировка" sub="Что узнало общество. Слева — что было на самом деле, справа — официальная версия." />
      <div className="space-y-3">
        {incidents.map((i) => (
          <Frame key={i.id} className="grid overflow-hidden md:grid-cols-2">
            <Link to={`/incidents/${encodeURIComponent(i.id)}?tab=mask`} className="p-4 hover:bg-surface-2/70">
              <div className="font-mono text-[11px] text-faint">
                {i.id} · {i.location}
              </div>
              <div className="mt-1 font-display text-[18px]">{i.title}</div>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
                <StatusTag s={i.status} />
                {i.masking.leaks.length > 0 && <span className="text-c2">утечек: {i.masking.leaks.length}</span>}
              </div>
            </Link>
            <div className="border-t border-line bg-bg-2/60 p-4 md:border-t-0 md:border-l">
              <div className="kicker text-[10px]!">Официальная версия</div>
              <p className="mt-1 font-display text-[17px] text-ink/85 italic">«{i.coverStory}»</p>
            </div>
          </Frame>
        ))}
      </div>
    </>
  )
}

/* ---------- Технологии ---------- */
export function Tech() {
  return (
    <>
      <PageHead path="Картотека · спецсредства" title="Технологии Управления" sub="Собственные разработки и воспроизведённые трофеи. Общество о них не знает и не должно узнать." />
      <div className="grid gap-4 lg:grid-cols-2">
        {tech.map((t) => (
          <Frame key={t.id} className="p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="font-mono text-xs text-teal">
                  {t.id} · {t.kind}
                </div>
                <h2 className="mt-1 font-display text-[22px] leading-snug">{t.name}</h2>
                <div className="mt-1 text-sm text-dim">{t.origin}</div>
              </div>
              <span className="shrink-0 rounded-sm border border-line-2 px-2 py-1 font-mono text-[11px] text-dim">гриф {t.clearance}</span>
            </div>
            <div className="mt-4">
              <Cleared level={t.clearance}>
                <p className="text-[15px] leading-relaxed">{t.description}</p>
                <div className="mt-4 border-l-2 border-c3 bg-c3/10 p-3 text-sm">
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
          </Frame>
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
      <PageHead path="Канцелярия · входящие" title="Служебная" accent="почта" />
      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Frame className="overflow-hidden">
          {mail.map((m) => (
            <button
              key={m.id}
              onClick={() => setSp({ id: m.id })}
              className={`block w-full border-b border-line px-4 py-3.5 text-left last:border-b-0 ${sel?.id === m.id ? 'bg-surface-2 shadow-[inset_3px_0_0_#8fd1c6]' : 'hover:bg-surface-2/70'}`}
            >
              <div className="flex justify-between font-mono text-[11px] text-faint">
                <span>{fmtDate(m.date)}</span>
                <span>гриф {m.clearance}</span>
              </div>
              <div className="mt-1">{m.clearance <= clearance ? m.subject : <span className="redacted">████████████████</span>}</div>
              <div className="truncate text-sm text-dim">{m.from}</div>
            </button>
          ))}
        </Frame>
        {sel && (
          <Cleared level={sel.clearance}>
            <Frame className="p-6 md:p-10">
              <div className="grid gap-1 font-mono text-[12px] text-dim">
                <span>От: {sel.from}</span>
                <span>Кому: {sel.to}</span>
                <span>
                  Дата: {fmtDate(sel.date)} · Исх. № {sel.id}
                </span>
              </div>
              <h2 className="mt-6 font-display text-[26px] leading-snug">{sel.subject}</h2>
              <div className="mt-5">
                <DocText text={sel.body} />
              </div>
              {sel.incident && (
                <div className="mt-6 text-sm">
                  По делу: <Ref to={`/incidents/${encodeURIComponent(sel.incident)}`}>{sel.incident}</Ref> {byId.incident(sel.incident)?.title}
                </div>
              )}
            </Frame>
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
      <PageHead path="Канцелярия · справочник" title="Регламенты" sub="Основные понятия и порядок работы с делами. Обязательно к прочтению при заступлении на службу." />
      <div className="grid max-w-5xl gap-12">
        <Section title="Основные положения">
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
                <span className="font-mono text-teal">{n + 1}.</span>
                {t}
              </li>
            ))}
          </ol>
        </Section>
        <Section title="Класс угрозы">
          <div className="grid gap-2 sm:grid-cols-5">
            {[1, 2, 3, 4, 5].map((c) => (
              <Frame key={c} className="p-4">
                <ClassMark c={c} />
                <div className="mt-2 font-display text-[17px]">
                  {ROMAN[c]} · {CLASS_NAME[c]}
                </div>
                <div className="mt-1 text-sm text-dim">
                  {['', 'здание, квартал', 'город', 'регион, несколько городов', 'государство', 'весь мир'][c]}
                </div>
              </Frame>
            ))}
          </div>
        </Section>
        <Section title="Жизненный цикл дела">
          <div className="flex flex-wrap items-center gap-2 text-sm">
            {['Сигнал', 'Разбор', 'Дело: активно', 'Стабилизировано', 'Закрыто', 'Разбор после закрытия'].map((s, n, a) => (
              <span key={s} className="flex items-center gap-2">
                <span className="border border-line-2 bg-surface/70 px-3 py-1.5">{s}</span>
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
            <li>— Дело открывается только из сигнала. За каждым делом закрепляются четыре роли: командир, аналитик, связь и маскировка, научный куратор.</li>
            <li>— К операции переходят после назначения ответственного и присвоения класса.</li>
            <li>— Командир регулярно подаёт тактический отчёт: обстановка, действия, что нужно. Руководству направляется исполнительная сводка.</li>
            <li>— Дело закрывается только при отсутствии открытых задач, наличии итогового заключения и подтверждённой легенды прикрытия. После закрытия проводится разбор.</li>
            <li>— Статус «Урегулирование невозможно» требует подписи руководства. Такие дела регулярно пересматриваются.</li>
          </ul>
        </Section>
        <Section title="Типы инцидентов">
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
                <dt className="font-display text-[17px] text-teal">{k}</dt>
                <dd className="mt-1 text-ink/85">{v}</dd>
              </div>
            ))}
          </dl>
        </Section>
      </div>
    </>
  )
}
