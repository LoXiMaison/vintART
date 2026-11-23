'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'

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
  }, [expiresAt])

  const pad = (n: number) => String(n).padStart(2, '0')

  return (
    <div className="bg-black/60 rounded-xl p-3 border border-white/5 text-center">
      <p className="text-[10px] uppercase tracking-widest text-gray-400 mb-1">
        {t('disparition')}
      </p>
      <div className="grid grid-cols-4 gap-1 text-center font-mono">
        <div className="bg-white/5 rounded p-1">
          <span className="block text-base font-bold text-amber-300">
            {mounted ? pad(timeLeft.days) : '--'}
          </span>
          <span className="text-[8px] text-gray-400 uppercase">{t('jours')}</span>
        </div>
        <div className="bg-white/5 rounded p-1">
          <span className="block text-base font-bold text-amber-300">
            {mounted ? pad(timeLeft.hours) : '--'}
          </span>
          <span className="text-[8px] text-gray-400 uppercase">{t('heures')}</span>
        </div>
        <div className="bg-white/5 rounded p-1">
          <span className="block text-base font-bold text-amber-300">
            {mounted ? pad(timeLeft.minutes) : '--'}
          </span>
          <span className="text-[8px] text-gray-400 uppercase">{t('min')}</span>
        </div>
        <div className="bg-white/5 rounded p-1">
          <span className="block text-base font-bold text-amber-300">
            {mounted ? pad(timeLeft.seconds) : '--'}
          </span>
          <span className="text-[8px] text-gray-400 uppercase">{t('sec')}</span>
        </div>
      </div>
    </div>
  )
}