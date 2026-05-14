import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import BookingWizard from '@/components/booking/BookingWizard'

export const metadata: Metadata = {
  title: 'Rezervacija',
  description: 'Rezerviši termin kod Luka ili Marko barbera. Brzo, jednostavno, online.',
  openGraph: {
    title: 'Rezerviši termin — Barber Shop',
    description: 'Odaberi barbera, uslugu i termin koji ti odgovara. Cijeli process traje manje od 2 minute.',
  },
}

export default async function BookingPage() {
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
    // Supabase nije konfigurisan
  }

  return <BookingWizard barbers={barbers} services={services} />
}
