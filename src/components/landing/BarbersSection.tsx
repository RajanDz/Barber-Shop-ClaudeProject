import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import type { Barber } from '@/types'
import Badge from '@/components/ui/Badge'
import FadeIn from '@/components/ui/FadeIn'

function BarberCard({ barber, delay }: { barber: Barber; delay: number }) {
  return (
    <FadeIn delay={delay} direction="up">
      <div className="group relative bg-surface border border-border rounded-2xl overflow-hidden hover:border-accent/40 hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)] hover:-translate-y-1 transition-all duration-400">
        <div className="aspect-[4/5] overflow-hidden bg-background">
          <img
            src={
              barber.avatar_url ??
              (barber.role === 'professional'
                ? 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=600&q=80'
                : 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=600&q=80')
            }
            alt={barber.name}
            className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700 ease-out"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
        </div>

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end justify-between mb-2.5">
            <h3 className="font-playfair text-2xl font-semibold tracking-tight">{barber.name}</h3>
            {barber.role === 'professional' && <Badge status="professional" />}
          </div>
          {barber.bio && (
            <p className="text-sm text-muted leading-relaxed line-clamp-3">{barber.bio}</p>
          )}
        </div>
      </div>
    </FadeIn>
  )
}

export default async function BarbersSection() {
  let barberList: Barber[] = []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('barbers')
      .select('*')
      .eq('is_active', true)
      .order('display_order')
    barberList = data ?? []
  } catch {}

  return (
    <section id="barberi" className="py-28 px-4 sm:px-6 max-w-6xl mx-auto">
      <FadeIn direction="up">
        <div className="mb-16">
          <span className="text-accent text-xs font-semibold tracking-[0.2em] uppercase">Tim</span>
          <h2 className="font-playfair text-4xl sm:text-5xl font-bold mt-3 mb-0 tracking-tight">
            Naši barberi
          </h2>
          <div className="flex items-center gap-3 mt-4">
            <div className="w-10 h-0.5 bg-accent" />
            <p className="text-muted text-sm">Iskustvo i strast u svakom rezu</p>
          </div>
        </div>
      </FadeIn>

      {barberList.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted">Nema dostupnih barbera u ovom trenutku.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-2xl mx-auto md:max-w-none">
            {barberList.map((barber, i) => (
              <BarberCard key={barber.id} barber={barber} delay={i * 100} />
            ))}
          </div>

          <FadeIn delay={200}>
            <div className="mt-12 text-center">
              <Link
                href="/booking"
                className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
              >
                Rezerviši termin
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </FadeIn>
        </>
      )}
    </section>
  )
}
