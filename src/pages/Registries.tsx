import { Link, useParams } from 'react-router-dom'
import { ClassMark, EditorNote, Frame, PageHead, PhaseTag, Ref, Section, fmtDate } from '../components/ui'
import { byId, caseOf, casesOfStaff, incidents, objects, phaseOf, realities, staff, subjects } from '../data'
import SpotlightCard from '../vendor/reactbits/SpotlightCard'

const SUBJ_TONE: Record<string, string> = {
  союзник: '#7fcfa0',
  сотрудник: '#7fcfa0',
  нейтрализован: '#56656f',
  изолирован: '#e8c766',
  'в розыске': '#f0a35e',
  погиб: '#56656f',
  неизвестно: '#8c9ba5',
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
    <div className="space-y-2">
      {ids.map((id) => {
        const i = byId.incident(id)
        return (
          <Link key={id} to={`/incidents/${encodeURIComponent(id)}`} className="block">
            <Frame className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3 hover:bg-surface-2/80">
              {i && <ClassMark c={i.threatClass} />}
              <span className="font-mono text-xs text-dim">{id}</span>
              <span className="min-w-0 flex-1 font-display text-[17px]">{i?.title}</span>
              {i && <PhaseTag p={phaseOf(i)} />}
            </Frame>
          </Link>
        )
      })}
    </div>
  )
}

function Back({ to, label }: { to: string; label: string }) {
  return (
    <div className="mb-4 text-sm text-dim">
      <Link to={to} className="hover:text-teal">
        ← {label}
      </Link>
    </div>
  )
}

/* ---------- Субъекты ---------- */
export function SubjectsList() {
  return (
    <>
      <PageHead path="Картотека · личные дела" title="Субъекты" sub="Пришельцы и люди, затронутые прорывами: союзники, сотрудники, разыскиваемые, нейтрализованные." />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {subjects.map((s) => (
          <Link key={s.id} to={`/subjects/${encodeURIComponent(s.id)}`} className="block">
            <SpotlightCard theme="dark" spotlightColor="rgba(143,209,198,0.16)" className="flex h-full gap-4 rounded-lg! p-4!">
              <div className="flex h-20 w-16 shrink-0 items-end justify-center overflow-hidden bg-surface-2 text-line-2">
                <Silhouette className="h-16 w-14" />
              </div>
              <div className="min-w-0">
                <div className="font-mono text-[11px] text-faint">
                  {s.id} · {s.reality}
                </div>
                <div className="mt-0.5 font-display text-[18px] leading-snug">{s.name}</div>
                {s.alias && <div className="truncate text-[13px] text-dim">«{s.alias}»</div>}
                <div className="mt-1.5 text-[13px]" style={{ color: SUBJ_TONE[s.status] ?? '#8c9ba5' }}>
                  {s.status}
                </div>
              </div>
            </SpotlightCard>
          </Link>
        ))}
      </div>
    </>
  )
}

export function SubjectCard() {
  const { id = '' } = useParams()
  const s = byId.subject(decodeURIComponent(id))
  if (!s) return <div className="py-16 text-center text-dim">Субъект не найден.</div>
  const r = byId.reality(s.reality)
  return (
    <>
      <Back to="/subjects" label="Субъекты" />
      <Frame className="mb-10 grid gap-6 p-6 md:grid-cols-[140px_1fr] md:p-8">
        <div className="flex h-44 w-36 items-end justify-center overflow-hidden bg-surface-2 text-line-2">
          <Silhouette className="h-36 w-28" />
        </div>
        <div className="min-w-0">
          <div className="kicker">Личное дело · {s.id}</div>
          <h1 className="mt-2 font-display text-[34px] leading-tight">{s.name}</h1>
          {s.alias && <div className="font-display text-lg text-teal italic">«{s.alias}»</div>}
          <div className="mt-5 flex flex-wrap gap-x-8 gap-y-3 text-sm">
            <span style={{ color: SUBJ_TONE[s.status] }}>{s.status}</span>
            <span className="text-dim">
              {s.reality} {r && `· ${r.name}`}
            </span>
            <ClassMark c={s.threatClass} label />
          </div>
        </div>
      </Frame>
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-10">
          <Section title="Досье">
            <p className="max-w-3xl text-[16px] leading-relaxed whitespace-pre-wrap">{s.description}</p>
            <EditorNote text={s.editorNote} className="max-w-3xl" />
          </Section>
          <Section title="Дела">
            <CaseList ids={s.incidents} />
          </Section>
        </div>
        <Section title="Способности">
          <ul className="space-y-3">
            {s.abilities.map((a, n) => (
              <li key={n} className="flex gap-3 text-[15px]">
                <span className="text-teal">—</span>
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
      <PageHead path="Картотека · опись хранения" title="Объекты" sub="Артефакты, образцы, вещества и устройства иномирного происхождения, изъятые или утраченные." />
      <Frame className="divide-y divide-line">
        {objects.map((o) => (
          <Link key={o.id} to={`/objects/${encodeURIComponent(o.id)}`} className="grid gap-x-6 gap-y-1 px-5 py-3.5 hover:bg-surface-2/70 md:grid-cols-[100px_minmax(0,1fr)_130px_70px_120px] md:items-center">
            <span className="font-mono text-xs text-teal">{o.id}</span>
            <span className="font-display text-[17px]">{o.name}</span>
            <span className="text-[13px] text-dim">{o.kind}</span>
            <span className="font-mono text-xs text-faint">{o.reality}</span>
            <span className={`text-[13px] ${o.status === 'утрачен' ? 'text-acc' : 'text-dim'}`}>{o.status}</span>
          </Link>
        ))}
      </Frame>
    </>
  )
}

export function ObjectCard() {
  const { id = '' } = useParams()
  const o = byId.object(decodeURIComponent(id))
  if (!o) return <div className="py-16 text-center text-dim">Объект не найден.</div>
  return (
    <>
      <Back to="/objects" label="Объекты" />
      <PageHead path={`Бирка хранения · ${o.id} · ${o.reality}`} title={o.name} sub={`${o.kind} · ${o.status}`} />
      <div className="grid max-w-5xl gap-10">
        <Frame className="p-6">
          <p className="font-mono text-[14px] leading-[1.8] whitespace-pre-wrap">{o.description}</p>
        </Frame>
        <EditorNote text={o.editorNote} />
        <Section title="Дела">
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
      <PageHead path="Картотека · известные миры" title="Реальности" sub="Миры, из которых приходили прорывы. Названия рабочие: Управление дало их по тому, что видело, и не знает, как эти миры называют себя сами." />
      <div className="grid gap-4 md:grid-cols-2">
        {realities.map((r) => {
          const n = incidents.filter((i) => i.reality === r.code)
          const act = n.filter((i) => i.active).length
          return (
            <Link key={r.code} to={`/realities/${encodeURIComponent(r.code)}`} className="block">
              <SpotlightCard theme="dark" spotlightColor="rgba(180,156,255,0.18)" className="h-full rounded-lg! p-6!">
                <div className="flex items-start justify-between gap-4">
                  <span className="font-mono text-3xl text-void">{r.code}</span>
                  <span className="text-right font-mono text-[11px] text-faint">
                    первый контакт
                    <br />
                    {fmtDate(r.firstContact)}
                  </span>
                </div>
                <div className="mt-3 font-display text-[24px] italic">{r.name}</div>
                <p className="mt-2 line-clamp-3 text-sm text-dim">{r.description}</p>
                <div className="mt-4 flex gap-4 text-sm">
                  <span>{n.length} дел</span>
                  {act > 0 && <span className="text-acc">{act} открыто</span>}
                </div>
              </SpotlightCard>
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
  if (!r) return <div className="py-16 text-center text-dim">Реальность не найдена.</div>
  const inc = incidents.filter((i) => i.reality === r.code)
  return (
    <>
      <Back to="/realities" label="Реальности" />
      <PageHead path={`Реальность ${r.code} · первый контакт ${fmtDate(r.firstContact)}`} title={r.name} />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-10">
          <Section title="Что известно">
            <p className="max-w-3xl text-[16px] leading-relaxed whitespace-pre-wrap">{r.description}</p>
          </Section>
          <Section title="Система сил по наблюдениям">
            <p className="max-w-3xl text-[16px] leading-relaxed whitespace-pre-wrap">{r.powerSystem}</p>
            <EditorNote text={r.editorNote} className="max-w-3xl" />
          </Section>
          <Section title="Дела">
            <CaseList ids={inc.map((i) => i.id)} />
          </Section>
        </div>
        <Section title="Фигуранты">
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

/* ---------- Сотрудники ---------- */
const STAFF_TONE: Record<string, string> = { 'в строю': '#7fcfa0', ранен: '#e8c766', погиб: '#ff5d6c', переведён: '#8c9ba5' }

export function StaffList() {
  const sorted = [...staff].sort((a, b) => casesOfStaff(b.id).length - casesOfStaff(a.id).length)
  return (
    <>
      <PageHead path="Картотека · личный состав" title="Сотрудники" sub="Кто вёл дела: командиры, аналитики, связные, научные кураторы. Погибшие остаются в списке." />
      <Frame className="divide-y divide-line">
        {sorted.map((s) => (
          <Link key={s.id} to={`/staff/${encodeURIComponent(s.id)}`} className="grid gap-x-6 gap-y-1 px-5 py-3.5 hover:bg-surface-2/70 md:grid-cols-[90px_160px_minmax(0,1fr)_120px_80px] md:items-center">
            <span className="font-mono text-xs text-faint">{s.id}</span>
            <span className="font-display text-[18px]">{s.callsign}</span>
            <span className="text-[14px]">
              {s.name} <span className="text-dim">· {s.department}</span>
            </span>
            <span className="text-[13px]" style={{ color: STAFF_TONE[s.status] ?? '#8c9ba5' }}>
              {s.status}
            </span>
            <span className="font-mono text-xs text-dim">{casesOfStaff(s.id).length} дел</span>
          </Link>
        ))}
      </Frame>
    </>
  )
}

export function StaffCard() {
  const { id = '' } = useParams()
  const s = byId.staff(decodeURIComponent(id))
  if (!s) return <div className="py-16 text-center text-dim">Сотрудник не найден.</div>
  const cases = casesOfStaff(s.id)
  const roleName = { commander: 'командир', analyst: 'аналитик', liaison: 'связь и маскировка', science: 'научный куратор' } as const
  return (
    <>
      <Back to="/staff" label="Сотрудники" />
      <PageHead path={`Личный состав · ${s.id} · ${s.department}`} title={s.callsign} accent={s.name} sub={<span style={{ color: STAFF_TONE[s.status] }}>{s.status}</span>} />
      <Section title="Участие в делах">
        <div className="space-y-2">
          {cases.map((i) => {
            const c = caseOf(i.id)
            const roles = (Object.keys(c.roles) as (keyof typeof c.roles)[]).filter((r) => c.roles[r] === s.id).map((r) => roleName[r])
            const tasks = c.tasks.filter((t) => t.owner === s.id)
            return (
              <Link key={i.id} to={`/incidents/${encodeURIComponent(i.id)}`} className="block">
                <Frame className="grid gap-x-6 gap-y-1 px-5 py-3.5 hover:bg-surface-2/80 md:grid-cols-[minmax(0,1fr)_220px_140px] md:items-center">
                  <div>
                    <div className="font-mono text-[11px] text-dim">{i.id}</div>
                    <div className="font-display text-[18px]">{i.title}</div>
                  </div>
                  <div className="text-[13px] text-teal">{roles.join(', ') || 'исполнитель'}</div>
                  <div className="text-[13px] text-dim">задач: {tasks.length}</div>
                </Frame>
              </Link>
            )
          })}
          {cases.length === 0 && <p className="text-dim">Нет.</p>}
        </div>
      </Section>
    </>
  )
}
