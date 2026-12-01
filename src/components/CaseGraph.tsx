import { useEffect, useMemo, useRef, useState } from 'react'
import ForceGraph2D, { type ForceGraphMethods, type LinkObject, type NodeObject } from 'react-force-graph-2d'
import { caseOf, incidents, objects, realities, staff, subjects } from '../data'
import { CLASS_COLOR } from './ui'

export type NodeKind = 'incident' | 'subject' | 'object' | 'reality' | 'staff'
export interface GNode {
  id: string
  kind: NodeKind
  label: string
  color: string
  size: number
}
interface GLink {
  source: string
  target: string
  kind: string
}

export const KIND_META: Record<NodeKind, { name: string; color: string }> = {
  incident: { name: 'Дела', color: '#f0a35e' },
  reality: { name: 'Реальности', color: '#b49cff' },
  subject: { name: 'Субъекты', color: '#8fd1c6' },
  object: { name: 'Объекты', color: '#e8c766' },
  staff: { name: 'Сотрудники', color: '#7fb2e5' },
}

export function buildGraph(kinds: Set<NodeKind>) {
  const nodes: GNode[] = []
  const links: GLink[] = []
  const has = new Set<string>()
  const add = (n: GNode) => {
    if (!kinds.has(n.kind) || has.has(n.id)) return
    has.add(n.id)
    nodes.push(n)
  }
  for (const r of realities) add({ id: r.code, kind: 'reality', label: `${r.code} · ${r.name}`, color: KIND_META.reality.color, size: 9 })
  for (const i of incidents) add({ id: i.id, kind: 'incident', label: i.title, color: CLASS_COLOR[i.threatClass], size: 4 + i.threatClass })
  for (const s of subjects) add({ id: s.id, kind: 'subject', label: s.name, color: KIND_META.subject.color, size: 4 })
  for (const o of objects) add({ id: o.id, kind: 'object', label: o.name, color: KIND_META.object.color, size: 3.5 })
  for (const s of staff) add({ id: s.id, kind: 'staff', label: `${s.callsign} · ${s.name}`, color: s.status === 'погиб' ? '#56656f' : KIND_META.staff.color, size: 3.5 })

  const link = (a: string, b: string, kind: string) => {
    if (has.has(a) && has.has(b) && a !== b) links.push({ source: a, target: b, kind })
  }
  for (const i of incidents) {
    link(i.id, i.reality, 'реальность')
    i.subjects.forEach((s) => link(i.id, s, 'фигурант'))
    i.objects.forEach((o) => link(i.id, o, 'объект'))
    i.related.forEach((r) => i.id < r && link(i.id, r, 'связанное дело'))
    const c = caseOf(i.id)
    const people = new Set([...Object.values(c.roles), ...c.tasks.map((t) => t.owner)])
    people.forEach((p) => p && link(i.id, p, 'сотрудник'))
  }
  // висячие сотрудники/объекты без связей не показываем
  const linked = new Set(links.flatMap((l) => [l.source, l.target]))
  return { nodes: nodes.filter((n) => n.kind === 'reality' || n.kind === 'incident' || linked.has(n.id)), links }
}

export default function CaseGraph({
  kinds,
  height = 640,
  focusId,
  onNode,
}: {
  kinds: Set<NodeKind>
  height?: number
  focusId?: string | null
  onNode?: (n: GNode) => void
}) {
  const wrap = useRef<HTMLDivElement>(null)
  const fg = useRef<ForceGraphMethods<NodeObject<GNode>, LinkObject<GNode, GLink>> | undefined>(undefined)
  const [width, setWidth] = useState(800)
  const [hover, setHover] = useState<string | null>(null)
  const data = useMemo(() => buildGraph(kinds), [kinds])

  const neighbours = useMemo(() => {
    const m = new Map<string, Set<string>>()
    for (const l of data.links) {
      const s = typeof l.source === 'object' ? (l.source as GNode).id : l.source
      const t = typeof l.target === 'object' ? (l.target as GNode).id : l.target
      if (!m.has(s)) m.set(s, new Set())
      if (!m.has(t)) m.set(t, new Set())
      m.get(s)!.add(t)
      m.get(t)!.add(s)
    }
    return m
  }, [data])

  useEffect(() => {
    const g = fg.current
    if (!g) return
    ;(g.d3Force('charge') as unknown as { strength: (n: number) => void } | undefined)?.strength(-140)
    ;(g.d3Force('link') as unknown as { distance: (n: number) => void } | undefined)?.distance(46)
    g.d3ReheatSimulation()
  }, [data])

  useEffect(() => {
    if (!wrap.current) return
    const ro = new ResizeObserver(([e]) => setWidth(Math.floor(e.contentRect.width)))
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  const active = hover ?? focusId ?? null
  const lit = (id: string) => !active || id === active || neighbours.get(active)?.has(id)

  return (
    <div ref={wrap} className="w-full" style={{ height }}>
      <ForceGraph2D
        ref={fg}
        width={width}
        height={height}
        graphData={data as { nodes: NodeObject<GNode>[]; links: LinkObject<GNode, GLink>[] }}
        backgroundColor="rgba(0,0,0,0)"
        cooldownTicks={120}
        onEngineStop={() => fg.current?.zoomToFit(400, 40)}
        nodeRelSize={1}
        linkColor={(l) => {
          const s = (l.source as GNode).id
          const t = (l.target as GNode).id
          const on = active && (s === active || t === active)
          return on ? 'rgba(143,209,198,0.75)' : active ? 'rgba(143,209,198,0.05)' : 'rgba(143,209,198,0.16)'
        }}
        linkWidth={(l) => ((l as GLink).kind === 'связанное дело' ? 1.8 : 0.8)}
        linkLineDash={(l) => ((l as GLink).kind === 'сотрудник' ? [2, 3] : null)}
        onNodeHover={(n) => setHover(n ? (n as GNode).id : null)}
        onNodeClick={(n) => onNode?.(n as GNode)}
        nodeCanvasObject={(n, ctx, scale) => {
          const node = n as NodeObject<GNode>
          const on = lit(node.id)
          ctx.globalAlpha = on ? 1 : 0.15
          ctx.beginPath()
          if (node.kind === 'reality') {
            const r = node.size
            ctx.moveTo(node.x!, node.y! - r)
            ctx.lineTo(node.x! + r, node.y!)
            ctx.lineTo(node.x!, node.y! + r)
            ctx.lineTo(node.x! - r, node.y!)
            ctx.closePath()
            ctx.strokeStyle = node.color
            ctx.lineWidth = 1.5
            ctx.fillStyle = 'rgba(180,156,255,0.18)'
            ctx.fill()
            ctx.stroke()
          } else if (node.kind === 'incident') {
            ctx.arc(node.x!, node.y!, node.size, 0, Math.PI * 2)
            ctx.fillStyle = node.color
            ctx.shadowColor = node.color
            ctx.shadowBlur = on ? 10 : 0
            ctx.fill()
            ctx.shadowBlur = 0
          } else {
            ctx.arc(node.x!, node.y!, node.size, 0, Math.PI * 2)
            ctx.fillStyle = '#0a0f14'
            ctx.strokeStyle = node.color
            ctx.lineWidth = 1.2
            ctx.fill()
            ctx.stroke()
          }
          const isNeighbour = !!active && neighbours.get(active)?.has(node.id)
          const showLabel = node.kind === 'reality' || node.id === active || isNeighbour || scale > (node.kind === 'incident' ? 1.6 : 2.6)
          if (showLabel && on) {
            const fs = Math.max(10 / scale, node.kind === 'reality' ? 4.5 : 3.2)
            ctx.font = `${node.kind === 'reality' ? 'italic ' : ''}${fs}px ${node.kind === 'reality' ? 'Spectral' : 'Golos Text'}`
            ctx.fillStyle = node.kind === 'reality' ? '#d9ccff' : '#e3eaed'
            ctx.textAlign = 'center'
            const text = node.label.length > 34 ? node.label.slice(0, 33) + '…' : node.label
            ctx.fillText(text, node.x!, node.y! + node.size + fs + 1)
          }
          ctx.globalAlpha = 1
        }}
        nodePointerAreaPaint={(n, color, ctx) => {
          const node = n as NodeObject<GNode>
          ctx.fillStyle = color
          ctx.beginPath()
          ctx.arc(node.x!, node.y!, node.size + 3, 0, Math.PI * 2)
          ctx.fill()
        }}
      />
    </div>
  )
}
