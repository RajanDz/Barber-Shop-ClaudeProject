'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Trash2, Eye, EyeOff } from 'lucide-react'
import { clientAddGalleryImage, clientUpdateGalleryImage, clientDeleteGalleryImage } from '@/lib/db.client'
import { useToast } from '@/components/ui/Toast'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { GalleryImage } from '@/types'
import Button from '@/components/ui/Button'

export default function GalleryManager({ images }: { images: GalleryImage[] }) {
  const router = useRouter()
  const { success, error } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [url, setUrl] = useState('')
  const [altText, setAltText] = useState('')
  const [loading, setLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)

  const handleAdd = async () => {
    if (!url.trim()) { error('URL slike je obavezan.'); return }
    setLoading(true)
    try {
      const maxOrder = images.reduce((max, img) => Math.max(max, img.display_order), 0)
      await clientAddGalleryImage({ url: url.trim(), alt_text: altText.trim() || null, display_order: maxOrder + 1 })
      success('Slika dodana.')
      setUrl('')
      setAltText('')
      setShowForm(false)
      router.refresh()
    } catch { error('Greška pri dodavanju slike.') }
    finally { setLoading(false) }
  }

  const toggleActive = async (img: GalleryImage) => {
    try {
      await clientUpdateGalleryImage(img.id, { is_active: !img.is_active })
      success(img.is_active ? 'Slika skrivena.' : 'Slika prikazana.')
      router.refresh()
    } catch { error('Greška.') }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await clientDeleteGalleryImage(deleteTarget)
      success('Slika obrisana.')
      setDeleteTarget(null)
      router.refresh()
    } catch { error('Greška pri brisanju.') }
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Dodaj sliku
        </Button>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Obriši sliku?"
        description="Slika će biti trajno obrisana iz galerije."
        confirmLabel="Obriši"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md">
            <h2 className="font-playfair text-xl font-bold mb-5">Dodaj sliku</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted block mb-1.5">URL slike *</label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>
              <div>
                <label className="text-sm text-muted block mb-1.5">Alt tekst</label>
                <input
                  type="text"
                  value={altText}
                  onChange={(e) => setAltText(e.target.value)}
                  placeholder="Opis slike"
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>
              {url && (
                <img src={url} alt="preview" className="w-full h-40 object-cover rounded-lg" />
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <Button onClick={handleAdd} loading={loading} className="flex-1">Dodaj</Button>
              <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">Odustani</Button>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {images.map((img) => (
          <div
            key={img.id}
            className={`relative group rounded-xl overflow-hidden border border-border ${!img.is_active ? 'opacity-40' : ''}`}
          >
            <img
              src={img.url}
              alt={img.alt_text ?? ''}
              className="w-full aspect-square object-cover"
            />
            <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <button
                onClick={() => toggleActive(img)}
                className="p-2 rounded-lg bg-surface text-muted hover:text-foreground transition-colors"
              >
                {img.is_active ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
              <button
                onClick={() => setDeleteTarget(img.id)}
                className="p-2 rounded-lg bg-surface text-muted hover:text-danger transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
        {images.length === 0 && (
          <p className="col-span-full text-muted text-sm text-center py-12">
            Nema slika u galeriji.
          </p>
        )}
      </div>
    </div>
  )
}
