import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import CaseGraph, { KIND_META, type GNode, type NodeKind } from '../components/CaseGraph'
import { Chip, Frame, PageHead } from '../components/ui'
import { byId } from '../data'

const pathOf = (n: GNode) =>
  ({ incident: '/incidents/', subject: '/subjects/', object: '/objects/', reality: '/realities/', staff: '/staff/' })[n.kind] + encodeURIComponent(n.id)

export default function Graph() {
  const nav = useNavigate()
  const [kinds, setKinds] = useState<Set<NodeKind>>(() => new Set(['incident', 'reality', 'subject', 'object', 'staff']))
  const [sel, setSel] = useState<GNode | null>(null)
  const toggle = (k: NodeKind) =>
    setKinds((s) => {
      const n = new Set(s)
      if (n.has(k)) n.delete(k)
      else n.add(k)
      return n
    })

  return (
    <>
      <PageHead
        path="Аналитический отдел · доска расследования"
        title="Связи"
        accent="между делами"
        sub="Дела, реальности, фигуранты, изъятые объекты и сотрудники. Большинство дел самостоятельны, но через людей и предметы проступают нити. Наведите на узел, чтобы подсветить соседей; нажмите, чтобы выбрать."
      />
      <div className="mb-4 flex flex-wrap gap-2">
        {(Object.keys(KIND_META) as NodeKind[]).map((k) => (
          <Chip key={k} active={kinds.has(k)} onClick={() => toggle(k)}>
            <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: KIND_META[k].color }} />
            {KIND_META[k].name}
          </Chip>
        ))}
      </div>
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <Frame className="overflow-hidden" aug="tl-clip tr-clip br-clip bl-clip border">
          <CaseGraph kinds={kinds} height={680} focusId={sel?.id} onNode={setSel} />
        </Frame>
        <aside>
          {!sel && (
            <div className="space-y-3 text-sm text-dim">
              <p>Сплошная линия — дело связано с реальностью, фигурантом или объектом. Пунктир — сотрудник работал по делу. Толстая линия — дела, связанные напрямую.</p>
              <p>Оранжевые и красные круги — дела, цвет зависит от класса угрозы. Фиолетовые ромбы — реальности.</p>
            </div>
          )}
          {sel && (
            <Frame tone="teal" className="p-5">
              <div className="kicker" style={{ color: KIND_META[sel.kind].color }}>
                {KIND_META[sel.kind].name}
              </div>
              <div className="mt-1 font-mono text-xs text-dim">{sel.id}</div>
              <div className="mt-1 font-display text-xl leading-snug">{sel.label}</div>
              {sel.kind === 'incident' && <p className="mt-3 text-sm leading-relaxed text-ink/85">{byId.incident(sel.id)?.summary}</p>}
              {sel.kind === 'staff' && <p className="mt-3 text-sm text-dim">{byId.staff(sel.id)?.department}</p>}
              <button onClick={() => nav(pathOf(sel))} className="mt-4 text-sm text-teal hover:underline">
                Открыть карточку →
              </button>
              <button onClick={() => setSel(null)} className="mt-4 ml-4 text-sm text-dim hover:text-ink">
                Сбросить
              </button>
            </Frame>
          )}
          <Link to="/incidents" className="mt-6 inline-block text-sm text-teal hover:underline">
            Реестр дел →
          </Link>
        </aside>
      </div>
    </>
  )
}
