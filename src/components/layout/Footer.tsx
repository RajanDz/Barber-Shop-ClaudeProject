import { Scissors, Phone, Clock, MapPin } from 'lucide-react'

const CURRENT_YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-12">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-7 h-7 rounded-md bg-accent/10 flex items-center justify-center">
                <Scissors className="w-3.5 h-3.5 text-accent" />
              </div>
              <span className="font-playfair text-lg font-semibold">Barber Shop</span>
            </div>
            <p className="text-sm text-muted leading-relaxed mb-5">
              Profesionalni barber salon. Preciznost, stil i iskustvo u svakom šišanju.
            </p>
            <a
              href="#"
              className="inline-flex items-center gap-2 text-sm text-muted hover:text-accent transition-colors"
              aria-label="Instagram"
            >
                @barbershop
            </a>
          </div>

          {/* Radno vrijeme */}
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-5 flex items-center gap-2 uppercase tracking-widest">
              <Clock className="w-3.5 h-3.5 text-accent" />
              Radno vrijeme
            </h3>
            <ul className="space-y-2 text-sm text-muted">
              <li className="flex justify-between">
                <span>Ponedjeljak – Petak</span>
                <span className="text-foreground/80 tabular-nums">09:00 – 18:00</span>
              </li>
              <li className="flex justify-between">
                <span>Subota</span>
                <span className="text-foreground/80 tabular-nums">09:00 – 18:00</span>
              </li>
              <li className="flex justify-between">
                <span>Nedjelja</span>
                <span className="text-danger font-medium">Zatvoreno</span>
              </li>
            </ul>
          </div>

          {/* Kontakt */}
          <div>
            <h3 className="text-xs font-semibold text-foreground mb-5 flex items-center gap-2 uppercase tracking-widest">
              <Phone className="w-3.5 h-3.5 text-accent" />
              Kontakt
            </h3>
            <ul className="space-y-3 text-sm text-muted">
              <li>
                <a href="tel:+38200000000" className="flex items-center gap-2.5 hover:text-accent transition-colors">
                  <Phone className="w-3.5 h-3.5 shrink-0" />
                  <span>+382 00 000 000</span>
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>Ulica i broj, Grad</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 border-t border-border flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-muted/60">
          <span>© {CURRENT_YEAR} Barber Shop. Sva prava zadržana.</span>
          <a href="/admin/login" className="hover:text-muted transition-colors">Admin</a>
        </div>
      </div>
    </footer>
  )
}
