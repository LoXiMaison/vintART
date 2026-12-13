import { getTranslations } from 'next-intl/server'
import { createClient } from '@/lib/supabase/server'
import { Phone, MessageCircle, Globe } from 'lucide-react'

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M22 12a10 10 0 1 0-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.23.2 2.23.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.44 2.89h-2.34v6.99A10 10 0 0 0 22 12Z" />
    </svg>
  )
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  )
}

export default async function Footer() {
  const t = await getTranslations('footer')
  const supabase = await createClient()

  const { data: settings } = await supabase
    .from('site_settings')
    .select('*')
    .single()

  const phone = settings?.phone_number || ''
  const facebook = settings?.facebook_url || ''
  const instagram = settings?.instagram_url || ''
  const other = settings?.other_social_url || ''

  // Numéro nettoyé pour le lien WhatsApp (chiffres uniquement).
  const whatsapp = phone ? `https://wa.me/${phone.replace(/[^0-9]/g, '')}` : ''

  const socials = [
    phone && { href: `tel:${phone}`, label: t('contact_phone'), icon: Phone },
    whatsapp && { href: whatsapp, label: t('contact_whatsapp'), icon: MessageCircle },
    facebook && { href: facebook, label: 'Facebook', icon: FacebookIcon },
    instagram && { href: instagram, label: 'Instagram', icon: InstagramIcon },
    other && { href: other, label: t('contact_other'), icon: Globe },
  ].filter(Boolean) as { href: string; label: string; icon: any }[]

  return (
    <footer className="border-t border-white/10 bg-black/80 py-10 px-6 text-center text-xs text-gray-500 space-y-5">
      <p className="font-cinzel text-gray-400 max-w-2xl mx-auto leading-relaxed">
        {t('tagline')}
      </p>

      {socials.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-3">
          {socials.map((s) => {
            const Icon = s.icon
            return (
              <a
                key={s.href}
                href={s.href}
                target={s.href.startsWith('http') ? '_blank' : undefined}
                rel={s.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:border-amber-500/50 hover:bg-amber-500/10 text-gray-400 hover:text-amber-300 flex items-center justify-center transition-all"
                aria-label={s.label}
              >
                <Icon className="w-4 h-4" />
              </a>
            )
          })}
        </div>
      )}

      <p>{t('copyright')}</p>
    </footer>
  )
}

