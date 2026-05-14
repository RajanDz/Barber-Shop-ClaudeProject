'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import type { Barber, Service, BookingFormData } from '@/types'
import StepSelectBarber from './StepSelectBarber'
import StepSelectService from './StepSelectService'
import StepSelectDateTime from './StepSelectDateTime'
import StepClientInfo from './StepClientInfo'
import BookingSuccess from './BookingSuccess'

interface Props {
  barbers: Barber[]
  services: Service[]
}

export type WizardStep = 1 | 2 | 3 | 4

const STEPS = [
  { label: 'Barber', short: '1' },
  { label: 'Usluga', short: '2' },
  { label: 'Termin', short: '3' },
  { label: 'Podaci', short: '4' },
]

export default function BookingWizard({ barbers, services }: Props) {
  const [step, setStep] = useState<WizardStep>(1)
  const [form, setForm] = useState<Partial<BookingFormData>>({})
  const [success, setSuccess] = useState(false)
  const [appointmentId, setAppointmentId] = useState<string | null>(null)

  const update = (data: Partial<BookingFormData>) =>
    setForm((prev) => ({ ...prev, ...data }))

  if (success) {
    return (
      <BookingSuccess
        form={form as BookingFormData}
        barbers={barbers}
        services={services}
        appointmentId={appointmentId!}
      />
    )
  }

  return (
    <div className="min-h-screen bg-background pt-20 pb-28 md:pb-12 px-4 sm:px-6">
      <div className="max-w-xl mx-auto">
        {/* Progress stepper */}
        <div className="mb-12">
          <div className="flex items-center">
            {STEPS.map((s, i) => {
              const stepNum = (i + 1) as WizardStep
              const done = step > stepNum
              const active = step === stepNum

              return (
                <div key={s.label} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold transition-all duration-300 ${
                        done
                          ? 'bg-accent text-background'
                          : active
                          ? 'bg-accent/15 text-accent ring-2 ring-accent/50'
                          : 'bg-surface text-muted/40 ring-1 ring-border'
                      }`}
                    >
                      {done ? <Check className="w-3.5 h-3.5" strokeWidth={3} /> : stepNum}
                    </div>
                    <span
                      className={`text-[10px] font-medium tracking-wide uppercase hidden sm:block transition-colors ${
                        active ? 'text-accent' : done ? 'text-muted/60' : 'text-muted/30'
                      }`}
                    >
                      {s.label}
                    </span>
                  </div>
                  {i < STEPS.length - 1 && (
                    <div className="flex-1 mx-2 mb-5 sm:mb-0 relative h-px overflow-hidden">
                      <div className="absolute inset-0 bg-border" />
                      <div
                        className="absolute inset-0 bg-accent transition-transform duration-500 origin-left"
                        style={{ transform: `scaleX(${done ? 1 : 0})` }}
                      />
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Step content — key forces re-mount = fade-in animation */}
        <div key={step} className="animate-fade-in-up">
          {step === 1 && (
            <StepSelectBarber
              barbers={barbers}
              selected={form.barber_id}
              onSelect={(barber_id) => {
                update({ barber_id, service_id: undefined, start_at: undefined, end_at: undefined })
                setStep(2)
              }}
            />
          )}
          {step === 2 && (
            <StepSelectService
              services={services.filter((s) => s.barber_id === form.barber_id && s.is_active)}
              selected={form.service_id}
              onSelect={(service_id) => {
                update({ service_id, start_at: undefined, end_at: undefined })
                setStep(3)
              }}
              onBack={() => setStep(1)}
            />
          )}
          {step === 3 && (
            <StepSelectDateTime
              barberId={form.barber_id!}
              service={services.find((s) => s.id === form.service_id)!}
              selected={form.start_at}
              onSelect={(start_at, end_at) => {
                update({ start_at, end_at })
                setStep(4)
              }}
              onBack={() => setStep(2)}
            />
          )}
          {step === 4 && (
            <StepClientInfo
              form={form}
              barbers={barbers}
              services={services}
              onBack={() => setStep(3)}
              onSuccess={(id, clientData) => {
                update(clientData)
                setAppointmentId(id)
                setSuccess(true)
              }}
            />
          )}
        </div>
      </div>
    </div>
  )
}
