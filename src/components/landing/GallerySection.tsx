import { createClient } from '@/lib/supabase/server'
import type { GalleryImage } from '@/types'
import { ImageOff } from 'lucide-react'
import FadeIn from '@/components/ui/FadeIn'

export default async function GallerySection() {
  let images: GalleryImage[] = []
  try {
    const supabase = await createClient()
    const { data } = await supabase
      .from('gallery_images')
      .select('*')
      .eq('is_active', true)
      .order('display_order')
    images = data ?? []
  } catch {}

  return (
    <section id="galerija" className="py-28 px-4 sm:px-6 max-w-6xl mx-auto">
      <FadeIn direction="up">
        <div className="mb-16">
          <span className="text-accent text-xs font-semibold tracking-[0.2em] uppercase">Radovi</span>
          <h2 className="font-playfair text-4xl sm:text-5xl font-bold mt-3 tracking-tight">
            Galerija
          </h2>
          <div className="flex items-center gap-3 mt-4">
            <div className="w-10 h-0.5 bg-accent" />
            <p className="text-muted text-sm">Svaki rez govori sam za sebe</p>
          </div>
        </div>
      </FadeIn>

      {images.length === 0 ? (
        <FadeIn direction="up" delay={60}>
          <div className="flex flex-col items-center justify-center py-24 text-muted">
            <div className="w-16 h-16 rounded-full bg-surface border border-border flex items-center justify-center mb-4">
              <ImageOff className="w-7 h-7 text-muted/50" />
            </div>
            <p className="text-sm">Galerija još nije popunjena.</p>
            <p className="text-xs text-muted/60 mt-1">Dodaj slike u admin panelu.</p>
          </div>
        </FadeIn>
      ) : (
        <div className="columns-2 sm:columns-3 gap-3 space-y-3">
          {images.map((img, i) => (
            <FadeIn key={img.id} direction="up" delay={i * 60} className="break-inside-avoid">
              <div className="overflow-hidden rounded-xl border border-border hover:border-accent/40 hover:shadow-[0_4px_24px_rgba(0,0,0,0.4)] transition-all duration-400 group">
                <img
                  src={img.url}
                  alt={img.alt_text ?? 'Barber rad'}
                  className="w-full h-auto object-cover group-hover:scale-[1.04] transition-transform duration-600 ease-out"
                  loading="lazy"
                />
              </div>
            </FadeIn>
          ))}
        </div>
      )}
    </section>
  )
}
