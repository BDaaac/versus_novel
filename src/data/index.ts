import type { DataFile, Incident, ObjectEntry, Reality, Subject } from '../types'
import { signals, mail, tech } from './ops'

const files = import.meta.glob<DataFile>('./incidents/*.json', { eager: true, import: 'default' })

export const realities: Reality[] = []
export const subjects: Subject[] = []
export const objects: ObjectEntry[] = []
export const incidents: Incident[] = []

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

export { signals, mail, tech }

export const byId = {
  incident: (id: string) => incidents.find((x) => x.id === id),
  subject: (id: string) => subjects.find((x) => x.id === id),
  object: (id: string) => objects.find((x) => x.id === id),
  reality: (code: string) => realities.find((x) => x.code === code),
  tech: (id: string) => tech.find((x) => x.id === id),
}

export const NOW = new Date('2026-12-01T21:00:00')
