'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Pencil, Eye, EyeOff, Clock } from 'lucide-react'
import { clientUpdateBarber, clientUpsertWorkingHours } from '@/lib/db.client'
import { useToast } from '@/components/ui/Toast'
import type { Barber, WorkingHours } from '@/types'
import Button from '@/components/ui/Button'
import Badge from '@/components/ui/Badge'

interface Props {
  barbers: Barber[]
  workingHours: WorkingHours[]
}

const DAY_LABELS = ['Ned', 'Pon', 'Uto', 'Sri', 'Čet', 'Pet', 'Sub']

type EditMode = 'info' | 'hours' | null

interface InfoForm { name: string; bio: string; avatar_url: string }
interface HourEntry { start_time: string; end_time: string; is_working: boolean }
type HoursForm = Record<number, HourEntry>

function buildHoursForm(barberId: string, workingHours: WorkingHours[]): HoursForm {
  const defaults: HoursForm = {}
  for (let d = 0; d <= 6; d++) {
    const wh = workingHours.find((w) => w.barber_id === barberId && w.day_of_week === d)
    defaults[d] = {
      start_time: wh?.start_time ?? '09:00',
      end_time: wh?.end_time ?? '18:00',
      is_working: wh?.is_working ?? (d !== 0),
    }
  }
  return defaults
}

export default function BarbersManager({ barbers, workingHours }: Props) {
  const router = useRouter()
  const { success, error } = useToast()

  const [editingBarber, setEditingBarber] = useState<Barber | null>(null)
  const [editMode, setEditMode] = useState<EditMode>(null)
  const [infoForm, setInfoForm] = useState<InfoForm>({ name: '', bio: '', avatar_url: '' })
  const [hoursForm, setHoursForm] = useState<HoursForm>({})
  const [loading, setLoading] = useState(false)

  const openInfo = (b: Barber) => {
    setEditingBarber(b)
    setInfoForm({ name: b.name, bio: b.bio ?? '', avatar_url: b.avatar_url ?? '' })
    setEditMode('info')
  }

  const openHours = (b: Barber) => {
    setEditingBarber(b)
    setHoursForm(buildHoursForm(b.id, workingHours))
    setEditMode('hours')
  }

  const close = () => { setEditingBarber(null); setEditMode(null) }

  const saveInfo = async () => {
    if (!editingBarber || !infoForm.name.trim()) { error('Ime je obavezno.'); return }
    setLoading(true)
    try {
      await clientUpdateBarber(editingBarber.id, {
        name: infoForm.name.trim(),
        bio: infoForm.bio.trim() || null,
        avatar_url: infoForm.avatar_url.trim() || null,
      })
      success('Barber ažuriran.')
      close()
      router.refresh()
    } catch { error('Greška pri snimanju.') }
    finally { setLoading(false) }
  }

  const saveHours = async () => {
    if (!editingBarber) return
    setLoading(true)
    try {
      const rows = Object.entries(hoursForm).map(([day, h]) => ({
        barber_id: editingBarber.id,
        day_of_week: Number(day),
        start_time: h.start_time,
        end_time: h.end_time,
        is_working: h.is_working,
      }))
      await clientUpsertWorkingHours(rows)
      success('Radno vrijeme ažurirano.')
      close()
      router.refresh()
    } catch { error('Greška pri snimanju.') }
    finally { setLoading(false) }
  }

  const toggleActive = async (b: Barber) => {
    try {
      await clientUpdateBarber(b.id, { is_active: !b.is_active })
      success(b.is_active ? 'Barber deaktiviran.' : 'Barber aktiviran.')
      router.refresh()
    } catch { error('Greška.') }
  }

  const input = 'w-full bg-background border border-border rounded-lg px-3 py-2.5 text-sm text-foreground focus:outline-none focus:border-accent'

  return (
    <div className="space-y-4">
      {/* Info/Hours modal */}
      {editingBarber && editMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
          <div className="bg-surface border border-border rounded-2xl p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">

            {editMode === 'info' && (
              <>
                <h2 className="font-playfair text-xl font-bold mb-5">Uredi profil — {editingBarber.name}</h2>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-muted block mb-1.5">Ime *</label>
                    <input type="text" value={infoForm.name}
                      onChange={(e) => setInfoForm((f) => ({ ...f, name: e.target.value }))}
                      className={input} />
                  </div>
                  <div>
                    <label className="text-sm text-muted block mb-1.5">Bio</label>
                    <textarea rows={4} value={infoForm.bio}
                      onChange={(e) => setInfoForm((f) => ({ ...f, bio: e.target.value }))}
                      className={`${input} resize-none`} />
                  </div>
                  <div>
                    <label className="text-sm text-muted block mb-1.5">URL profilne slike</label>
                    <input type="url" value={infoForm.avatar_url}
                      onChange={(e) => setInfoForm((f) => ({ ...f, avatar_url: e.target.value }))}
                      placeholder="https://..."
                      className={input} />
                    {infoForm.avatar_url && (
                      <img src={infoForm.avatar_url} alt="preview"
                        className="mt-2 w-16 h-16 rounded-full object-cover border border-border" />
                    )}
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <Button onClick={saveInfo} loading={loading} className="flex-1">Spremi</Button>
                  <Button variant="secondary" onClick={close} className="flex-1">Odustani</Button>
                </div>
              </>
            )}

            {editMode === 'hours' && (
              <>
                <h2 className="font-playfair text-xl font-bold mb-5">Radno vrijeme — {editingBarber.name}</h2>
                <div className="space-y-2">
                  {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                    const h = hoursForm[day]
                    if (!h) return null
                    return (
                      <div key={day} className={`p-3 rounded-xl border transition-colors ${h.is_working ? 'border-border bg-background' : 'border-border/40 bg-surface opacity-60'}`}>
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-2 cursor-pointer w-14 shrink-0">
                            <input
                              type="checkbox"
                              checked={h.is_working}
                              onChange={(e) => setHoursForm((f) => ({ ...f, [day]: { ...h, is_working: e.target.checked } }))}
                              className="accent-accent w-4 h-4"
                            />
                            <span className="text-sm font-medium">{DAY_LABELS[day]}</span>
                          </label>
                          {h.is_working && (
                            <div className="flex items-center gap-2 flex-1">
                              <input
                                type="time"
                                value={h.start_time}
                                onChange={(e) => setHoursForm((f) => ({ ...f, [day]: { ...h, start_time: e.target.value } }))}
                                className="flex-1 bg-surface border border-border rounded-lg px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-accent"
                              />
                              <span className="text-muted text-xs">–</span>
                              <input
                                type="time"
                                value={h.end_time}
                                onChange={(e) => setHoursForm((f) => ({ ...f, [day]: { ...h, end_time: e.target.value } }))}
                                className="flex-1 bg-surface border border-border rounded-lg px-2 py-1.5 text-sm text-foreground focus:outline-none focus:border-accent"
                              />
                            </div>
                          )}
                          {!h.is_working && (
                            <span className="text-xs text-muted">Ne radi</span>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
                <div className="flex gap-3 mt-6">
                  <Button onClick={saveHours} loading={loading} className="flex-1">Spremi</Button>
                  <Button variant="secondary" onClick={close} className="flex-1">Odustani</Button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Barber cards */}
      {barbers.map((b) => {
        const bHours = workingHours.filter((w) => w.barber_id === b.id)
        const workingDays = bHours.filter((w) => w.is_working)
        const firstWorking = workingDays[0]

        return (
          <div key={b.id} className="bg-surface border border-border rounded-xl overflow-hidden">
            {/* Header */}
            <div className="flex items-center gap-4 px-5 py-4 border-b border-border">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-background shrink-0">
                <img
                  src={b.avatar_url ?? 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=100&q=80'}
                  alt={b.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className={`font-semibold ${!b.is_active ? 'opacity-40' : ''}`}>{b.name}</p>
                  <Badge status={b.role === 'professional' ? 'professional' : 'apprentice'} />
                  {!b.is_active && <span className="text-xs text-muted">(neaktivan)</span>}
                </div>
                {b.bio && <p className="text-xs text-muted truncate mt-0.5">{b.bio}</p>}
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => openHours(b)} title="Radno vrijeme"
                  className="p-1.5 rounded text-muted hover:text-accent transition-colors">
                  <Clock className="w-4 h-4" />
                </button>
                <button onClick={() => toggleActive(b)} title={b.is_active ? 'Deaktiviraj' : 'Aktiviraj'}
                  className="p-1.5 rounded text-muted hover:text-foreground transition-colors">
                  {b.is_active ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
                <button onClick={() => openInfo(b)} title="Uredi profil"
                  className="p-1.5 rounded text-muted hover:text-accent transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Working hours summary */}
            <div className="px-5 py-3">
              <p className="text-xs text-muted mb-2">Radno vrijeme</p>
              <div className="flex gap-1.5 flex-wrap">
                {[1, 2, 3, 4, 5, 6, 0].map((day) => {
                  const wh = bHours.find((w) => w.day_of_week === day)
                  const working = wh?.is_working ?? false
                  return (
                    <div key={day}
                      className={`px-2 py-1 rounded-md text-xs font-medium ${working ? 'bg-accent/10 text-accent' : 'bg-background text-muted/40'}`}
                    >
                      {DAY_LABELS[day]}
                      {working && wh && (
                        <span className="text-accent/60 ml-1 hidden sm:inline">
                          {wh.start_time.slice(0, 5)}–{wh.end_time.slice(0, 5)}
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
