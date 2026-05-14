'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { format } from 'date-fns'
import { bs } from 'date-fns/locale'
import { Plus, Trash2 } from 'lucide-react'
import { clientCreateBlockedTime, clientDeleteBlockedTime } from '@/lib/db.client'
import { useToast } from '@/components/ui/Toast'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { BlockedTime } from '@/types'
import Button from '@/components/ui/Button'

interface Props {
  barbers: { id: string; name: string }[]
  blockedTimes: BlockedTime[]
}

export default function BlockedTimesManager({ barbers, blockedTimes }: Props) {
  const router = useRouter()
  const { success, error } = useToast()
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null)
  const [form, setForm] = useState({ barber_id: '', start_at: '', end_at: '', reason: '' })

  const handleAdd = async () => {
    if (!form.start_at || !form.end_at) { error('Unesite početak i kraj blokade.'); return }
    if (form.end_at <= form.start_at) { error('Kraj mora biti nakon početka.'); return }
    setLoading(true)
    try {
      await clientCreateBlockedTime({
        barber_id: form.barber_id || null,
        start_at: new Date(form.start_at).toISOString(),
        end_at: new Date(form.end_at).toISOString(),
        reason: form.reason || null,
      })
      success('Termin blokiran.')
      setShowForm(false)
      setForm({ barber_id: '', start_at: '', end_at: '', reason: '' })
      router.refresh()
    } catch { error('Greška pri blokiranju.') }
    finally { setLoading(false) }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    try {
      await clientDeleteBlockedTime(deleteTarget)
      success('Blokada uklonjena.')
      setDeleteTarget(null)
      router.refresh()
    } catch { error('Greška.') }
  }

  const getBarberName = (id: string | null) => {
    if (!id) return 'Svi barberi'
    return barbers.find((b) => b.id === id)?.name ?? 'Nepoznato'
  }

  return (
    <div>
      <div className="flex justify-end mb-6">
        <Button size="sm" onClick={() => setShowForm(true)}>
          <Plus className="w-4 h-4" />
          Blokiraj termin
        </Button>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Ukloni blokadu?"
        description="Termin će biti dostupan za rezervacije."
        confirmLabel="Ukloni"
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md">
            <h2 className="font-playfair text-xl font-bold mb-5">Blokiraj termin</h2>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-muted block mb-1.5">Barber</label>
                <select
                  value={form.barber_id}
                  onChange={(e) => setForm({ ...form, barber_id: e.target.value })}
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                >
                  <option value="">Svi barberi</option>
                  {barbers.map((b) => (
                    <option key={b.id} value={b.id}>{b.name}</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-muted block mb-1.5">Od *</label>
                  <input
                    type="datetime-local"
                    value={form.start_at}
                    onChange={(e) => setForm({ ...form, start_at: e.target.value })}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>
                <div>
                  <label className="text-sm text-muted block mb-1.5">Do *</label>
                  <input
                    type="datetime-local"
                    value={form.end_at}
                    onChange={(e) => setForm({ ...form, end_at: e.target.value })}
                    className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm text-muted block mb-1.5">Razlog</label>
                <input
                  type="text"
                  value={form.reason}
                  onChange={(e) => setForm({ ...form, reason: e.target.value })}
                  placeholder="Npr. Odmor, Bolovanje..."
                  className="w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent"
                />
              </div>
            </div>
            <div className="flex gap-3 mt-6">
              <Button onClick={handleAdd} loading={loading} className="flex-1">Spremi</Button>
              <Button variant="secondary" onClick={() => setShowForm(false)} className="flex-1">Odustani</Button>
            </div>
          </div>
        </div>
      )}

      <div className="bg-surface border border-border rounded-xl divide-y divide-border">
        {blockedTimes.length === 0 && (
          <p className="text-sm text-muted text-center py-10">
            Nema blokiranih termina.
          </p>
        )}
        {blockedTimes.map((bt) => (
          <div key={bt.id} className="flex items-center gap-4 px-5 py-4">
            <div className="flex-1">
              <p className="text-sm font-medium">{getBarberName(bt.barber_id)}</p>
              <p className="text-xs text-muted">
                {format(new Date(bt.start_at), "d. MMM yyyy HH:mm", { locale: bs })} –{' '}
                {format(new Date(bt.end_at), "d. MMM yyyy HH:mm", { locale: bs })}
              </p>
              {bt.reason && <p className="text-xs text-muted mt-0.5">{bt.reason}</p>}
            </div>
            <button
              onClick={() => setDeleteTarget(bt.id)}
              className="p-1.5 rounded text-muted hover:text-danger transition-colors"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
