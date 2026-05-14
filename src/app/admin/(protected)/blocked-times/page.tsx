import { createClient } from '@/lib/supabase/server'
import BlockedTimesManager from '@/components/admin/BlockedTimesManager'

export default async function BlockedTimesPage() {
  const supabase = await createClient()

  const [{ data: barbers }, { data: blockedTimes }] = await Promise.all([
    supabase.from('barbers').select('id, name').eq('is_active', true),
    supabase
      .from('blocked_times')
      .select('*')
      .gte('end_at', new Date().toISOString())
      .order('start_at'),
  ])

  return (
    <div>
      <h1 className="font-playfair text-2xl font-bold mb-6">Blokirana vremena</h1>
      <BlockedTimesManager barbers={barbers ?? []} blockedTimes={blockedTimes ?? []} />
    </div>
  )
}
