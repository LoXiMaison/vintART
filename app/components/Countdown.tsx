'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { Hourglass } from 'lucide-react'

type CountdownProps = {
  expiresAt: string | null
  onExpire?: () => void
}

type TimeLeft = {
  days: number
  hours: number
  minutes: number
  seconds: number
}

const ZERO: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0 }

export default function Countdown({ expiresAt, onExpire }: CountdownProps) {
  const t = useTranslations('star_card')
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(ZERO)
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)

    function compute(): TimeLeft & { expired: boolean } {
      if (!expiresAt) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: false }
      }
      const diff = new Date(expiresAt).getTime() - Date.now()
      if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, expired: true }
      }
      return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        expired: false,
      }
    }

    const initial = compute()
    setTimeLeft(initial)
    if (initial.expired && onExpire) onExpire()

    const timer = setInterval(() => {
      const next = compute()
      setTimeLeft(next)
      if (next.expired && onExpire) onExpire()
    }, 1000)

    return () => clearInterval(timer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [expiresAt])

  // Horloge masquée si aucune fin d'édition n'est configurée.
  if (!expiresAt) return null

  const pad = (n: number) => String(n).padStart(2, '0')

  const units: { value: number; label: string }[] = [
    { value: timeLeft.days, label: t('jours') },
    { value: timeLeft.hours, label: t('heures') },
    { value: timeLeft.minutes, label: t('min') },
    { value: timeLeft.seconds, label: t('sec') },
  ]

  return (
    <div className="countdown-premium rounded-xl p-3 text-center">
      <p className="text-[9px] uppercase tracking-[0.25em] text-amber-300/80 mb-2 flex items-center justify-center gap-1.5">
        <Hourglass className="w-3 h-3" />
        {t('disparition')}
      </p>
      <div className="grid grid-cols-4 gap-1.5">
        {units.map((u) => (
          <div key={u.label} className="bg-black/50 rounded-lg px-1 py-2 border border-amber-500/10">
            <span className="countdown-unit block text-lg sm:text-xl font-bold leading-none">
              {mounted ? pad(u.value) : '--'}
            </span>
            <span className="block text-[8px] text-gray-500 uppercase tracking-widest mt-1">
              {u.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}