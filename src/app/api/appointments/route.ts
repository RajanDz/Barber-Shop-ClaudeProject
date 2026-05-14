import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { addMinutes, parseISO } from 'date-fns'

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { barber_id, service_id, start_at, client_name, client_phone, client_email, notes } = body

  if (!barber_id || !service_id || !start_at || !client_name || !client_phone) {
    return Response.json({ error: 'Nedostaju obavezna polja' }, { status: 400 })
  }

  const supabase = await createClient()

  // Dohvati trajanje usluge
  const { data: service } = await supabase
    .from('services')
    .select('duration_minutes')
    .eq('id', service_id)
    .single()

  if (!service) {
    return Response.json({ error: 'Usluga nije pronađena' }, { status: 404 })
  }

  const startDate = parseISO(start_at)
  const endDate = addMinutes(startDate, service.duration_minutes)
  const end_at = endDate.toISOString()

  // Provjeri da li je termin slobodan (race condition zaštita)
  const { data: conflict } = await supabase
    .from('appointments')
    .select('id')
    .eq('barber_id', barber_id)
    .neq('status', 'cancelled')
    .lt('start_at', end_at)
    .gt('end_at', start_at)

  if (conflict && conflict.length > 0) {
    return Response.json({ error: 'Termin je već zauzet' }, { status: 409 })
  }

  const { data, error } = await supabase
    .from('appointments')
    .insert({
      barber_id,
      service_id,
      start_at,
      end_at,
      client_name: client_name.trim(),
      client_phone: client_phone.trim(),
      client_email: client_email?.trim() || null,
      notes: notes?.trim() || null,
      status: 'confirmed',
    })
    .select()
    .single()

  if (error) {
    return Response.json({ error: 'Greška pri kreiranju rezervacije' }, { status: 500 })
  }

  return Response.json({ appointment: data }, { status: 201 })
}
