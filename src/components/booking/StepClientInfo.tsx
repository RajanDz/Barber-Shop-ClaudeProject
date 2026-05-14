'use client'

import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { bs } from 'date-fns/locale'
import { ChevronLeft, User, Phone, Mail, FileText } from 'lucide-react'
import type { Barber, Service, BookingFormData } from '@/types'
import Button from '@/components/ui/Button'

interface Props {
  form: Partial<BookingFormData>
  barbers: Barber[]
  services: Service[]
  onBack: () => void
  onSuccess: (appointmentId: string, clientData: Pick<BookingFormData, 'client_first_name' | 'client_last_name' | 'client_phone' | 'client_email'>) => void
}

interface FormState {
  firstName: string
  lastName: string
  phone: string
  email: string
  notes: string
}

interface FormErrors {
  firstName?: string
  lastName?: string
  phone?: string
  email?: string
}

function validatePhone(phone: string): boolean {
  // Prihvata formate: +387611234567, 061 123 456, 061/123-456, itd.
  return /^[+]?[\d\s\-\/()]{8,15}$/.test(phone.trim())
}

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
}

function inputClass(hasError: boolean) {
  return `w-full bg-surface border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted/50 focus:outline-none transition-colors ${
    hasError ? 'border-danger focus:border-danger' : 'border-border focus:border-accent'
  }`
}

export default function StepClientInfo({ form, barbers, services, onBack, onSuccess }: Props) {
  const [fields, setFields] = useState<FormState>({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    notes: '',
  })
  const [errors, setErrors] = useState<FormErrors>({})
  const [loading, setLoading] = useState(false)
  const [apiError, setApiError] = useState('')

  const barber = barbers.find((b) => b.id === form.barber_id)
  const service = services.find((s) => s.id === form.service_id)

  const set = (key: keyof FormState) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFields((prev) => ({ ...prev, [key]: e.target.value }))
    if (errors[key as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }))
    }
  }

  const validate = (): boolean => {
    const newErrors: FormErrors = {}

    if (fields.firstName.trim().length < 2)
      newErrors.firstName = 'Ime mora imati najmanje 2 karaktera'

    if (fields.lastName.trim().length < 2)
      newErrors.lastName = 'Prezime mora imati najmanje 2 karaktera'

    if (!validatePhone(fields.phone))
      newErrors.phone = 'Unesite ispravan broj telefona (npr. +382 67 123 456)'

    if (fields.email && !validateEmail(fields.email))
      newErrors.email = 'Unesite ispravnu email adresu'

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError('')

    if (!validate()) return

    setLoading(true)

    const res = await fetch('/api/appointments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        barber_id: form.barber_id,
        service_id: form.service_id,
        start_at: form.start_at,
        client_name: `${fields.firstName.trim()} ${fields.lastName.trim()}`,
        client_phone: fields.phone.trim(),
        client_email: fields.email.trim() || null,
        notes: fields.notes.trim() || null,
      }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      if (res.status === 409) {
        setApiError('Ovaj termin je upravo rezervisao neko drugi. Odaberi drugi termin.')
      } else {
        setApiError(data.error ?? 'Greška pri rezervaciji. Pokušaj ponovo.')
      }
      return
    }

    onSuccess(data.appointment.id, {
      client_first_name: fields.firstName.trim(),
      client_last_name: fields.lastName.trim(),
      client_phone: fields.phone.trim(),
      client_email: fields.email.trim(),
    })
  }

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1 text-sm text-muted hover:text-foreground mb-6 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        Natrag
      </button>

      <h2 className="font-playfair text-3xl font-bold mb-2">Tvoji podaci</h2>
      <p className="text-muted mb-8">Posljednji korak — unesite vaše podatke.</p>

      {/* Summary */}
      <div className="bg-surface border border-border rounded-xl p-4 mb-8 space-y-2 text-sm">
        <div className="flex justify-between">
          <span className="text-muted">Barber</span>
          <span className="font-medium">{barber?.name}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted">Usluga</span>
          <span className="font-medium">{service?.name}</span>
        </div>
        {form.start_at && (
          <div className="flex justify-between">
            <span className="text-muted">Termin</span>
            <span className="font-medium">
              {format(parseISO(form.start_at), "d. MMM yyyy 'u' HH:mm", { locale: bs })}
            </span>
          </div>
        )}
        <div className="flex justify-between border-t border-border pt-2">
          <span className="text-muted">Cijena</span>
          <span className={`font-semibold ${service?.is_free ? 'text-accent' : ''}`}>
            {service?.is_free ? 'Besplatno' : `${service?.price.toFixed(0)} €`}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>

        {/* Ime + Prezime */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm text-muted block mb-1.5">Ime *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input
                type="text"
                value={fields.firstName}
                onChange={set('firstName')}
                placeholder="Marko"
                autoComplete="given-name"
                className={inputClass(!!errors.firstName)}
              />
            </div>
            {errors.firstName && (
              <p className="text-xs text-danger mt-1">{errors.firstName}</p>
            )}
          </div>

          <div>
            <label className="text-sm text-muted block mb-1.5">Prezime *</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
              <input
                type="text"
                value={fields.lastName}
                onChange={set('lastName')}
                placeholder="Marković"
                autoComplete="family-name"
                className={inputClass(!!errors.lastName)}
              />
            </div>
            {errors.lastName && (
              <p className="text-xs text-danger mt-1">{errors.lastName}</p>
            )}
          </div>
        </div>

        {/* Telefon */}
        <div>
          <label className="text-sm text-muted block mb-1.5">Broj telefona *</label>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="tel"
              value={fields.phone}
              onChange={set('phone')}
              placeholder="+382 67 123 456"
              autoComplete="tel"
              className={inputClass(!!errors.phone)}
            />
          </div>
          {errors.phone && (
            <p className="text-xs text-danger mt-1">{errors.phone}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="text-sm text-muted block mb-1.5">
            Email <span className="text-muted/60">(opcionalno)</span>
          </label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted pointer-events-none" />
            <input
              type="email"
              value={fields.email}
              onChange={set('email')}
              placeholder="email@primjer.com"
              autoComplete="email"
              className={inputClass(!!errors.email)}
            />
          </div>
          {errors.email && (
            <p className="text-xs text-danger mt-1">{errors.email}</p>
          )}
        </div>

        {/* Napomena */}
        <div>
          <label className="text-sm text-muted block mb-1.5">
            Napomena <span className="text-muted/60">(opcionalno)</span>
          </label>
          <div className="relative">
            <FileText className="absolute left-3 top-3 w-4 h-4 text-muted pointer-events-none" />
            <textarea
              rows={3}
              value={fields.notes}
              onChange={set('notes')}
              placeholder="Posebne želje, stil, ..."
              className="w-full bg-surface border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm text-foreground placeholder:text-muted/50 focus:outline-none focus:border-accent transition-colors resize-none"
            />
          </div>
        </div>

        {apiError && (
          <div className="text-sm text-danger bg-danger/10 border border-danger/20 rounded-lg px-4 py-3">
            {apiError}
          </div>
        )}

        <Button type="submit" size="lg" loading={loading} className="w-full mt-2">
          Potvrdi rezervaciju
        </Button>
      </form>
    </div>
  )
}
