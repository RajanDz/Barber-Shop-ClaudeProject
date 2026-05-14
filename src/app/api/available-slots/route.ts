import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { generateSlots } from '@/lib/slots'

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const barberId = searchParams.get('barber_id')
  const date = searchParams.get('date')
  const duration = Number(searchParams.get('duration') ?? 30)

  if (!barberId || !date) {
    return Response.json({ error: 'barber_id and date are required' }, { status: 400 })
  }

  const supabase = await createClient()

  const dayOfWeek = new Date(date).getDay()

  const [
    { data: workingHours },
    { data: blockedTimes },
    { data: busySlots },
  ] = await Promise.all([
    supabase
      .from('working_hours')
      .select('*')
      .eq('barber_id', barberId)
      .eq('day_of_week', dayOfWeek)
      .single(),
    supabase
      .from('blocked_times')
      .select('*')
      .or(`barber_id.eq.${barberId},barber_id.is.null`)
      .gte('end_at', `${date}T00:00:00`)
      .lte('start_at', `${date}T23:59:59`),
    supabase
      .from('appointments')
      .select('start_at, end_at')
      .eq('barber_id', barberId)
      .neq('status', 'cancelled')
      .gte('start_at', `${date}T00:00:00`)
      .lte('start_at', `${date}T23:59:59`),
  ])

  if (!workingHours || !workingHours.is_working) {
    return Response.json({ slots: [], working: false })
  }

  const slots = generateSlots(
    date,
    workingHours,
    blockedTimes ?? [],
    busySlots ?? [],
    duration
  )

  return Response.json({ slots, working: true })
}
