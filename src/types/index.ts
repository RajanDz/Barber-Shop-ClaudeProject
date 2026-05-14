export type BarberRole = 'professional' | 'apprentice'
export type AppointmentStatus = 'confirmed' | 'cancelled' | 'completed'

export interface Barber {
  id: string
  name: string
  bio: string | null
  role: BarberRole
  avatar_url: string | null
  is_active: boolean
  display_order: number
}

export interface Service {
  id: string
  barber_id: string
  name: string
  description: string | null
  duration_minutes: number
  price: number
  is_free: boolean
  is_active: boolean
  display_order: number
}

export interface WorkingHours {
  id: string
  barber_id: string
  day_of_week: number
  start_time: string
  end_time: string
  is_working: boolean
}

export interface BlockedTime {
  id: string
  barber_id: string | null
  start_at: string
  end_at: string
  reason: string | null
}

export interface Appointment {
  id: string
  barber_id: string
  service_id: string
  client_name: string
  client_phone: string
  client_email: string | null
  start_at: string
  end_at: string
  status: AppointmentStatus
  notes: string | null
  created_at: string
  barber?: Barber
  service?: Service
}

export interface GalleryImage {
  id: string
  url: string
  alt_text: string | null
  barber_id: string | null
  display_order: number
  is_active: boolean
  created_at: string
}

export interface TimeSlot {
  start: string
  end: string
  available: boolean
}

export interface BookingFormData {
  barber_id: string
  service_id: string
  date: string
  start_at: string
  end_at: string
  client_first_name: string
  client_last_name: string
  client_phone: string
  client_email: string
  notes?: string
}
