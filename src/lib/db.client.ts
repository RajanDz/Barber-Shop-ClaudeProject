import { createClient } from '@/lib/supabase/client'
import { addMinutes, parseISO } from 'date-fns'
import type { AppointmentStatus, Barber, Service, WorkingHours, BlockedTime, GalleryImage } from '@/types'

// ─── Client-side helpers (Client Components) ─────────────────────────────

export async function clientUpdateAppointmentStatus(id: string, status: AppointmentStatus) {
  const supabase = createClient()
  const { error } = await supabase.from('appointments').update({ status }).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientDeleteAppointment(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('appointments').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientCreateAppointment(data: {
  barber_id: string
  service_id: string
  start_at: string
  client_name: string
  client_phone: string
  client_email?: string | null
  notes?: string | null
}) {
  const supabase = createClient()

  const { data: service } = await supabase
    .from('services')
    .select('duration_minutes')
    .eq('id', data.service_id)
    .single()

  if (!service) throw new Error('Usluga nije pronađena')

  const end_at = addMinutes(parseISO(data.start_at), service.duration_minutes).toISOString()

  const { data: conflict } = await supabase
    .from('appointments')
    .select('id')
    .eq('barber_id', data.barber_id)
    .neq('status', 'cancelled')
    .lt('start_at', end_at)
    .gt('end_at', data.start_at)

  if (conflict && conflict.length > 0) throw new Error('Termin je već zauzet')

  const { data: appt, error } = await supabase
    .from('appointments')
    .insert({ ...data, end_at, status: 'confirmed' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return appt
}

export async function clientUpdateService(id: string, data: Partial<Service>) {
  const supabase = createClient()
  const { error } = await supabase.from('services').update(data).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientCreateService(data: Omit<Service, 'id'>) {
  const supabase = createClient()
  const { error } = await supabase.from('services').insert(data)
  if (error) throw new Error(error.message)
}

export async function clientDeleteService(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('services').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientUpdateBarber(id: string, data: Partial<Barber>) {
  const supabase = createClient()
  const { error } = await supabase.from('barbers').update(data).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientUpsertWorkingHours(hours: Omit<WorkingHours, 'id'>[]) {
  const supabase = createClient()
  const { error } = await supabase
    .from('working_hours')
    .upsert(hours, { onConflict: 'barber_id,day_of_week' })
  if (error) throw new Error(error.message)
}

export async function clientCreateBlockedTime(data: Omit<BlockedTime, 'id'>) {
  const supabase = createClient()
  const { error } = await supabase.from('blocked_times').insert(data)
  if (error) throw new Error(error.message)
}

export async function clientDeleteBlockedTime(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('blocked_times').delete().eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientUpdateGalleryImage(id: string, data: Partial<GalleryImage>) {
  const supabase = createClient()
  const { error } = await supabase.from('gallery_images').update(data).eq('id', id)
  if (error) throw new Error(error.message)
}

export async function clientAddGalleryImage(data: Pick<GalleryImage, 'url' | 'alt_text' | 'display_order'>) {
  const supabase = createClient()
  const { error } = await supabase.from('gallery_images').insert(data)
  if (error) throw new Error(error.message)
}

export async function clientDeleteGalleryImage(id: string) {
  const supabase = createClient()
  const { error } = await supabase.from('gallery_images').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
