'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Plus, Pencil, Trash2, Eye, EyeOff } from 'lucide-react'
import { clientCreateService, clientUpdateService, clientDeleteService } from '@/lib/db.client'
import { useToast } from '@/components/ui/Toast'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { Barber, Service } from '@/types'
import Button from '@/components/ui/Button'

interface Props {
  barbers: Barber[]
  services: Service[]
}

const EMPTY_FORM = {
  barber_id: '',
  name: '',
  description: '',
  duration_minutes: 30,
  price: 0,
  is_free: false,
}

export default function ServicesManager({ barbers, services }: Props) {
  const router = useRouter()
  const { success, error } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState<Service | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const openNew = () => {
    setEditing(null)
    setForm({ ...EMPTY_FORM, barber_id: barbers[0]?.id ?? '' })
    setShowForm(true)
  }

  const openEdit = (s: Service) => {
    setEditing(s)
    setForm({
      barber_id: s.barber_id,
      name: s.name,
      description: s.description ?? '',
      duration_minutes: s.duration_minutes,
      price: s.price,
      is_free: s.is_free,
    })
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.barber_id || !form.name.trim()) {
      error('Naziv usluge je obavezan.')
      return
    }
    setLoading(true)
    try {
      if (editing) {
        await clientUpdateService(editing.id, form)
        success('Usluga ažurirana.')
      } else {
        await clientCreateService({ ...form, is_active: true, display_order: 0 } as any)
        success('Usluga dodana.')
      }
      setShowForm(false)
      router.refresh()
    } catch {
      error('Greška pri snimanju usluge.')
    } finally {
      setLoading(false)
    }
  }

  const toggleActive = async (s: Service) => {
    try {
      await clientUpdateService(s.id, { is_active: !s.is_active })
      success(s.is_active ? 'Usluga deaktivirana.' : 'Usluga aktivirana.')
      router.refresh()
    } catch {
      error('Greška.')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await clientDeleteService(deleteTarget.id)
      success('Usluga obrisana.')
      setDeleteTarget(null)
      router.refresh()
    } catch {
      error('Greška pri brisanju. Usluga možda ima rezervacije.')
    } finally {
      setDeleting(false)
    }
  }

  const grouped = barbers.map((b) => ({
    barber: b,
    services: services.filter((s) => s.barber_id === b.id),
  }))

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Button size="sm" onClick={openNew}>
          <Plus className="w-4 h-4" />
          Nova usluga
        </Button>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Obriši uslugu?"
        description={`"${deleteTarget?.name}" će biti trajno obrisana.`}
        confirmLabel="Obriši"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md">
            <h2 className="font-playfair text-xl font-bold mb-5">
              {editing ? 'Uredi uslugu' : 'Nova usluga'}
            </h2>

            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted block mb-1.5">Barber</label>
                <select
                  value={form.barber_id}
                  onChange={(e) => setForm({ ...form, barber_id: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                >
                  {barbers.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-sm text-muted block mb-1.5">Naziv *</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>

              <div>
                <label className="text-sm text-muted block mb-1.5">Opis</label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted block mb-1.5">Trajanje (min)</label>
                  <input
                    type="number"
                    min={5}
                    step={5}
                    value={form.duration_minutes}
                    onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted block mb-1.5">Cijena (€)</label>
                  <input
                    type="number"
                    min={0}
                    step={0.5}
                    value={form.price}
                    disabled={form.is_free}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent disabled:opacity-40"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_free}
                  onChange={(e) => setForm({ ...form, is_free: e.target.checked, price: e.target.checked ? 0 : form.price })}
                  className="accent-accent w-4 h-4"
                />
                <span className="text-sm text-muted">Besplatna usluga</span>
              </label>
            </div>

            <div className="flex gap-3 mt-6">
              <Button onClick={handleSave} loading={loading} className="flex-1">
                Spremi
              </Button>
              <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">
                Odustani
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Services list grouped by barber */}
      <div className="space-y-8">
        {grouped.map(({ barber, services: bServices }) => (
          <div key={barber.id}>
            <h2 className="text-sm font-semibold text-muted uppercase tracking-wider mb-3">
              {barber.name}
            </h2>
            <div className="bg-surface border border-border rounded-xl divide-y divide-border">
              {bServices.length === 0 && (
                <p className="text-sm text-muted px-5 py-4">Nema usluga.</p>
              )}
              {bServices.map((s) => (
                <div key={s.id} className="flex items-center gap-4 px-5 py-3">
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${!s.is_active ? 'opacity-40' : ''}`}>
                      {s.name}
                    </p>
                    <p className="text-xs text-muted">
                      {s.duration_minutes} min ·{' '}
                      {s.is_free ? 'Besplatno' : `${s.price.toFixed(0)} €`}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleActive(s)}
                      title={s.is_active ? 'Deaktiviraj' : 'Aktiviraj'}
                      className="p-1.5 rounded text-muted hover:text-foreground transition-colors"
                    >
                      {s.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </button>
                    <button
                      onClick={() => openEdit(s)}
                      className="p-1.5 rounded text-muted hover:text-accent transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(s)}
                      className="p-1.5 rounded text-muted hover:text-danger transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
