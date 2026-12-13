import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import CommandeForm from './CommandeForm'

export const instant = false

type OrderItem = {
  id: string
  titre: string
  prix: number
  devise: string | null
  image_recto: string
  saison: string | null
  ville: string | null
}

export default async function CommandePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  // 1) Recherche parmi les carnets (journaux).
  const { data: carnet } = await supabase
    .from('carnets')
    .select('*')
    .eq('id', id)
    .single()

  if (carnet) {
    const item: OrderItem = {
      id: carnet.id,
      titre: carnet.titre,
      prix: carnet.prix,
      devise: carnet.devise,
      image_recto: carnet.image_recto,
      saison: carnet.saison,
      ville: carnet.ville,
    }
    return <CommandeForm carnet={item} />
  }

  // 2) Recherche parmi les produits (Tote Bags & Autres Produits).
  const { data: product } = await supabase
    .from('products')
    .select('*')
    .eq('id', id)
    .single()

  if (product) {
    const item: OrderItem = {
      id: product.id,
      titre: product.title,
      prix: Number(product.price),
      devise: product.devise,
      image_recto: product.recto_image_url,
      saison: product.season_name,
      ville: null,
    }
    return <CommandeForm carnet={item} />
  }

  return notFound()
}
