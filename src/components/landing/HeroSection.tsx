import Link from 'next/link'
import { ArrowRight, Scissors } from 'lucide-react'

export default function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">
      {/* Background image */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=1600&q=80"
          alt="Barber salon"
          className="w-full h-full object-cover object-center"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/85 to-background/30" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/20" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-20">
        <div className="max-w-xl">
          {/* Badge */}
          <div className="animate-fade-in inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-accent/25 bg-accent/8 text-accent text-xs font-medium tracking-wide uppercase mb-8">
            <Scissors className="w-3 h-3" />
            Profesionalni barber salon
          </div>

          {/* Heading */}
          <h1 className="animate-fade-in-up font-playfair text-5xl sm:text-6xl lg:text-7xl font-bold leading-[1.08] tracking-tight mb-6" style={{ animationDelay: '80ms' }}>
            Pravi barber.
            <br />
            <em className="not-italic text-accent">Pravi stil.</em>
          </h1>

          {/* Body */}
          <p className="animate-fade-in-up text-muted text-lg leading-relaxed mb-10 max-w-md" style={{ animationDelay: '160ms' }}>
            Luka i Marko su tu da te srede — od klasičnih do modernih stilova.
            Rezerviši online za manje od 2 minute.
          </p>

          {/* CTA */}
          <div className="animate-fade-in-up flex flex-col sm:flex-row gap-3" style={{ animationDelay: '240ms' }}>
            <Link
              href="/booking"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-accent text-background text-base font-semibold rounded-lg hover:bg-accent-hover active:scale-[0.97] transition-all duration-150 shadow-[0_0_24px_rgba(201,168,76,0.25)]"
            >
              Rezerviši termin
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#barberi"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 border border-border text-foreground text-base font-medium rounded-lg hover:border-accent/50 hover:text-accent transition-all duration-150"
            >
              Upoznaj barbere
            </a>
          </div>

          {/* Stats */}
          <div className="animate-fade-in-up flex gap-8 mt-12 pt-8 border-t border-border/50" style={{ animationDelay: '320ms' }}>
            <div>
              <p className="font-playfair text-2xl font-bold text-foreground">2</p>
              <p className="text-xs text-muted mt-0.5">Stručna barbera</p>
            </div>
            <div className="w-px bg-border" />
            <div>
              <p className="font-playfair text-2xl font-bold text-foreground">5+</p>
              <p className="text-xs text-muted mt-0.5">Usluga</p>
            </div>
            <div className="w-px bg-border" />
            <div>
              <p className="font-playfair text-2xl font-bold text-foreground">100%</p>
              <p className="text-xs text-muted mt-0.5">Zadovoljnih klijenata</p>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 animate-bounce opacity-50">
        <div className="w-px h-10 bg-gradient-to-b from-transparent to-accent/80" />
      </div>
    </section>
  )
}
