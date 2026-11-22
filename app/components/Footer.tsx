import { getTranslations } from 'next-intl/server'

export default async function Footer() {
  const t = await getTranslations('footer')

  return (
    <footer className="border-t border-white/10 bg-black/80 py-8 px-6 text-center text-xs text-gray-500 space-y-2">
      <p className="font-cinzel text-gray-400">{t('tagline')}</p>
      <p>{t('copyright')}</p>
    </footer>
  )
}