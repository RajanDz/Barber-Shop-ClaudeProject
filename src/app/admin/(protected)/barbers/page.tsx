import { getBarbers, getWorkingHours } from '@/lib/db'
import BarbersManager from '@/components/admin/BarbersManager'

export default async function BarbersPage() {
  const [barbers, workingHours] = await Promise.all([
    getBarbers(false),
    getWorkingHours(),
  ])

  return (
    <div>
      <h1 className="font-playfair text-2xl font-bold mb-6">Barberi</h1>
      <BarbersManager barbers={barbers} workingHours={workingHours} />
    </div>
  )
}
