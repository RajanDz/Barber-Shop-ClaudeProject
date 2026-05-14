'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Check, X, RotateCcw, Loader2 } from 'lucide-react'
import { clientUpdateAppointmentStatus } from '@/lib/db.client'
import { useToast } from '@/components/ui/Toast'
import ConfirmDialog from '@/components/ui/ConfirmDialog'
import type { AppointmentStatus } from '@/types'

interface Props {
  appointmentId: string
  currentStatus: AppointmentStatus
  compact?: boolean
}

export default function AppointmentActions({ appointmentId, currentStatus, compact }: Props) {
  const router = useRouter()
  const { success, error } = useToast()
  const [loading, setLoading] = useState(false)
  const [confirmCancel, setConfirmCancel] = useState(false)

  const update = async (status: AppointmentStatus) => {
    setLoading(true)
    try {
      await clientUpdateAppointmentStatus(appointmentId, status)
      success(
        status === 'completed' ? 'Termin označen kao završen.' :
        status === 'confirmed' ? 'Termin vraćen na potvrđeno.' :
        'Termin otkazan.'
      )
      router.refresh()
    } catch {
      error('Greška pri ažuriranju statusa.')
    } finally {
      setLoading(false)
    }
  }

  if (currentStatus === 'cancelled') return null

  const btnClass = `p-1.5 rounded-md transition-colors disabled:opacity-40 ${
    compact ? 'text-muted' : 'text-muted'
  }`

  return (
    <>
      <ConfirmDialog
        open={confirmCancel}
        title="Otkaži termin?"
        description="Ova akcija se ne može poništiti. Termin će biti označen kao otkazan."
        confirmLabel="Da, otkaži"
        loading={loading}
        onConfirm={() => { setConfirmCancel(false); update('cancelled') }}
        onCancel={() => setConfirmCancel(false)}
      />

      <div className="flex items-center gap-0.5">
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin text-muted mx-1.5" />
        ) : (
          <>
            {currentStatus !== 'completed' && (
              <button
                onClick={() => update('completed')}
                disabled={loading}
                title="Označi kao završeno"
                className={`${btnClass} hover:text-success hover:bg-success/10`}
              >
                <Check className="w-4 h-4" />
              </button>
            )}
            {currentStatus === 'completed' && (
              <button
                onClick={() => update('confirmed')}
                disabled={loading}
                title="Vrati na potvrđeno"
                className={`${btnClass} hover:text-accent hover:bg-accent/10`}
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => setConfirmCancel(true)}
              disabled={loading}
              title="Otkaži termin"
              className={`${btnClass} hover:text-danger hover:bg-danger/10`}
            >
              <X className="w-4 h-4" />
            </button>
          </>
        )}
      </div>
    </>
  )
}
