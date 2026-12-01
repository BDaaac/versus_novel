import { useState } from 'react'
import Backdrop from '../components/Backdrop'
import { Emblem, Frame } from '../components/ui'
import { CLEARANCE_NAMES, useSession } from '../lib/session'
import { BackgroundBeams } from '../vendor/aceternity/background-beams'
import DecryptedText from '../vendor/reactbits/DecryptedText'
import ShinyText from '../vendor/reactbits/ShinyText'

export default function Login() {
  const { login } = useSession()
  const [name, setName] = useState('')
  const [level, setLevel] = useState(2)
  const [busy, setBusy] = useState(false)

  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault()
    setBusy(true)
    setTimeout(() => login(name.trim() || 'Сотрудник ' + Math.floor(1000 + Math.random() * 8999), level), 800)
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden p-4 py-12">
      <Backdrop />
      <BackgroundBeams className="opacity-60" />
      <div className="relative z-10 w-full max-w-[460px]">
        <div className="mb-8 flex flex-col items-center text-center">
          <Emblem className="h-14 w-14 text-teal" />
          <h1 className="mt-4 font-display text-[40px] leading-none">
            <DecryptedText text="Управление" animateOn="view" sequential speed={40} encryptedClassName="text-teal/60" />
          </h1>
          <div className="mt-2 font-display text-lg text-teal italic">по межмировым инцидентам</div>
        </div>

        <form onSubmit={submit}>
          <Frame tone="teal" aug="tl-clip tr-clip br-clip bl-clip border" className="p-7">
            <div className="flex items-center justify-between">
              <span className="kicker">Пропуск сотрудника</span>
              <span className="font-mono text-[11px] text-dim">№ {String(level).padStart(2, '0')}-2026</span>
            </div>
            <label className="kicker mt-6 block text-[10px]!">Позывной</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Аналитик-7"
              className="mt-2 w-full border-b border-line-2 bg-transparent py-2 font-display text-2xl placeholder:text-faint focus:border-teal focus:outline-none"
            />
            <div className="kicker mt-6 text-[10px]!">Уровень допуска</div>
            <div className="mt-2 flex gap-2">
              {[1, 2, 3, 4, 5].map((l) => (
                <button
                  type="button"
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`h-11 flex-1 -skew-x-12 border font-mono text-sm transition-colors ${l <= level ? 'border-teal bg-teal/20 text-ink' : 'border-line-2 text-faint hover:text-ink'}`}
                >
                  <span className="inline-block skew-x-12">{l}</span>
                </button>
              ))}
            </div>
            <div className="mt-2 text-sm text-dim">{CLEARANCE_NAMES[level]}</div>
          </Frame>
          <button disabled={busy} className="mt-5 w-full bg-teal py-3.5 font-mono text-sm tracking-[0.2em] text-bg hover:brightness-110 disabled:opacity-60" data-augmented-ui="tl-clip br-clip">
            {busy ? 'ПРОВЕРКА ДОПУСКА…' : 'НАЧАТЬ СМЕНУ'}
          </button>
        </form>
        <div className="mt-5 text-center text-xs">
          <ShinyText text="Все действия в системе протоколируются" color="#56656f" shineColor="#8fd1c6" speed={4} />
        </div>
      </div>
    </div>
  )
}
