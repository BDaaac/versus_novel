import { Link, useParams } from 'react-router-dom'
import { ClassMark, EditorNote, PageHead, Ref, Section, StatusTag, fmtDate } from '../components/ui'
import { byId, incidents, objects, realities, subjects } from '../data'

const SUBJ_TONE: Record<string, string> = {
  союзник: 'text-ok',
  сотрудник: 'text-ok',
  нейтрализован: 'text-faint',
  изолирован: 'text-c2',
  'в розыске': 'text-acc',
  погиб: 'text-faint',
  неизвестно: 'text-dim',
}

function Silhouette({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 60 70" className={className} aria-hidden>
      <circle cx="30" cy="24" r="13" fill="currentColor" />
      <path d="M4 70c2-16 12-24 26-24s24 8 26 24Z" fill="currentColor" />
    </svg>
  )
}

function CaseList({ ids }: { ids: string[] }) {
  if (!ids.length) return <p className="text-dim">Нет.</p>
  return (
    <ul className="space-y-2">
      {ids.map((id) => {
        const i = byId.incident(id)
        return (
          <li key={id}>
            <Link to={`/incidents/${encodeURIComponent(id)}`} className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-md border border-line bg-surface px-4 py-3 hover:bg-surface-2">
              {i && <ClassMark c={i.threatClass} />}
              <span className="font-mono text-xs text-dim">{id}</span>
              <span className="min-w-0 flex-1">{i?.title}</span>
              {i && <StatusTag s={i.status} />}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

/* ---------- Субъекты ---------- */
export function SubjectsList() {
  return (
    <>
      <PageHead path="картотека · личные дела" title="Субъекты" sub="Пришельцы и люди, затронутые прорывами: союзники, сотрудники, разыскиваемые, нейтрализованные." />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {subjects.map((s) => (
          <Link key={s.id} to={`/subjects/${encodeURIComponent(s.id)}`} className="group flex gap-4 rounded-md border border-line bg-surface p-4 hover:border-line-2 hover:bg-surface-2">
            <div className="flex h-20 w-16 shrink-0 items-end justify-center overflow-hidden rounded-sm bg-surface-2 text-line-2 group-hover:text-faint">
              <Silhouette className="h-16 w-14" />
            </div>
            <div className="min-w-0">
              <div className="font-mono text-[11px] text-faint">
                {s.id} · {s.reality}
              </div>
              <div className="mt-0.5 leading-snug font-medium">{s.name}</div>
              {s.alias && <div className="truncate text-sm text-dim">«{s.alias}»</div>}
              <div className={`mt-1.5 text-sm ${SUBJ_TONE[s.status] ?? 'text-dim'}`}>{s.status}</div>
            </div>
          </Link>
        ))}
      </div>
    </>
  )
}

export function SubjectCard() {
  const { id = '' } = useParams()
  const s = byId.subject(decodeURIComponent(id))
  if (!s) return <div className="rounded-md border border-dashed border-line-2 p-10 text-center text-dim">Субъект не найден.</div>
  const r = byId.reality(s.reality)
  return (
    <>
      <div className="mb-4 text-sm text-dim">
        <Link to="/subjects" className="hover:text-acc">
          ← Субъекты
        </Link>
      </div>
      <div className="paper relative mb-10 grid gap-6 overflow-hidden rounded-md p-6 md:grid-cols-[140px_1fr] md:p-8">
        <div className="flex h-44 w-36 items-end justify-center overflow-hidden rounded-sm border border-paper-line bg-paper-2 text-paper-dim/50">
          <Silhouette className="h-36 w-28" />
        </div>
        <div className="min-w-0">
          <div className="font-mono text-[11px] tracking-wider text-paper-dim uppercase">Личное дело · {s.id}</div>
          <h1 className="mt-2 font-display text-2xl font-semibold text-paper-ink md:text-3xl">{s.name}</h1>
          {s.alias && <div className="mt-1 text-paper-dim">называет себя «{s.alias}»</div>}
          <dl className="mt-5 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-3">
            <div className="border-b border-paper-line pb-2">
              <dt className="font-mono text-[10px] tracking-widest text-paper-dim uppercase">Статус</dt>
              <dd className="mt-0.5 text-paper-ink">{s.status}</dd>
            </div>
            <div className="border-b border-paper-line pb-2">
              <dt className="font-mono text-[10px] tracking-widest text-paper-dim uppercase">Реальность</dt>
              <dd className="mt-0.5 text-paper-ink">
                {s.reality} {r && `· ${r.name}`}
              </dd>
            </div>
            <div className="border-b border-paper-line pb-2">
              <dt className="font-mono text-[10px] tracking-widest text-paper-dim uppercase">Класс угрозы</dt>
              <dd className="mt-1">
                <ClassMark c={s.threatClass} label />
              </dd>
            </div>
          </dl>
        </div>
        <span className="stamp pointer-events-none absolute top-6 right-6 rotate-[10deg] text-sm text-stamp">{s.status}</span>
      </div>

      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-10">
          <Section n="01" title="Досье">
            <p className="max-w-3xl text-[16px] leading-relaxed whitespace-pre-wrap">{s.description}</p>
            <EditorNote text={s.editorNote} className="max-w-3xl" />
          </Section>
          <Section n="02" title="Дела">
            <CaseList ids={s.incidents} />
          </Section>
        </div>
        <Section n="03" title="Наблюдаемые способности">
          <ul className="space-y-3">
            {s.abilities.map((a, n) => (
              <li key={n} className="flex gap-3 text-[15px]">
                <span className="text-acc">—</span>
                {a}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  )
}

/* ---------- Объекты ---------- */
export function ObjectsList() {
  return (
    <>
      <PageHead path="картотека · опись хранения" title="Объекты" sub="Артефакты, образцы, вещества и устройства иномирного происхождения, изъятые или утраченные." />
      <div className="overflow-hidden rounded-md border border-line">
        {objects.map((o, n) => (
          <Link
            key={o.id}
            to={`/objects/${encodeURIComponent(o.id)}`}
            className={`grid gap-x-6 gap-y-1 px-4 py-3.5 hover:bg-surface-2 md:grid-cols-[110px_minmax(0,1fr)_120px_70px_120px] md:items-center ${n % 2 ? 'bg-bg-2' : 'bg-surface'}`}
          >
            <span className="font-mono text-xs text-acc">{o.id}</span>
            <span className="font-medium">{o.name}</span>
            <span className="text-sm text-dim">{o.kind}</span>
            <span className="font-mono text-xs text-faint">{o.reality}</span>
            <span className={`text-sm ${o.status === 'утрачен' ? 'text-acc' : 'text-dim'}`}>{o.status}</span>
          </Link>
        ))}
      </div>
    </>
  )
}

export function ObjectCard() {
  const { id = '' } = useParams()
  const o = byId.object(decodeURIComponent(id))
  if (!o) return <div className="rounded-md border border-dashed border-line-2 p-10 text-center text-dim">Объект не найден.</div>
  return (
    <>
      <div className="mb-4 text-sm text-dim">
        <Link to="/objects" className="hover:text-acc">
          ← Объекты
        </Link>
      </div>
      <div className="paper relative mb-10 max-w-4xl overflow-hidden rounded-md p-6 md:p-8">
        <div className="font-mono text-[11px] tracking-wider text-paper-dim uppercase">
          Бирка хранения · {o.id} · {o.reality}
        </div>
        <h1 className="mt-2 font-display text-2xl font-semibold text-paper-ink md:text-3xl">{o.name}</h1>
        <div className="mt-2 text-paper-dim">
          {o.kind} · {o.status}
        </div>
        <p className="mt-6 font-mono text-[14px] leading-[1.75] whitespace-pre-wrap text-paper-ink">{o.description}</p>
        <span className="stamp pointer-events-none absolute top-6 right-6 rotate-[8deg] text-xs text-stamp">{o.status}</span>
      </div>
      <div className="max-w-4xl space-y-10">
        <EditorNote text={o.editorNote} />
        <Section n="01" title="Дела">
          <CaseList ids={o.incidents} />
        </Section>
      </div>
    </>
  )
}

/* ---------- Реальности ---------- */
export function RealitiesList() {
  return (
    <>
      <PageHead
        path="картотека · известные миры"
        title="Реальности"
        sub="Миры, из которых приходили прорывы. Названия рабочие: Управление дало их по тому, что видело, и не знает, как эти миры называют себя сами."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {realities.map((r) => {
          const n = incidents.filter((i) => i.reality === r.code)
          const act = n.filter((i) => i.active).length
          return (
            <Link key={r.code} to={`/realities/${encodeURIComponent(r.code)}`} className="group rounded-md border border-line bg-surface p-6 hover:border-line-2 hover:bg-surface-2">
              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-4xl font-extrabold text-line-2 group-hover:text-acc">{r.code}</span>
                <span className="text-right font-mono text-[11px] text-faint">
                  первый контакт
                  <br />
                  {fmtDate(r.firstContact)}
                </span>
              </div>
              <div className="mt-3 font-display text-lg">{r.name}</div>
              <p className="mt-2 line-clamp-3 text-sm text-dim">{r.description}</p>
              <div className="mt-4 flex gap-4 text-sm">
                <span>{n.length} дел</span>
                {act > 0 && <span className="text-acc">{act} в работе</span>}
              </div>
            </Link>
          )
        })}
      </div>
    </>
  )
}

export function RealityCard() {
  const { code = '' } = useParams()
  const r = byId.reality(decodeURIComponent(code))
  if (!r) return <div className="rounded-md border border-dashed border-line-2 p-10 text-center text-dim">Реальность не найдена.</div>
  const inc = incidents.filter((i) => i.reality === r.code)
  return (
    <>
      <div className="mb-4 text-sm text-dim">
        <Link to="/realities" className="hover:text-acc">
          ← Реальности
        </Link>
      </div>
      <PageHead path={`реальность ${r.code} · первый контакт ${fmtDate(r.firstContact)}`} title={r.name} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-10">
          <Section n="01" title="Что известно">
            <p className="max-w-3xl text-[16px] leading-relaxed whitespace-pre-wrap">{r.description}</p>
          </Section>
          <Section n="02" title="Система сил по наблюдениям">
            <p className="max-w-3xl text-[16px] leading-relaxed whitespace-pre-wrap">{r.powerSystem}</p>
            <EditorNote text={r.editorNote} className="max-w-3xl" />
          </Section>
          <Section n="03" title="Дела">
            <CaseList ids={inc.map((i) => i.id)} />
          </Section>
        </div>
        <Section n="04" title="Субъекты и объекты">
          <ul className="space-y-2 text-[15px]">
            {subjects
              .filter((s) => s.reality === r.code)
              .map((s) => (
                <li key={s.id}>
                  <Ref to={`/subjects/${encodeURIComponent(s.id)}`}>{s.id}</Ref> {s.name}
                </li>
              ))}
            {objects
              .filter((o) => o.reality === r.code)
              .map((o) => (
                <li key={o.id}>
                  <Ref to={`/objects/${encodeURIComponent(o.id)}`}>{o.id}</Ref> {o.name}
                </li>
              ))}
          </ul>
        </Section>
      </div>
    </>
  )
}
