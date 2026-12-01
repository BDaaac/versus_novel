import { useState } from 'react'
import { Emblem } from '../components/ui'
import { CLEARANCE_NAMES, useSession } from '../lib/session'

export default function Login() {
  const { login } = useSession()
  const [name, setName] = useState('')
  const [level, setLevel] = useState(2)
  const [busy, setBusy] = useState(false)

  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault()
    setBusy(true)
    setTimeout(() => login(name.trim() || 'Сотрудник ' + Math.floor(1000 + Math.random() * 8999), level), 700)
  }

  return (
    <div className="flex min-h-full items-center justify-center p-4 py-12">
      <div className="w-full max-w-[440px]">
        <div className="mb-6 flex items-center gap-3 text-ink">
          <Emblem className="h-10 w-10" />
          <div>
            <div className="font-display text-sm font-semibold tracking-[0.2em]">УПРАВЛЕНИЕ</div>
            <div className="text-xs text-dim">по межмировым инцидентам</div>
          </div>
        </div>

        {/* пропуск */}
        <form onSubmit={submit} className="paper relative overflow-hidden rounded-lg">
          <div className="flex items-center justify-between bg-paper-ink px-5 py-2 text-paper">
            <span className="font-display text-[11px] tracking-[0.25em]">ПРОПУСК</span>
            <span className="font-mono text-[11px]">№ {String(level).padStart(2, '0')}-{new Date().getFullYear()}</span>
          </div>
          <div className="grid grid-cols-[96px_1fr] gap-5 p-5">
            <div className="flex h-28 items-end justify-center overflow-hidden rounded-sm border border-paper-line bg-paper-2">
              <svg viewBox="0 0 60 70" className="h-24 w-20 text-paper-dim" aria-hidden>
                <circle cx="30" cy="24" r="13" fill="currentColor" opacity=".55" />
                <path d="M4 70c2-16 12-24 26-24s24 8 26 24Z" fill="currentColor" opacity=".55" />
              </svg>
            </div>
            <div className="min-w-0">
              <label className="block font-mono text-[10px] tracking-widest text-paper-dim uppercase">Позывной</label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Аналитик-7"
                className="mt-1 w-full border-b-2 border-paper-ink/40 bg-transparent py-1 font-mono text-lg text-paper-ink placeholder:text-paper-dim/60 focus:border-stamp focus:outline-none"
              />
              <div className="mt-4 font-mono text-[10px] tracking-widest text-paper-dim uppercase">Допуск</div>
              <div className="mt-1.5 flex gap-1.5">
                {[1, 2, 3, 4, 5].map((l) => (
                  <button
                    type="button"
                    key={l}
                    onClick={() => setLevel(l)}
                    className={`h-9 w-9 rounded-sm border-2 font-display text-sm ${l <= level ? 'border-paper-ink bg-paper-ink text-paper' : 'border-paper-ink/30 text-paper-dim'}`}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <div className="mt-1.5 text-sm text-paper-dim">{CLEARANCE_NAMES[level]}</div>
            </div>
          </div>
          <div className="border-t border-dashed border-paper-line px-5 py-3 pr-40 text-xs leading-relaxed text-paper-dim">
            Пропуск действителен только на территории объектов Управления. Передача третьим лицам запрещена.
          </div>
          <span className="stamp pointer-events-none absolute right-5 bottom-5 rotate-[-10deg] text-[10px] text-stamp">Действителен</span>
        </form>

        <button onClick={submit} disabled={busy} className="mt-5 w-full rounded-md bg-acc py-3 font-display text-sm tracking-[0.15em] text-bg hover:brightness-110 disabled:opacity-60">
          {busy ? 'ПРОВЕРКА ПРОПУСКА…' : 'НАЧАТЬ СМЕНУ'}
        </button>
        <p className="mt-4 text-center text-xs text-faint">Все действия в системе протоколируются.</p>
      </div>
    </div>
  )
}
