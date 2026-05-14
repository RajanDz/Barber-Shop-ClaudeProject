import { getAppointments, getBarbers } from '@/lib/db'
import AppointmentsClient from '@/components/admin/AppointmentsClient'
import type { AppointmentStatus } from '@/types'

interface Props {
  searchParams: Promise<{ status?: string; barber?: string }>
}

export default async function AppointmentsPage({ searchParams }: Props) {
  const params = await searchParams
  const statusFilter = (params.status as AppointmentStatus | 'all') ?? 'all'
  const barberFilter = params.barber ?? ''

  const [appointments, barbers] = await Promise.all([
    getAppointments({
      status: statusFilter !== 'all' ? statusFilter : undefined,
      barberId: barberFilter || undefined,
      limit: 200,
    }),
    getBarbers(false),
  ])

  return (
    <AppointmentsClient
      appointments={appointments}
      barbers={barbers}
      activeStatus={statusFilter}
      activeBarber={barberFilter}
    />
  )
}
