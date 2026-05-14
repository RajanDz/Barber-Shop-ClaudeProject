import type { Barber } from '@/types'
import Badge from '@/components/ui/Badge'
import { Check } from 'lucide-react'

interface Props {
  barbers: Barber[]
  selected?: string
  onSelect: (id: string) => void
}

export default function StepSelectBarber({ barbers, selected, onSelect }: Props) {
  if (barbers.length === 0) {
    return (
      <div className="text-center py-20">
        <p className="text-muted">Nema dostupnih barbera u ovom trenutku.</p>
        <p className="text-sm text-muted/60 mt-2">Pokušaj ponovo malo kasnije.</p>
      </div>
    )
  }

  return (
    <div>
      <h2 className="font-playfair text-3xl font-bold mb-1.5 tracking-tight">Odaberi barbera</h2>
      <p className="text-muted mb-8 text-sm">Ko će te sređivati danas?</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 stagger">
        {barbers.map((b) => {
          const isSelected = selected === b.id
          return (
            <button
              key={b.id}
              onClick={() => onSelect(b.id)}
              className={`animate-fade-in group text-left p-5 rounded-xl border transition-all duration-200 relative ${
                isSelected
                  ? 'border-accent bg-accent/5 shadow-[0_0_16px_rgba(201,168,76,0.1)]'
                  : 'border-border bg-surface hover:border-accent/40 hover:bg-accent/[0.02]'
              }`}
            >
              {isSelected && (
                <div className="absolute top-3 right-3 w-5 h-5 rounded-full bg-accent flex items-center justify-center">
                  <Check className="w-3 h-3 text-background" strokeWidth={3} />
                </div>
              )}
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-xl overflow-hidden bg-background shrink-0 ring-1 ring-border/50">
                  <img
                    src={
                      b.avatar_url ??
                      (b.role === 'professional'
                        ? 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=200&q=80'
                        : 'https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=200&q=80')
                    }
                    alt={b.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-semibold text-foreground">{b.name}</span>
                    <Badge status={b.role === 'professional' ? 'professional' : 'apprentice'} />
                  </div>
                  {b.role === 'apprentice' && (
                    <span className="text-xs text-accent font-semibold">Besplatno šišanje</span>
                  )}
                  {b.bio && (
                    <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">{b.bio}</p>
                  )}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
