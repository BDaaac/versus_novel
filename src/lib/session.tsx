import { createContext, useContext, useState, type ReactNode } from 'react'

interface Session {
  operator: string | null
  clearance: number
  editor: boolean
  login: (operator: string, clearance: number) => void
  logout: () => void
  setEditor: (v: boolean) => void
}

const Ctx = createContext<Session | null>(null)

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* хранилище недоступно — работаем без него */
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [operator, setOperator] = useState<string | null>(() => load('upr.operator', null))
  const [clearance, setClearance] = useState<number>(() => load('upr.clearance', 1))
  const [editor, setEditorState] = useState<boolean>(() => load('upr.editor', false))

  const value: Session = {
    operator,
    clearance,
    editor,
    login: (op, cl) => {
      setOperator(op)
      setClearance(cl)
      save('upr.operator', op)
      save('upr.clearance', cl)
    },
    logout: () => {
      setOperator(null)
      save('upr.operator', null)
    },
    setEditor: (v) => {
      setEditorState(v)
      save('upr.editor', v)
    },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useSession() {
  const s = useContext(Ctx)
  if (!s) throw new Error('SessionProvider missing')
  return s
}

export const CLEARANCE_NAMES: Record<number, string> = {
  1: 'Общий',
  2: 'Служебный',
  3: 'Секретно',
  4: 'Совершенно секретно',
  5: 'Особой важности',
}
