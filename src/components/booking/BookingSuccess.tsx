import { format, parseISO } from 'date-fns'
import { bs } from 'date-fns/locale'
import { CheckCircle2, Calendar, User, Scissors, Phone, Mail, ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import type { Barber, Service, BookingFormData } from '@/types'

interface Props {
  form: BookingFormData
  barbers: Barber[]
  services: Service[]
  appointmentId: string
}

export default function BookingSuccess({ form, barbers, services }: Props) {
  const barber = barbers.find((b) => b.id === form.barber_id)
  const service = services.find((s) => s.id === form.service_id)

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full animate-scale-in">
        {/* Success icon */}
        <div className="flex justify-center mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-success/10 border-2 border-success/25 flex items-center justify-center">
              <CheckCircle2 className="w-12 h-12 text-success" strokeWidth={1.5} />
            </div>
            {/* Pulse ring */}
            <div className="absolute inset-0 rounded-full bg-success/5 animate-ping" style={{ animationDuration: '2s', animationIterationCount: 2 }} />
          </div>
        </div>

        <div className="text-center mb-8">
          <h1 className="font-playfair text-3xl font-bold mb-3 tracking-tight">
            Rezervacija potvrđena!
          </h1>
          <p className="text-muted text-sm leading-relaxed max-w-xs mx-auto">
            Vidimo se uskoro, <span className="text-foreground font-medium">{form.client_first_name}</span>.
            Ako trebaš promijeniti termin, kontaktiraj nas direktno.
          </p>
        </div>

        {/* Details card */}
        <div className="bg-surface border border-border rounded-2xl overflow-hidden mb-6">
          {/* Accent top bar */}
          <div className="h-1 bg-gradient-to-r from-accent/60 via-accent to-accent/60" />

          <div className="p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-[11px] text-muted uppercase tracking-wider font-medium">Klijent</p>
                <p className="text-sm font-semibold mt-0.5">
                  {form.client_first_name} {form.client_last_name}
                </p>
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <Scissors className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-[11px] text-muted uppercase tracking-wider font-medium">Barber & Usluga</p>
                <p className="text-sm font-semibold mt-0.5">
                  {barber?.name}
                </p>
                <p className="text-xs text-muted">{service?.name}</p>
              </div>
            </div>

            <div className="h-px bg-border" />

            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center shrink-0 mt-0.5">
                <Calendar className="w-4 h-4 text-accent" />
              </div>
              <div>
                <p className="text-[11px] text-muted uppercase tracking-wider font-medium">Termin</p>
                <p className="text-sm font-semibold mt-0.5 capitalize">
                  {format(parseISO(form.start_at), "EEEE, d. MMMM yyyy", { locale: bs })}
                </p>
                <p className="text-xs text-muted">
                  u {format(parseISO(form.start_at), "HH:mm")}
                </p>
              </div>
            </div>

            {(form.client_phone || form.client_email) && (
              <>
                <div className="h-px bg-border" />
                <div className="space-y-2">
                  {form.client_phone && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-3.5 h-3.5 text-muted shrink-0" />
                      <span className="text-muted">{form.client_phone}</span>
                    </div>
                  )}
                  {form.client_email && (
                    <div className="flex items-center gap-2 text-sm">
                      <Mail className="w-3.5 h-3.5 text-muted shrink-0" />
                      <span className="text-muted">{form.client_email}</span>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="h-px bg-border" />

            <div className="flex justify-between items-center">
              <span className="text-sm text-muted">Cijena</span>
              <span className={`text-base font-bold tabular-nums ${service?.is_free ? 'text-accent' : 'text-foreground'}`}>
                {service?.is_free ? 'Besplatno' : `${service?.price.toFixed(0)} €`}
              </span>
            </div>
          </div>
        </div>

        <Link
          href="/"
          className="flex items-center justify-center gap-2 w-full h-11 border border-border text-sm text-muted hover:text-foreground hover:border-accent/40 rounded-lg transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          Povratak na početnu
        </Link>
      </div>
    </div>
  )
}
