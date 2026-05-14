'use client'

import { useState, useEffect } from 'react'
import { format, addDays, startOfDay, parseISO } from 'date-fns'
import { bs } from 'date-fns/locale'
import { ChevronLeft, CalendarX, CalendarOff, Loader2 } from 'lucide-react'
import type { Service, TimeSlot } from '@/types'

interface Props {
  barberId: string
  service: Service
  selected?: string
  onSelect: (start: string, end: string) => void
  onBack: () => void
}

export default function StepSelectDateTime({ barberId, service, selected, onSelect, onBack }: Props) {
  const today = startOfDay(new Date())
  const [selectedDate, setSelectedDate] = useState<Date>(addDays(today, 1))
  const [slots, setSlots] = useState<TimeSlot[]>([])
  const [loading, setLoading] = useState(false)
  const [working, setWorking] = useState(true)

  const dates = Array.from({ length: 30 }, (_, i) => addDays(today, i + 1))

  useEffect(() => {
    const fetchSlots = async () => {
      setLoading(true)
      setSlots([])
      try {
        const dateStr = format(selectedDate, 'yyyy-MM-dd')
        const res = await fetch(
          `/api/available-slots?barber_id=${barberId}&date=${dateStr}&duration=${service.duration_minutes}`
        )
        const data = await res.json()
        setSlots(data.slots ?? [])
        setWorking(data.working ?? false)
      } catch {
        setSlots([])
        setWorking(false)
      } finally {
        setLoading(false)
      }
    }
    fetchSlots()
  }, [selectedDate, barberId, service.duration_minutes])

  const availableCount = slots.filter((s) => s.available).length

  return (
    <div>
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-sm text-muted hover:text-foreground mb-7 transition-colors group"
      >
        <ChevronLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
        Natrag
      </button>

      <h2 className="font-playfair text-3xl font-bold mb-1.5 tracking-tight">Odaberi termin</h2>
      <p className="text-muted mb-8 text-sm">Koji dan i koje vrijeme ti odgovara?</p>

      {/* Date scrollable row */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-8 scrollbar-hide -mx-1 px-1">
        {dates.map((date) => {
          const isSelected = format(date, 'yyyy-MM-dd') === format(selectedDate, 'yyyy-MM-dd')
          return (
            <button
              key={date.toISOString()}
              onClick={() => setSelectedDate(date)}
              className={`shrink-0 flex flex-col items-center w-14 py-2.5 rounded-xl border transition-all duration-200 ${
                isSelected
                  ? 'border-accent bg-accent/10 text-accent shadow-[0_0_12px_rgba(201,168,76,0.15)]'
                  : 'border-border bg-surface text-muted hover:border-accent/40 hover:text-foreground'
              }`}
            >
              <span className="text-[10px] font-semibold uppercase tracking-wider">
                {format(date, 'EEE', { locale: bs })}
              </span>
              <span className={`text-xl font-bold leading-tight mt-0.5 ${isSelected ? 'text-accent' : 'text-foreground'}`}>
                {format(date, 'd')}
              </span>
              <span className="text-[10px]">{format(date, 'MMM', { locale: bs })}</span>
            </button>
          )
        })}
      </div>

      {/* Slots */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted gap-3">
          <Loader2 className="w-6 h-6 animate-spin text-accent/60" />
          <p className="text-sm">Učitavam slobodne termine...</p>
        </div>
      ) : !working ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted">
          <div className="w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center mb-4">
            <CalendarX className="w-6 h-6 text-muted/50" />
          </div>
          <p className="text-sm font-medium">Ne radi se ovog dana</p>
          <p className="text-xs text-muted/60 mt-1">Odaberi drugi datum.</p>
        </div>
      ) : availableCount === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted">
          <div className="w-14 h-14 rounded-full bg-surface border border-border flex items-center justify-center mb-4">
            <CalendarOff className="w-6 h-6 text-muted/50" />
          </div>
          <p className="text-sm font-medium">Nema slobodnih termina</p>
          <p className="text-xs text-muted/60 mt-1">Svi termini su zauzeti. Odaberi drugi datum.</p>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs text-muted">
              <span className="text-foreground font-medium">{availableCount}</span> slobodnih termina
            </p>
            <div className="flex items-center gap-3 text-xs text-muted">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-danger/25 border border-danger/40 inline-block" />
                Zauzeto
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm bg-surface border border-border inline-block" />
                Slobodno
              </span>
            </div>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {slots.map((slot) => {
              const isSelected = selected === slot.start
              const time = format(parseISO(slot.start), 'HH:mm')
              return (
                <button
                  key={slot.start}
                  disabled={!slot.available}
                  onClick={() => onSelect(slot.start, slot.end)}
                  title={!slot.available ? 'Termin je zauzet' : `Odaberi ${time}`}
                  className={`py-2.5 rounded-lg text-sm font-medium transition-all duration-150 ${
                    !slot.available
                      ? 'bg-danger/10 text-danger/60 border border-danger/25 cursor-not-allowed text-xs'
                      : isSelected
                      ? 'bg-accent text-background border border-accent shadow-[0_0_12px_rgba(201,168,76,0.3)]'
                      : 'bg-surface text-foreground border border-border hover:border-accent hover:text-accent active:scale-95'
                  }`}
                >
                  {time}
                </button>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
