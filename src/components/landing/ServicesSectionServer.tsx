import { createClient } from '@/lib/supabase/server'
import ServicesSection from './ServicesSection'

export default async function ServicesSectionServer() {
  let barbers = []
  let services = []

  try {
    const supabase = await createClient()
    const [b, s] = await Promise.all([
      supabase.from('barbers').select('*').eq('is_active', true).order('display_order'),
      supabase.from('services').select('*').eq('is_active', true).order('display_order'),
    ])
    barbers = b.data ?? []
    services = s.data ?? []
  } catch {
    // Supabase nije konfigurisan ili nema mreže
  }

  return <ServicesSection barbers={barbers} services={services} />
}
