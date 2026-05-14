import { createClient } from '@/lib/supabase/server'
import { startOfDay, endOfDay, startOfWeek, endOfWeek } from 'date-fns'
import type { Appointment, AppointmentStatus, Barber, Service, WorkingHours, BlockedTime, GalleryImage } from '@/types'

// ─── Server-side helpers (Server Components, Route Handlers) ───────────────

export async function getBarbers(activeOnly = true): Promise<Barber[]> {
  const supabase = await createClient()
  const query = supabase.from('barbers').select('*').order('display_order')
  if (activeOnly) query.eq('is_active', true)
  const { data } = await query
  return data ?? []
}

export async function getServices(activeOnly = true): Promise<Service[]> {
  const supabase = await createClient()
  const query = supabase.from('services').select('*').order('barber_id').order('display_order')
  if (activeOnly) query.eq('is_active', true)
  const { data } = await query
  return data ?? []
}

export async function getWorkingHours(barberId?: string): Promise<WorkingHours[]> {
  const supabase = await createClient()
  const query = supabase.from('working_hours').select('*').order('barber_id').order('day_of_week')
  if (barberId) query.eq('barber_id', barberId)
  const { data } = await query
  return data ?? []
}

export async function getBlockedTimes(upcomingOnly = true): Promise<BlockedTime[]> {
  const supabase = await createClient()
  const query = supabase.from('blocked_times').select('*').order('start_at')
  if (upcomingOnly) query.gte('end_at', new Date().toISOString())
  const { data } = await query
  return data ?? []
}

export async function getGalleryImages(activeOnly = false): Promise<GalleryImage[]> {
  const supabase = await createClient()
  const query = supabase.from('gallery_images').select('*').order('display_order')
  if (activeOnly) query.eq('is_active', true)
  const { data } = await query
  return data ?? []
}

export type AppointmentWithRelations = Omit<Appointment, 'barber' | 'service'> & {
  barber: Pick<Barber, 'name'>
  service: Pick<Service, 'name' | 'price' | 'is_free'>
}

export interface AppointmentFilters {
  status?: AppointmentStatus | 'all'
  barberId?: string
  dateFrom?: string
  dateTo?: string
  limit?: number
}

export async function getAppointments(filters: AppointmentFilters = {}): Promise<AppointmentWithRelations[]> {
  const supabase = await createClient()
  let query = supabase
    .from('appointments')
    .select('*, barber:barbers(name), service:services(name, price, is_free)')
    .order('start_at', { ascending: false })

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status)
  }
  if (filters.barberId) {
    query = query.eq('barber_id', filters.barberId)
  }
  if (filters.dateFrom) {
    query = query.gte('start_at', filters.dateFrom)
  }
  if (filters.dateTo) {
    query = query.lte('start_at', filters.dateTo)
  }
  if (filters.limit) {
    query = query.limit(filters.limit)
  }

  const { data } = await query
  return (data ?? []) as AppointmentWithRelations[]
}

export interface DashboardStats {
  todayCount: number
  weekCount: number
  totalCount: number
  todayRevenue: number
  weekRevenue: number
  totalRevenue: number
  todayByBarber: Record<string, number>
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const supabase = await createClient()
  const now = new Date()

  const todayStart = startOfDay(now).toISOString()
  const todayEnd = endOfDay(now).toISOString()
  const weekStart = startOfWeek(now, { weekStartsOn: 1 }).toISOString()
  const weekEnd = endOfWeek(now, { weekStartsOn: 1 }).toISOString()

  const [
    { data: todayAppts },
    { data: weekAppts },
    { data: totalAppts },
    { data: todayDetail },
  ] = await Promise.all([
    supabase
      .from('appointments')
      .select('id')
      .gte('start_at', todayStart)
      .lte('start_at', todayEnd)
      .neq('status', 'cancelled'),
    supabase
      .from('appointments')
      .select('id')
      .gte('start_at', weekStart)
      .lte('start_at', weekEnd)
      .neq('status', 'cancelled'),
    supabase
      .from('appointments')
      .select('id')
      .neq('status', 'cancelled'),
    supabase
      .from('appointments')
      .select('barber_id, service:services(price, is_free)')
      .gte('start_at', todayStart)
      .lte('start_at', todayEnd)
      .neq('status', 'cancelled'),
  ])

  const todayByBarber: Record<string, number> = {}
  let todayRevenue = 0
  for (const a of (todayDetail ?? []) as any[]) {
    todayByBarber[a.barber_id] = (todayByBarber[a.barber_id] ?? 0) + 1
    if (a.service && !a.service.is_free) todayRevenue += Number(a.service.price)
  }

  return {
    todayCount: todayAppts?.length ?? 0,
    weekCount: weekAppts?.length ?? 0,
    totalCount: totalAppts?.length ?? 0,
    todayRevenue,
    weekRevenue: 0,
    totalRevenue: 0,
    todayByBarber,
  }
}
