import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Planet, { PlanetLegend, buildPoints, type PlanetPoint } from '../components/Planet'
import { ClassMark, Frame, PageHead, PhaseTag, Section, daysAgo, fmtDate, fmtDateTime } from '../components/ui'
import { NOW, allTasks, byId, caseOf, incidents, phaseOf, realities, signals } from '../data'
import CountUp from '../vendor/reactbits/CountUp'
import SpotlightCard from '../vendor/reactbits/SpotlightCard'
import { AnimatedList } from '../vendor/magicui/animated-list'
import { BorderBeam } from '../vendor/magicui/border-beam'

const LEVELS = ['штатная', 'внимание', 'повышенная', 'высокая', 'критическая']
const LEVEL_COLOR = ['#7fcfa0', '#8fd1c6', '#e8c766', '#f0954f', '#ff5d6c']

export default function Dashboard() {
  const nav = useNavigate()
  const [sel, setSel] = useState<PlanetPoint | null>(null)
  const open = incidents.filter((i) => phaseOf(i) !== 'Закрыт').sort((a, b) => b.threatClass - a.threatClass)
  const pending = signals.filter((s) => s.verdict === 'не разобран').sort((a, b) => b.at.localeCompare(a.at))
  const overdue = allTasks.filter((t) => t.status === 'просрочена' || (t.status === 'открыта' && t.due < NOW.toISOString().slice(0, 10)))
  const openTasks = allTasks.filter((t) => t.status === 'открыта' || t.status === 'просрочена')
  const score = open.reduce((a, i) => a + i.threatClass, 0)
  const level = Math.min(4, Math.floor(score / 7))
  const losses = incidents.reduce((a, i) => a + i.casualties.dead + i.casualties.missing, 0)
  const docs = incidents
    .flatMap((i) => i.documents.map((d) => ({ ...d, inc: i })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  const pick = (p: PlanetPoint) => {
    if (p.kind === 'signal') return nav('/signals')
    if (p.ids.length === 1) return nav(`/incidents/${encodeURIComponent(p.ids[0])}`)
    setSel(p)
  }

  return (
    <>
      <PageHead
        path={`Сводка дежурной смены · ${NOW.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`}
        title="Обстановка"
        accent={LEVELS[level]}
        sub={`В работе ${open.length} дел, ${pending.length} сигналов ждут разбора, открыто ${openTasks.length} задач, из них просрочено ${overdue.length}.`}
        right={
          <div className="w-full sm:w-72">
            <div className="flex gap-1">
              {LEVELS.map((l, n) => (
                <div key={l} className="h-1.5 flex-1 -skew-x-12" style={{ background: n <= level ? LEVEL_COLOR[n] : '#1e2b35' }} />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-faint">
              <span>штатная</span>
              <span>критическая</span>
            </div>
          </div>
        }
      />

      <div className="mb-10 grid grid-cols-2 gap-3 md:grid-cols-5">
        {(
          [
            ['дел в работе', open.length, '#f0a35e'],
            ['сигналов к разбору', pending.length, '#7fb2e5'],
            ['открытых задач', openTasks.length, '#8fd1c6'],
            ['известных реальностей', realities.length, '#b49cff'],
            ['погибших и пропавших', losses, '#e3eaed'],
          ] as const
        ).map(([l, v, c]) => (
          <Frame key={l} className="px-4 py-4">
            <div className="font-display text-4xl leading-none" style={{ color: c }}>
              <CountUp to={v} duration={1.6} />
            </div>
            <div className="mt-2 text-[13px] text-dim">{l}</div>
          </Frame>
        ))}
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_400px]">
        <div className="min-w-0">
          <Frame className="overflow-hidden" aug="tl-clip tr-clip br-clip bl-clip border">
            <Planet height={560} points={buildPoints(incidents, signals, { active: true, archive: true, signals: true })} onSelect={pick} selected={sel?.key} />
          </Frame>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <PlanetLegend />
            <Link to="/monitor" className="text-sm text-teal hover:underline">
              Карта целиком →
            </Link>
          </div>
          {sel && sel.ids.length > 1 && (
            <Frame tone="teal" className="mt-4 p-4">
              <div className="kicker mb-2">В этой точке несколько дел</div>
              {sel.ids.map((id) => (
                <Link key={id} to={`/incidents/${encodeURIComponent(id)}`} className="block py-1 hover:text-teal">
                  <span className="font-mono text-xs text-dim">{id}</span> {byId.incident(id)?.title}
                </Link>
              ))}
            </Frame>
          )}
        </div>

        <Section title="Журнал дел" right={<span className="font-mono text-xs text-dim">{open.length} / {incidents.length}</span>}>
          <div className="space-y-2.5">
            {open.map((i) => {
              const c = caseOf(i.id)
              const cmd = byId.staff(c.roles.commander)
              return (
                <Link key={i.id} to={`/incidents/${encodeURIComponent(i.id)}`} className="block">
                  <SpotlightCard theme="dark" spotlightColor="rgba(143,209,198,0.18)" className="relative rounded-lg! p-4!">
                    <div className="flex items-center justify-between gap-3 font-mono text-[11px] text-dim">
                      <span>
                        {i.id.slice(4)} / {i.reality}
                      </span>
                      <PhaseTag p={phaseOf(i)} />
                    </div>
                    <div className="mt-1.5 font-display text-[19px] leading-snug">{i.title}</div>
                    <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-dim">
                      <ClassMark c={i.threatClass} />
                      <span className="truncate">{i.location.split(',').slice(-2).join(',')}</span>
                      {cmd && <span>· {cmd.callsign}</span>}
                    </div>
                    {i.status === 'Операция' && <BorderBeam size={90} duration={7} colorFrom="#f0a35e" colorTo="#8fd1c6" />}
                  </SpotlightCard>
                </Link>
              )
            })}
          </div>
        </Section>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-3">
        <Section title="Входящие сигналы" right={<Link to="/signals" className="text-sm text-teal hover:underline">Все</Link>}>
          <AnimatedList delay={1400} className="gap-2.5">
            {pending.slice(0, 6).map((s) => (
              <Frame key={s.id} className="w-full px-4 py-3">
                <div className="font-mono text-[11px] text-info">
                  {fmtDateTime(s.at)} · {s.source}
                </div>
                <div className="mt-0.5 text-sm">{s.location}</div>
                <div className="line-clamp-2 text-[13px] text-dim">{s.text}</div>
              </Frame>
            ))}
          </AnimatedList>
        </Section>

        <Section title="Просроченные задачи" right={<Link to="/tasks" className="text-sm text-teal hover:underline">Все задачи</Link>}>
          {overdue.length === 0 && <p className="text-dim">Нет. Хорошая смена.</p>}
          <ul className="space-y-3">
            {overdue.slice(0, 7).map((t) => (
              <li key={t.id} className="border-l-2 border-crit/70 pl-3">
                <div className="text-[15px]">{t.title}</div>
                <div className="font-mono text-[11px] text-dim">
                  срок {fmtDate(t.due)} · {byId.staff(t.owner)?.callsign ?? t.owner} ·{' '}
                  <Link to={`/incidents/${encodeURIComponent(t.incident.id)}?tab=tasks`} className="text-teal hover:underline">
                    {t.incident.id}
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </Section>

        <Section title="Новые документы">
          <ul className="space-y-3">
            {docs.map((d) => (
              <li key={d.id}>
                <Link to={`/incidents/${encodeURIComponent(d.inc.id)}?tab=docs`} className="block hover:text-teal">
                  <div className="font-mono text-[11px] text-faint">
                    {fmtDate(d.date)} · {d.type} · {daysAgo(d.date, NOW)}
                  </div>
                  <div className="text-[15px]">{d.title}</div>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  )
}
