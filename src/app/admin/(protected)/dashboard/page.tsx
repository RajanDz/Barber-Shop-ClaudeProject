import { format } from 'date-fns'
import { bs } from 'date-fns/locale'
import { Calendar, TrendingUp, Users, Scissors } from 'lucide-react'
import Link from 'next/link'
import Badge from '@/components/ui/Badge'
import { getDashboardStats, getAppointments, getBarbers } from '@/lib/db'
import AppointmentActions from '@/components/admin/AppointmentActions'

export default async function DashboardPage() {
  const [stats, upcoming, barbers] = await Promise.all([
    getDashboardStats(),
    getAppointments({ dateFrom: new Date().toISOString(), limit: 10 }),
    getBarbers(false),
  ])

  const barberMap = Object.fromEntries(barbers.map((b) => [b.id, b.name]))

  const statCards = [
    {
      label: 'Termini danas',
      value: stats.todayCount,
      sub: stats.todayRevenue > 0 ? `${stats.todayRevenue.toFixed(0)} € prihod` : 'Nema prihoda danas',
      icon: Calendar,
      color: 'text-accent',
      bg: 'bg-accent/10',
    },
    {
      label: 'Ova sedmica',
      value: stats.weekCount,
      sub: 'aktivnih termina',
      icon: TrendingUp,
      color: 'text-success',
      bg: 'bg-success/10',
    },
    {
      label: 'Ukupno rezervacija',
      value: stats.totalCount,
      sub: 'svih vremena',
      icon: Users,
      color: 'text-muted',
      bg: 'bg-surface',
    },
  ]

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-playfair text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-muted">
          {format(new Date(), "EEEE, d. MMMM yyyy", { locale: bs })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {statCards.map((s) => (
          <div key={s.label} className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-muted">{s.label}</span>
              <div className={`w-8 h-8 rounded-lg ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-4 h-4 ${s.color}`} />
              </div>
            </div>
            <p className="text-3xl font-bold mb-1">{s.value}</p>
            <p className="text-xs text-muted">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Today by barber */}
      {Object.keys(stats.todayByBarber).length > 0 && (
        <div className="grid grid-cols-2 gap-4 mb-6">
          {Object.entries(stats.todayByBarber).map(([barberId, count]) => (
            <div key={barberId} className="bg-surface border border-border rounded-xl p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0">
                <Scissors className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-xs text-muted">Danas</p>
                <p className="text-sm font-medium">{barberMap[barberId] ?? '—'}: {count} termina</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Upcoming */}
      <div className="bg-surface border border-border rounded-xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-sm">Nadolazeći termini</h2>
          <Link href="/admin/appointments" className="text-xs text-accent hover:underline">
            Vidi sve →
          </Link>
        </div>

        {upcoming.length === 0 ? (
          <p className="text-muted text-sm text-center py-10">Nema nadolazećih termina.</p>
        ) : (
          <div className="divide-y divide-border">
            {upcoming.map((appt) => (
              <div key={appt.id} className="px-5 py-3.5 flex items-center gap-4">
                <div className="shrink-0 text-center w-12">
                  <p className="text-xs text-muted leading-tight">
                    {format(new Date(appt.start_at), 'd MMM', { locale: bs })}
                  </p>
                  <p className="text-sm font-bold">
                    {format(new Date(appt.start_at), 'HH:mm')}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{appt.client_name}</p>
                  <p className="text-xs text-muted truncate">
                    {(appt as any).barber?.name} · {(appt as any).service?.name}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge status={appt.status} />
                  <AppointmentActions appointmentId={appt.id} currentStatus={appt.status} compact />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
