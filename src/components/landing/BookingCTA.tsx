import Link from 'next/link'
import { ArrowRight, Clock } from 'lucide-react'
import FadeIn from '@/components/ui/FadeIn'

export default function BookingCTA() {
  return (
    <>
      <section className="py-28 bg-surface border-t border-border relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-accent/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <FadeIn direction="up">
            <span className="text-accent text-xs font-semibold tracking-[0.2em] uppercase">Rezervacija</span>
            <h2 className="font-playfair text-4xl sm:text-5xl font-bold mt-3 mb-5 tracking-tight">
              Spreman si?
            </h2>
          </FadeIn>

          <FadeIn direction="up" delay={80}>
            <p className="text-muted text-lg mb-3 max-w-md mx-auto leading-relaxed">
              Odaberi barbera, uslugu i termin koji ti odgovara.
            </p>
            <div className="flex items-center justify-center gap-1.5 text-sm text-muted/70 mb-10">
              <Clock className="w-3.5 h-3.5" />
              <span>Cijeli proces traje manje od 2 minute</span>
            </div>
          </FadeIn>

          <FadeIn direction="up" delay={160}>
            <Link
              href="/booking"
              className="inline-flex items-center gap-2 px-8 py-4 bg-accent text-background text-base font-semibold rounded-lg hover:bg-accent-hover active:scale-[0.97] transition-all duration-150 shadow-[0_0_32px_rgba(201,168,76,0.3)]"
            >
              Rezerviši online
              <ArrowRight className="w-4 h-4" />
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* Sticky mobile CTA */}
      <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden">
        <div className="bg-background/97 backdrop-blur-md border-t border-border px-4 py-3">
          <Link
            href="/booking"
            className="flex items-center justify-center gap-2 w-full h-12 bg-accent text-background text-sm font-semibold rounded-lg hover:bg-accent-hover transition-colors"
          >
            Rezerviši termin
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  )
}
