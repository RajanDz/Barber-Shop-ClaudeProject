import { addMinutes, format, parseISO, isAfter, isBefore, startOfDay, endOfDay } from 'date-fns'
import type { WorkingHours, BlockedTime, TimeSlot } from '@/types'

interface BusySlot {
  start_at: string
  end_at: string
}

export function generateSlots(
  date: string,
  workingHours: WorkingHours,
  blockedTimes: BlockedTime[],
  busySlots: BusySlot[],
  durationMinutes: number,
  slotIntervalMinutes = 15
): TimeSlot[] {
  if (!workingHours.is_working) return []

  const [startH, startM] = workingHours.start_time.split(':').map(Number)
  const [endH, endM] = workingHours.end_time.split(':').map(Number)

  const dayStart = new Date(`${date}T${pad(startH)}:${pad(startM)}:00`)
  const dayEnd = new Date(`${date}T${pad(endH)}:${pad(endM)}:00`)

  const slots: TimeSlot[] = []
  let cursor = dayStart

  const minBookingTime = addMinutes(new Date(), 60)

  while (cursor < dayEnd) {
    const slotEnd = addMinutes(cursor, durationMinutes)

    if (slotEnd > dayEnd) break

    const slotStart = new Date(cursor)
    let available = true

    // Ne prikazuj prošle termine ili termine u sljedećih sat
    if (isBefore(slotStart, minBookingTime)) {
      available = false
    }

    // Provjeri blokade
    if (available) {
      for (const block of blockedTimes) {
        const blockStart = parseISO(block.start_at)
        const blockEnd = parseISO(block.end_at)
        if (slotStart < blockEnd && slotEnd > blockStart) {
          available = false
          break
        }
      }
    }

    // Provjeri zauzete termine
    if (available) {
      for (const busy of busySlots) {
        const busyStart = parseISO(busy.start_at)
        const busyEnd = parseISO(busy.end_at)
        if (slotStart < busyEnd && slotEnd > busyStart) {
          available = false
          break
        }
      }
    }

    slots.push({
      start: format(slotStart, "yyyy-MM-dd'T'HH:mm:ss"),
      end: format(slotEnd, "yyyy-MM-dd'T'HH:mm:ss"),
      available,
    })

    cursor = addMinutes(cursor, slotIntervalMinutes)
  }

  return slots
}

function pad(n: number) {
  return String(n).padStart(2, '0')
}
