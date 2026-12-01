import { Link, useNavigate } from 'react-router-dom'
import WorldMap, { toPoints } from '../components/WorldMap'
import { Box, ClassMark, ClassScale, PageHead, Section, StatusTag, daysAgo, fmtDate, fmtDateTime } from '../components/ui'
import { NOW, incidents, mail, realities, signals } from '../data'
import { useSession } from '../lib/session'

const LEVELS = [
  { name: 'Штатная', color: '#86b59c' },
  { name: 'Внимание', color: '#c8b560' },
  { name: 'Повышенная', color: '#e8913a' },
  { name: 'Высокая', color: '#e0542b' },
  { name: 'Критическая', color: '#d0234a' },
]

export default function Dashboard() {
  const nav = useNavigate()
  const { operator, clearance } = useSession()
  const active = incidents.filter((i) => i.active).sort((a, b) => b.threatClass - a.threatClass)
  const pending = signals.filter((s) => s.verdict === 'не разобран').sort((a, b) => b.at.localeCompare(a.at))
  const impossible = incidents.filter((i) => i.status === 'Урегулирование невозможно')
  const year = incidents.filter((i) => i.detectedAt.startsWith('2026')).length
  const dead = incidents.reduce((a, i) => a + i.casualties.dead + i.casualties.missing, 0)
  const staff = incidents.reduce((a, i) => a + i.casualties.staff, 0)
  const score = active.reduce((a, i) => a + i.threatClass, 0)
  const level = Math.min(4, Math.floor(score / 7))
  const latest = [...incidents].sort((a, b) => b.detectedAt.localeCompare(a.detectedAt))[0]
  const docs = incidents
    .flatMap((i) => i.documents.map((d) => ({ ...d, inc: i })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)

  return (
    <>
      <PageHead
        path={`сводка дежурной смены · ${NOW.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}`}
        title={
          <>
            Обстановка: <span style={{ color: LEVELS[level].color }}>{LEVELS[level].name.toLowerCase()}</span>
          </>
        }
        sub={`${operator}, в работе ${active.length} дел, ещё ${pending.length} сигналов ждут разбора. Последний подтверждённый прорыв — ${latest.id}, ${daysAgo(latest.detectedAt, NOW)}.`}
        right={
          <div className="w-full sm:w-72">
            <div className="flex gap-1">
              {LEVELS.map((l, n) => (
                <div key={l.name} className="h-2 flex-1 rounded-sm" style={{ background: n <= level ? l.color : '#2c2f32' }} />
              ))}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] text-faint">
              <span>штатная</span>
              <span>критическая</span>
            </div>
          </div>
        }
      />

      <div className="mb-10 grid grid-cols-2 gap-x-6 gap-y-4 border-y border-line py-5 md:grid-cols-5">
        {[
          ['в работе', active.length, 'text-acc'],
          ['сигналов к разбору', pending.length, 'text-info'],
          ['прорывов в 2026', year, ''],
          ['известно реальностей', realities.length, ''],
          ['погибшие и пропавшие', `${dead}`, ''],
        ].map(([l, v, c]) => (
          <div key={l as string}>
            <div className={`font-display text-3xl font-semibold ${c}`}>{v}</div>
            <div className="mt-1 text-sm text-dim">{l}</div>
          </div>
        ))}
      </div>

      <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-10">
          <Section n="01" title="Карта обстановки" right={<Link to="/monitor" className="text-sm text-acc hover:underline">Открыть карту →</Link>}>
            <Box className="overflow-hidden p-2">
              <WorldMap height={470} points={toPoints(incidents, signals, { active: true, archive: false, signals: true })} onSelect={(p) => nav(p.kind === 'signal' ? '/signals' : `/incidents/${encodeURIComponent(p.id)}`)} />
            </Box>
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-dim">
              <span>● активное дело (цвет — класс угрозы)</span>
              <span className="text-info">+ неразобранный сигнал</span>
            </div>
          </Section>

          <Section n="02" title="Дела в работе">
            <div className="divide-y divide-line overflow-hidden rounded-md border border-line">
              {active.map((i) => (
                <Link key={i.id} to={`/incidents/${encodeURIComponent(i.id)}`} className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 bg-surface px-4 py-3.5 hover:bg-surface-2 sm:grid-cols-[auto_1fr_auto_auto]">
                  <ClassMark c={i.threatClass} />
                  <div className="min-w-0">
                    <div className="truncate">{i.title}</div>
                    <div className="font-mono text-[11px] text-faint">
                      {i.id} · {i.location}
                    </div>
                  </div>
                  <div className="col-start-2 sm:col-start-auto">
                    <StatusTag s={i.status} />
                  </div>
                  <div className="hidden font-mono text-[11px] text-faint sm:block">{daysAgo(i.detectedAt, NOW)}</div>
                </Link>
              ))}
            </div>
          </Section>

          <Section n="03" title="Новые документы">
            <ul className="space-y-1">
              {docs.map((d) => (
                <li key={d.id}>
                  <Link to={`/incidents/${encodeURIComponent(d.inc.id)}?tab=docs`} className="flex flex-wrap items-baseline gap-x-4 rounded-md px-2 py-2 hover:bg-surface">
                    <span className="w-24 font-mono text-xs text-faint">{fmtDate(d.date)}</span>
                    <span className="min-w-0 flex-1">{d.title}</span>
                    <span className="text-xs text-dim">
                      {d.type} · <span className="font-mono">{d.inc.id}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <aside className="space-y-10">
          <Section n="04" title="Входящие сигналы" right={<Link to="/signals" className="text-sm text-acc hover:underline">Все</Link>}>
            <ol className="space-y-3">
              {pending.slice(0, 5).map((s) => (
                <li key={s.id} className="border-l-2 border-info/60 pl-3">
                  <div className="font-mono text-[11px] text-dim">
                    {fmtDateTime(s.at)} · {s.source}
                  </div>
                  <div className="text-sm">{s.location}</div>
                  <div className="line-clamp-2 text-sm text-dim">{s.text}</div>
                </li>
              ))}
            </ol>
          </Section>

          <Section n="05" title="Урегулирование невозможно">
            <p className="mb-3 text-sm text-dim">Дела, которые Управление признало выше своих возможностей. Ведётся наблюдение.</p>
            <ul className="space-y-2">
              {impossible.map((i) => (
                <li key={i.id}>
                  <Link to={`/incidents/${encodeURIComponent(i.id)}`} className="flex items-center justify-between gap-3 rounded-md border border-void/30 bg-void/5 px-3 py-2.5 hover:border-void/60">
                    <span className="min-w-0">
                      <span className="block truncate text-sm">{i.title}</span>
                      <span className="font-mono text-[11px] text-faint">{i.id}</span>
                    </span>
                    <ClassScale c={i.threatClass} />
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

          <Section n="06" title="Почта" right={<Link to="/mail" className="text-sm text-acc hover:underline">Все</Link>}>
            <ul className="space-y-3">
              {mail.slice(0, 4).map((m) => (
                <li key={m.id}>
                  <Link to={`/mail?id=${m.id}`} className="block hover:text-acc">
                    <div className="font-mono text-[11px] text-faint">
                      {fmtDate(m.date)} · {m.from}
                    </div>
                    <div className="text-sm">{m.clearance <= clearance ? m.subject : <span className="redacted">████████████████</span>}</div>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>

          <div className="rounded-md border border-line p-4 text-sm text-dim">
            Потери Управления за всё время: <span className="text-ink">{staff}</span> сотрудников. Их имена — на стене в холле третьего этажа.
          </div>
        </aside>
      </div>
    </>
  )
}
