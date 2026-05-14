import { createClient } from '@/lib/supabase/server'
import ServicesManager from '@/components/admin/ServicesManager'

export default async function ServicesPage() {
  const supabase = await createClient()

  const [{ data: barbers }, { data: services }] = await Promise.all([
    supabase.from('barbers').select('*').eq('is_active', true).order('display_order'),
    supabase
      .from('services')
      .select('*')
      .order('barber_id')
      .order('display_order'),
  ])

  return (
    <div>
      <h1 className="font-playfair text-2xl font-bold mb-6">Usluge</h1>
      <ServicesManager barbers={barbers ?? []} services={services ?? []} />
    </div>
  )
}
