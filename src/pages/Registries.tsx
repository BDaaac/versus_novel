import { Link, useParams } from 'react-router-dom'
import { ClassBadge, EditorNote, PageTitle, Panel, Ref, StatusBadge, fmtDate } from '../components/ui'
import { byId, incidents, objects, realities, subjects } from '../data'

function IncidentLinks({ ids }: { ids: string[] }) {
  if (!ids.length) return <div className="text-sm text-dim">Нет.</div>
  return (
    <ul className="space-y-2">
      {ids.map((id) => {
        const i = byId.incident(id)
        return (
          <li key={id} className="flex flex-wrap items-center gap-2 text-sm">
            <Ref to={`/incidents/${encodeURIComponent(id)}`}>{id}</Ref>
            {i && (
              <>
                <span>{i.title}</span>
                <StatusBadge s={i.status} />
              </>
            )}
          </li>
        )
      })}
    </ul>
  )
}

/* ---------- Субъекты ---------- */
export function SubjectsList() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle code="РС · реестр" title="Субъекты" sub="Разумные лица иномирного происхождения или затронутые прорывом: союзники, сотрудники, нейтрализованные, разыскиваемые." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {subjects.map((s) => (
          <Link key={s.id} to={`/subjects/${encodeURIComponent(s.id)}`} className="panel corner block p-4 hover:bg-panel-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-acc">{s.id}</span>
              <ClassBadge c={s.threatClass} />
            </div>
            <div className="mt-2 font-semibold">{s.name}</div>
            {s.alias && <div className="text-xs text-dim">«{s.alias}»</div>}
            <div className="mt-2 flex gap-3 font-mono text-[11px] text-dim">
              <span>{s.reality}</span>
              <span>{s.status}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function SubjectCard() {
  const { id = '' } = useParams()
  const s = byId.subject(decodeURIComponent(id))
  if (!s) return <div className="panel p-8 text-center text-dim">Субъект не найден.</div>
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-3 font-mono text-xs text-dim">
        <Link to="/subjects" className="hover:text-acc">Субъекты</Link> / {s.id}
      </div>
      <PageTitle code={`${s.id} · ${s.reality}`} title={s.name} sub={s.alias ? `Называет себя: «${s.alias}»` : undefined} />
      <div className="grid gap-4 md:grid-cols-[1fr_280px]">
        <div className="space-y-4">
          <Panel title="Досье">
            <p className="leading-relaxed whitespace-pre-wrap text-ink/90">{s.description}</p>
            <EditorNote text={s.editorNote} />
          </Panel>
          <Panel title="Наблюдаемые способности">
            <ul className="list-disc space-y-1.5 pl-5 text-sm">
              {s.abilities.map((a, n) => (
                <li key={n}>{a}</li>
              ))}
            </ul>
          </Panel>
          <Panel title="Дела">
            <IncidentLinks ids={s.incidents} />
          </Panel>
        </div>
        <Panel title="Статус">
          <div className="space-y-3 text-sm">
            <ClassBadge c={s.threatClass} full />
            <div>
              <div className="label">Статус</div>
              <div className="mt-1">{s.status}</div>
            </div>
            <div>
              <div className="label">Реальность</div>
              <div className="mt-1">
                <Ref to={`/realities/${encodeURIComponent(s.reality)}`}>{s.reality}</Ref> · {byId.reality(s.reality)?.name}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </div>
  )
}

/* ---------- Объекты ---------- */
export function ObjectsList() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle code="РО · реестр" title="Объекты" sub="Артефакты, образцы, вещества и технологии иномирного происхождения, изъятые или утраченные." />
      <div className="panel overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-line text-left">
              {['Номер', 'Название', 'Вид', 'Реальность', 'Статус'].map((h) => (
                <th key={h} className="label px-3 py-2.5 font-normal">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {objects.map((o) => (
              <tr key={o.id} className="border-b border-line/60 hover:bg-panel-2">
                <td className="px-3 py-2.5">
                  <Ref to={`/objects/${encodeURIComponent(o.id)}`}>{o.id}</Ref>
                </td>
                <td className="px-3 py-2.5">
                  <Link to={`/objects/${encodeURIComponent(o.id)}`}>{o.name}</Link>
                </td>
                <td className="px-3 py-2.5 text-xs text-dim">{o.kind}</td>
                <td className="px-3 py-2.5 font-mono text-xs text-dim">{o.reality}</td>
                <td className="px-3 py-2.5 text-xs">{o.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export function ObjectCard() {
  const { id = '' } = useParams()
  const o = byId.object(decodeURIComponent(id))
  if (!o) return <div className="panel p-8 text-center text-dim">Объект не найден.</div>
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-3 font-mono text-xs text-dim">
        <Link to="/objects" className="hover:text-acc">Объекты</Link> / {o.id}
      </div>
      <PageTitle code={`${o.id} · ${o.kind} · ${o.status}`} title={o.name} />
      <div className="space-y-4">
        <Panel title="Описание">
          <p className="leading-relaxed whitespace-pre-wrap text-ink/90">{o.description}</p>
          <EditorNote text={o.editorNote} />
        </Panel>
        <Panel title="Дела">
          <IncidentLinks ids={o.incidents} />
        </Panel>
      </div>
    </div>
  )
}

/* ---------- Реальности ---------- */
export function RealitiesList() {
  return (
    <div className="mx-auto max-w-7xl">
      <PageTitle code="РР · реестр" title="Реальности" sub="Миры, из которых зафиксированы прорывы. Названия рабочие, присвоены Управлением по наблюдаемым признакам." />
      <div className="grid gap-3 md:grid-cols-2">
        {realities.map((r) => {
          const n = incidents.filter((i) => i.reality === r.code)
          return (
            <Link key={r.code} to={`/realities/${encodeURIComponent(r.code)}`} className="panel corner block p-5 hover:bg-panel-2">
              <div className="flex items-baseline justify-between">
                <span className="font-mono text-xl font-bold text-acc">{r.code}</span>
                <span className="font-mono text-[11px] text-dim">первый контакт {fmtDate(r.firstContact)}</span>
              </div>
              <div className="mt-1 text-lg">{r.name}</div>
              <p className="mt-2 line-clamp-3 text-sm text-dim">{r.description}</p>
              <div className="mt-3 font-mono text-[11px] text-dim">
                дел: {n.length} · активных: <span className="text-crit">{n.filter((i) => i.active).length}</span>
              </div>
            </Link>
          )
        })}
      </div>
    </div>
  )
}

export function RealityCard() {
  const { code = '' } = useParams()
  const r = byId.reality(decodeURIComponent(code))
  if (!r) return <div className="panel p-8 text-center text-dim">Реальность не найдена.</div>
  const inc = incidents.filter((i) => i.reality === r.code)
  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-3 font-mono text-xs text-dim">
        <Link to="/realities" className="hover:text-acc">Реальности</Link> / {r.code}
      </div>
      <PageTitle code={`${r.code} · первый контакт ${fmtDate(r.firstContact)}`} title={r.name} />
      <div className="space-y-4">
        <Panel title="Что известно">
          <p className="leading-relaxed whitespace-pre-wrap text-ink/90">{r.description}</p>
        </Panel>
        <Panel title="Система сил (по наблюдениям)">
          <p className="leading-relaxed whitespace-pre-wrap text-ink/90">{r.powerSystem}</p>
          <EditorNote text={r.editorNote} />
        </Panel>
        <div className="grid gap-4 md:grid-cols-2">
          <Panel title="Дела">
            <IncidentLinks ids={inc.map((i) => i.id)} />
          </Panel>
          <Panel title="Субъекты и объекты">
            <ul className="space-y-1.5 text-sm">
              {subjects.filter((s) => s.reality === r.code).map((s) => (
                <li key={s.id}>
                  <Ref to={`/subjects/${encodeURIComponent(s.id)}`}>{s.id}</Ref> {s.name}
                </li>
              ))}
              {objects.filter((o) => o.reality === r.code).map((o) => (
                <li key={o.id}>
                  <Ref to={`/objects/${encodeURIComponent(o.id)}`}>{o.id}</Ref> {o.name}
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  )
}
