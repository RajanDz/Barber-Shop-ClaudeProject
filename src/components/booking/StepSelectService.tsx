import type { Service } from '@/types'
import { Clock, ChevronLeft, Check, PackageOpen } from 'lucide-react'

interface Props {
  services: Service[]
  selected?: string
  onSelect: (id: string) => void
  onBack: () => void
}

function formatDuration(minutes: number) {
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m > 0 ? `${h}h ${m}min` : `${h}h`
}

export default function StepSelectService({ services, selected, onSelect, onBack }: Props) {
  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-7 transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Natrag
      </button>

      <h2 className="font-playfair text-3xl font-bold mb-1.5 tracking-tight">Odaberi uslugu</h2>
      <p className="text-muted mb-8 text-sm">Šta želiš danas?</p>

      {services.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted">
          <div className="w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center mb-4">
            <PackageOpen className="w-6 h-6 text-muted/50" />
          </div>
          <p className="text-sm font-medium">Nema dostupnih usluga</p>
          <p className="text-xs text-muted/60 mt-1">Odaberi drugog barbera.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5 stagger">
          {services.map((s) => {
            const isSelected = selected === s.id
            return (
              <button
                key={s.id}
                onClick={() => onSelect(s.id)}
                className={`animate-fade-in text-left p-5 rounded-xl border transition-all duration-200 relative group ${
                  isSelected
                    ? 'border-accent bg-accent/5 shadow-[0_0_16px_rgba(201,168,76,0.08)]'
                    : 'border-border bg-surface hover:border-accent/40 hover:bg-accent/[0.02]'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-4 right-4 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                    <Check className="w-3 h-3 text-background" strokeWidth={3} />
                  </div>
                )}
                <div className="flex justify-between items-start pr-8">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-foreground mb-1 leading-snug">{s.name}</h3>
                    {s.description && (
                      <p className="text-sm text-muted leading-relaxed">{s.description}</p>
                    )}
                    <div className="flex items-center gap-1.5 text-xs text-muted mt-2.5">
                      <Clock className="w-3.5 h-3.5 text-accent/60" />
                      <span>{formatDuration(s.duration_minutes)}</span>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-bold ml-4 shrink-0 tabular-nums ${
                      s.is_free ? 'text-accent' : 'text-foreground'
                    }`}
                  >
                    {s.is_free ? 'Besplatno' : `${s.price.toFixed(0)} €`}
                  </span>
                </div>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
