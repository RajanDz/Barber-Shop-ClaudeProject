'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { bs } from 'date-fns/locale'
import { Plus, Phone, Mail, StickyNote } from 'lucide-react'
import type { Barber, AppointmentStatus, Service } from '@/types'
import type { AppointmentWithRelations } from '@/lib/db'
import { clientCreateAppointment } from '@/lib/db.client'
import Badge from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import AppointmentActions from './AppointmentActions'
import { useToast } from '@/components/ui/Toast'
import { createClient } from '@/lib/supabase/client'

const STATUS_TABS: { value: AppointmentStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'Sve' },
  { value: 'confirmed', label: 'Potvrđene' },
  { value: 'completed', label: 'Završene' },
  { value: 'cancelled', label: 'Otkazane' },
]

interface Props {
  appointments: AppointmentWithRelations[]
  barbers: Barber[]
  activeStatus: AppointmentStatus | 'all'
  activeBarber: string
}

interface ManualForm {
  barber_id: string
  service_id: string
  date: string
  time: string
  client_name: string
  client_phone: string
  client_email: string
  notes: string
}

export default function AppointmentsClient({ appointments, barbers, activeStatus, activeBarber }: Props) {
  const router = useRouter()
  const { success, error } = useToast()
  const [isPending, startTransition] = useTransition()
  const [showCreate, setShowCreate] = useState(false)
  const [services, setServices] = useState<Service[]>([])
  const [creating, setCreating] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [form, setForm] = useState<ManualForm>({
    barber_id: barbers[0]?.id ?? '',
    service_id: '',
    date: format(new Date(), 'yyyy-MM-dd'),
    time: '09:00',
    client_name: '',
    client_phone: '',
    client_email: '',
    notes: '',
  })

  const setFilter = (key: string, value: string) => {
    startTransition(() => {
      const params = new URLSearchParams(window.location.search)
      if (value) params.set(key, value)
      else params.delete(key)
      router.push(`/admin/appointments?${params.toString()}`)
    })
  }

  const loadServices = async (barberId: string) => {
    const supabase = createClient()
    const { data } = await supabase
      .from('services')
      .select('*')
      .eq('barber_id', barberId)
      .eq('is_active', true)
      .order('display_order')
    setServices(data ?? [])
    setForm((f) => ({ ...f, barber_id: barberId, service_id: data?.[0]?.id ?? '' }))
  }

  const openCreate = async () => {
    await loadServices(form.barber_id)
    setShowCreate(true)
  }

  const handleCreate = async () => {
    if (!form.barber_id || !form.service_id || !form.date || !form.time || !form.client_name || !form.client_phone) {
      error('Popuni sva obavezna polja.')
      return
    }
    setCreating(true)
    try {
      await clientCreateAppointment({
        barber_id: form.barber_id,
        service_id: form.service_id,
        start_at: `${form.date}T${form.time}:00`,
        client_name: form.client_name,
        client_phone: form.client_phone,
        client_email: form.client_email || null,
        notes: form.notes || null,
      })
      success('Rezervacija kreirana.')
      setShowCreate(false)
      router.refresh()
    } catch (e: any) {
      error(e.message ?? 'Greška pri kreiranju rezervacije.')
    } finally {
      setCreating(false)
    }
  }

  const input = 'w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent'
  const label = 'text-sm text-muted block mb-1.5'

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-playfair text-2xl font-bold">Rezervacije</h1>
        <Button size="sm" onClick={openCreate}>
          <Plus className="w-4 h-4" />
          Nova rezervacija
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        {/* Status tabs */}
        <div className="flex gap-1 bg-surface border border-border rounded-lg p-1">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.value}
              onClick={() => setFilter('status', tab.value === 'all' ? '' : tab.value)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                activeStatus === tab.value
                  ? 'bg-accent text-background'
                  : 'text-muted hover:text-foreground'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Barber filter */}
        <select
          value={activeBarber}
          onChange={(e) => setFilter('barber', e.target.value)}
          className="bg-surface border border-border rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-accent"
        >
          <option value="">Svi barberi</option>
          {barbers.map((b) => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>
      </div>

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <h2 className="font-playfair text-xl font-bold mb-5">Nova rezervacija</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={label}>Barber *</label>
                  <select
                    value={form.barber_id}
                    onChange={(e) => loadServices(e.target.value)}
                    className={input}
                  >
                    {barbers.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label}>Usluga *</label>
                  <select
                    value={form.service_id}
                    onChange={(e) => setForm((f) => ({ ...f, service_id: e.target.value }))}
                    className={input}
                  >
                    <option value="">Odaberi...</option>
                    {services.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} ({s.duration_minutes} min)
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={label}>Datum *</label>
                  <input type="date" value={form.date}
                    onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
                    className={input} />
                </div>
                <div>
                  <label className={label}>Vrijeme *</label>
                  <input type="time" value={form.time}
                    onChange={(e) => setForm((f) => ({ ...f, time: e.target.value }))}
                    className={input} />
                </div>
              </div>
              <div>
                <label className={label}>Ime i prezime klijenta *</label>
                <input type="text" value={form.client_name}
                  onChange={(e) => setForm((f) => ({ ...f, client_name: e.target.value }))}
                  placeholder="Marko Marković" className={input} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={label}>Telefon *</label>
                  <input type="tel" value={form.client_phone}
                    onChange={(e) => setForm((f) => ({ ...f, client_phone: e.target.value }))}
                    placeholder="+382 67 ..." className={input} />
                </div>
                <div>
                  <label className={label}>Email</label>
                  <input type="email" value={form.client_email}
                    onChange={(e) => setForm((f) => ({ ...f, client_email: e.target.value }))}
                    placeholder="email@..." className={input} />
                </div>
              </div>
              <div>
                <label className={label}>Napomena</label>
                <textarea rows={2} value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  className={`${input} resize-none`} />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button onClick={handleCreate} loading={creating} className="flex-1">Kreiraj</Button>
              <Button variant="secondary" onClick={() => setShowCreate(false)} className="flex-1">Odustani</Button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="bg-surface border border-border rounded-xl overflow-hidden">
        <div className="hidden sm:grid grid-cols-[1fr_130px_1fr_100px_80px] gap-4 px-5 py-3 border-b border-border text-xs text-muted font-medium uppercase tracking-wider">
          <span>Klijent</span>
          <span>Termin</span>
          <span>Barber / Usluga</span>
          <span>Status</span>
          <span>Akcije</span>
        </div>

        {appointments.length === 0 ? (
          <p className="text-muted text-sm text-center py-12">
            {isPending ? 'Učitavanje...' : 'Nema rezervacija.'}
          </p>
        ) : (
          <div className="divide-y divide-border">
            {appointments.map((appt) => (
              <div key={appt.id}>
                <div
                  className="px-5 py-3.5 flex flex-col sm:grid sm:grid-cols-[1fr_130px_1fr_100px_80px] sm:items-center gap-3 cursor-pointer hover:bg-background/40 transition-colors"
                  onClick={() => setExpanded(expanded === appt.id ? null : appt.id)}
                >
                  <div>
                    <p className="text-sm font-medium">{appt.client_name}</p>
                    <p className="text-xs text-muted">{appt.client_phone}</p>
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      {format(new Date(appt.start_at), 'HH:mm')} – {format(new Date(appt.end_at), 'HH:mm')}
                    </p>
                    <p className="text-xs text-muted">
                      {format(new Date(appt.start_at), 'd. MMM yyyy', { locale: bs })}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm">{(appt as any).barber?.name}</p>
                    <p className="text-xs text-muted">{(appt as any).service?.name}</p>
                  </div>
                  <Badge status={appt.status} />
                  <AppointmentActions
                    appointmentId={appt.id}
                    currentStatus={appt.status}
                  />
                </div>

                {/* Expanded detail */}
                {expanded === appt.id && (
                  <div className="px-5 pb-4 pt-1 bg-background/30 border-t border-border grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    {appt.client_phone && (
                      <div className="flex items-center gap-2 text-muted">
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{appt.client_phone}</span>
                      </div>
                    )}
                    {appt.client_email && (
                      <div className="flex items-center gap-2 text-muted">
                        <Mail className="w-3.5 h-3.5 shrink-0" />
                        <span>{appt.client_email}</span>
                      </div>
                    )}
                    {appt.notes && (
                      <div className="flex items-start gap-2 text-muted sm:col-span-3">
                        <StickyNote className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                        <span>{appt.notes}</span>
                      </div>
                    )}
                    <div className="text-muted/60 sm:col-span-3">
                      Kreirano: {format(new Date(appt.created_at), "d. MMM yyyy 'u' HH:mm", { locale: bs })}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <p className="text-xs text-muted mt-3 text-right">{appointments.length} rezervacija</p>
    </div>
  )
}
