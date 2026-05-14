import { createClient } from '@/lib/supabase/server'
import GalleryManager from '@/components/admin/GalleryManager'

export default async function GalleryPage() {
  const supabase = await createClient()
  const { data: images } = await supabase
    .from('gallery_images')
    .select('*')
    .order('display_order')

  return (
    <div>
      <h1 className="font-playfair text-2xl font-bold mb-6">Galerija</h1>
      <GalleryManager images={images ?? []} />
    </div>
  )
}
