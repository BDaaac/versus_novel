import type { DataFile, DispatchCase, DispatchFile, Incident, ObjectEntry, Reality, Staff, Subject } from '../types'
import { mail, signals, tech } from './ops'

const files = import.meta.glob<DataFile>('./incidents/*.json', { eager: true, import: 'default' })
const dispatchFiles = import.meta.glob<DispatchFile>('./dispatch.json', { eager: true, import: 'default' })
const dispatch: DispatchFile = Object.values(dispatchFiles)[0] ?? { staff: [], incidents: {} }

export const realities: Reality[] = []
export const subjects: Subject[] = []
export const objects: ObjectEntry[] = []
export const incidents: Incident[] = []
export const staff: Staff[] = dispatch.staff ?? []

for (const f of Object.values(files)) {
  if (f.reality) realities.push(f.reality)
  subjects.push(...(f.subjects ?? []))
  objects.push(...(f.objects ?? []))
  for (const i of f.incidents ?? []) {
    incidents.push({
      ...i,
      types: i.types ?? [],
      log: i.log ?? [],
      documents: i.documents ?? [],
      subjects: i.subjects ?? [],
      objects: i.objects ?? [],
      operations: i.operations ?? [],
      masking: i.masking ?? { leaks: [], witnesses: '' },
      effects: i.effects ?? [],
      consequences: i.consequences ?? [],
      related: i.related ?? [],
      casualties: i.casualties ?? { dead: 0, missing: 0, staff: 0 },
    })
  }
}

incidents.sort((a, b) => b.detectedAt.localeCompare(a.detectedAt))
realities.sort((a, b) => a.code.localeCompare(b.code, 'ru', { numeric: true }))

export { mail, signals, tech }

const EMPTY: DispatchCase = { priority: 'средний', roles: { commander: '', analyst: '', liaison: '', science: '' }, tasks: [], tactical: [] }
export const caseOf = (id: string): DispatchCase => dispatch.incidents?.[id] ?? EMPTY

/** Фаза по модели Dispatch: активен → стабилизирован → закрыт */
export function phaseOf(i: Incident): 'Активен' | 'Стабилизирован' | 'Закрыт' {
  if (!i.active) return 'Закрыт'
  if (['Сигнал', 'Расследование', 'Операция'].includes(i.status)) return 'Активен'
  return 'Стабилизирован'
}

export const allTasks = incidents.flatMap((i) => caseOf(i.id).tasks.map((t) => ({ ...t, incident: i })))

export const byId = {
  incident: (id: string) => incidents.find((x) => x.id === id),
  subject: (id: string) => subjects.find((x) => x.id === id),
  object: (id: string) => objects.find((x) => x.id === id),
  reality: (code: string) => realities.find((x) => x.code === code),
  tech: (id: string) => tech.find((x) => x.id === id),
  staff: (id: string) => staff.find((x) => x.id === id),
}

/** Сотрудник → дела, где у него есть роль или задача */
export function casesOfStaff(sid: string) {
  return incidents.filter((i) => {
    const c = caseOf(i.id)
    return Object.values(c.roles).includes(sid) || c.tasks.some((t) => t.owner === sid) || c.tactical.some((t) => t.author === sid)
  })
}

export const NOW = new Date('2026-12-01T21:00:00')
