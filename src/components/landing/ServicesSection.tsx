'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Clock, ArrowRight } from 'lucide-react'
import type { Barber, Service } from '@/types'
import FadeIn from '@/components/ui/FadeIn'

interface Props {
  barbers: Barber[]
  services: Service[]
}

function formatPrice(price: number, isFree: boolean) {
  if (isFree) return 'Besplatno'
  return `${price.toFixed(0)} €`
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}min` : `${h}h`
}

export default function ServicesSection({ barbers, services }: Props) {
  const [activeBarber, setActiveBarber] = useState<string>(barbers[0]?.id ?? '')

  const filtered = services.filter((s) => s.barber_id === activeBarber && s.is_active)
  const currentBarber = barbers.find((b) => b.id === activeBarber)

  return (
    <section id="usluge" className="py-28 bg-surface border-y border-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">

        <FadeIn direction="up">
          <div className="mb-16">
            <span className="text-accent text-xs font-semibold tracking-[0.2em] uppercase">Cjenovnik</span>
            <h2 className="font-playfair text-4xl sm:text-5xl font-bold mt-3 tracking-tight">
              Usluge
            </h2>
            <div className="flex items-center gap-3 mt-4">
              <div className="w-10 h-0.5 bg-accent" />
              <p className="text-muted text-sm">Transparentne cijene bez iznenađenja</p>
            </div>
          </div>
        </FadeIn>

        <FadeIn direction="up" delay={60}>
          <div className="flex gap-1 mb-10 bg-background rounded-xl p-1 w-fit">
            {barbers.map((b) => (
              <button
                key={b.id}
                onClick={() => setActiveBarber(b.id)}
                className={`px-5 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                  activeBarber === b.id
                    ? 'bg-surface text-foreground shadow-sm'
                    : 'text-muted hover:text-foreground'
                }`}
              >
                {b.name}
              </button>
            ))}
          </div>
        </FadeIn>


        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-14">
          {filtered.map((service, i) => (
            <FadeIn key={service.id} direction="up" delay={i * 80}>
              <div className="group h-full bg-background border border-border rounded-xl p-6 hover:border-accent/30 hover:-translate-y-0.5 hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)] transition-all duration-300 cursor-default">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="font-semibold text-foreground leading-snug pr-3">{service.name}</h3>
                  <span className={`text-sm font-bold shrink-0 tabular-nums ${service.is_free ? 'text-accent' : 'text-foreground'}`}>
                    {formatPrice(service.price, service.is_free)}
                  </span>
                </div>

                {service.description && (
                  <p className="text-sm text-muted leading-relaxed mb-4">{service.description}</p>
                )}

                <div className="flex items-center gap-1.5 text-xs text-muted mt-auto pt-3 border-t border-border/50">
                  <Clock className="w-3.5 h-3.5 text-accent/60" />
                  <span>{formatDuration(service.duration_minutes)}</span>
                </div>
              </div>
            </FadeIn>
          ))}

          {filtered.length === 0 && (
            <div className="col-span-full text-center py-16 text-muted">
              <p className="text-base">Nema dostupnih usluga.</p>
            </div>
          )}
        </div>

        <FadeIn direction="up" delay={100}>
          <div className="text-center">
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-8 py-3.5 bg-accent text-background text-sm font-semibold rounded-lg hover:bg-accent-hover active:scale-[0.97] transition-all duration-150 shadow-[0_0_24px_rgba(201,168,76,0.2)]"
            >
              Rezerviši termin
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeIn>

      </div>
    </section>
  )
}
