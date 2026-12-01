import { useState } from 'react'
import { CLEARANCE_NAMES, useSession } from '../lib/session'

export default function Login() {
  const { login } = useSession()
  const [name, setName] = useState('')
  const [level, setLevel] = useState(2)
  const [step, setStep] = useState(0)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setStep(1)
    setTimeout(() => login(name.trim() || 'Сотрудник-' + Math.floor(1000 + Math.random() * 8999), level), 900)
  }

  return (
    <div className="flex min-h-full items-center justify-center p-4">
      <form onSubmit={submit} className="panel corner w-full max-w-md p-8">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 32 32" className="h-10 w-10">
            <path d="M16 3 28 10v12L16 29 4 22V10Z" fill="none" stroke="#4fe0a6" strokeWidth="2" />
            <circle cx="16" cy="16" r="4" fill="#4fe0a6" />
          </svg>
          <div>
            <div className="font-mono text-lg font-bold tracking-[0.3em] text-acc">УПРАВЛЕНИЕ</div>
            <div className="label">Терминал допуска</div>
          </div>
        </div>

        <p className="mt-6 text-sm leading-relaxed text-dim">
          Система предназначена исключительно для сотрудников Управления по межмировым инцидентам. Все действия протоколируются. Несанкционированный доступ преследуется в соответствии с [ДАННЫЕ УДАЛЕНЫ].
        </p>

        <label className="label mt-6 block">Позывной сотрудника</label>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="например, Аналитик-7"
          className="mt-2 w-full border border-line bg-bg px-3 py-2 font-mono text-sm focus:border-acc focus:outline-none"
        />

        <div className="label mt-5">Уровень допуска</div>
        <div className="mt-2 grid grid-cols-5 gap-1">
          {[1, 2, 3, 4, 5].map((l) => (
            <button
              type="button"
              key={l}
              onClick={() => setLevel(l)}
              className={`border py-2 font-mono text-sm ${level === l ? 'border-acc bg-acc/15 text-acc' : 'border-line text-dim hover:border-line-2'}`}
            >
              {l}
            </button>
          ))}
        </div>
        <div className="mt-2 font-mono text-xs text-dim">{CLEARANCE_NAMES[level]}</div>

        <button disabled={step > 0} className="mt-6 w-full bg-acc py-2.5 font-mono text-sm font-bold tracking-widest text-bg hover:brightness-110 disabled:opacity-60">
          {step === 0 ? 'ВОЙТИ' : 'ПРОВЕРКА ДОПУСКА…'}
        </button>
      </form>
    </div>
  )
}
