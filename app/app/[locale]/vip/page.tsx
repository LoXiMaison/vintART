import { redirect } from 'next/navigation'

// Cette route redirige proprement vers l'accueil afin d'éviter tout lien mort.
export default function VipPage() {
  redirect('/')
}
