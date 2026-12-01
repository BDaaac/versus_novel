export type Reliability = 'подтверждено' | 'предположение' | 'опровергнуто'

export type IncidentStatus =
  | 'Сигнал'
  | 'Расследование'
  | 'Операция'
  | 'Нейтрализован'
  | 'Соглашение'
  | 'Изолирован'
  | 'Угас'
  | 'Под наблюдением'
  | 'Урегулирование невозможно'

export interface Reality {
  code: string
  name: string
  description: string
  powerSystem: string
  firstContact: string
  editorNote: string
}

export interface Subject {
  id: string
  name: string
  alias?: string
  reality: string
  status: string
  threatClass: number
  description: string
  abilities: string[]
  incidents: string[]
  editorNote?: string
}

export interface ObjectEntry {
  id: string
  name: string
  reality: string
  kind: string
  status: string
  description: string
  incidents: string[]
  editorNote?: string
}

export interface IncidentDocument {
  id: string
  type: string
  title: string
  author: string
  date: string
  reliability: Reliability
  body: string
}

export interface Operation {
  code: string
  team: string
  status: string
  outcome: string
}

export interface Incident {
  id: string
  title: string
  types: string[]
  threatClass: number
  status: IncidentStatus
  active: boolean
  region: string
  location: string
  coords: { lat: number; lng: number }
  detectedAt: string
  confirmedAt: string | null
  closedAt: string | null
  detection: string
  reality: string
  casualties: { dead: number; missing: number; staff: number }
  coverStory: string
  clearance: number
  summary: string
  log: { at: string; text: string }[]
  documents: IncidentDocument[]
  subjects: string[]
  objects: string[]
  operations: Operation[]
  masking: { leaks: string[]; witnesses: string }
  effects: { observation: string; reproducibility: string; note?: string }[]
  consequences: string[]
  related: string[]
  editorNote: string
}

export interface Signal {
  id: string
  at: string
  source: 'Детектор К-3' | 'Детектор К-5' | 'Полиция' | 'СМИ' | 'Соцсети' | 'Экстренные службы' | 'Агентура'
  location: string
  coords: { lat: number; lng: number }
  strength?: number
  text: string
  verdict: 'не разобран' | 'ложная тревога' | 'присоединён' | 'открыт инцидент'
  incident?: string
}

export interface Mail {
  id: string
  from: string
  to: string
  date: string
  subject: string
  body: string
  clearance: number
  incident?: string
}

export interface TechEntry {
  id: string
  name: string
  kind: string
  origin: string
  clearance: number
  description: string
  limits: string
  incidents: string[]
}

export interface DataFile {
  reality: Reality
  subjects: Subject[]
  objects: ObjectEntry[]
  incidents: Incident[]
}

/* ---------- Слой управления инцидентом (по модели Netflix Dispatch) ---------- */
export interface Staff {
  id: string
  callsign: string
  name: string
  department: string
  status: string
}
export interface Task {
  id: string
  title: string
  owner: string
  status: 'открыта' | 'выполнена' | 'просрочена' | 'отменена'
  created: string
  due: string
  resolved: string | null
}
export interface Tactical {
  at: string
  author: string
  conditions: string
  actions: string
  needs: string
}
export interface DispatchCase {
  priority: 'высокий' | 'средний' | 'низкий'
  roles: { commander: string; analyst: string; liaison: string; science: string }
  tasks: Task[]
  tactical: Tactical[]
  executive?: { at: string; author: string; text: string }
  review?: { at: string; lessons: string[]; actions: string[] }
}
export interface DispatchFile {
  staff: Staff[]
  incidents: Record<string, DispatchCase>
}
