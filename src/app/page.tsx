import { Suspense } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import HeroSection from '@/components/landing/HeroSection'
import BarbersSection from '@/components/landing/BarbersSection'
import ServicesSectionServer from '@/components/landing/ServicesSectionServer'
import GallerySection from '@/components/landing/GallerySection'
import BookingCTA from '@/components/landing/BookingCTA'

function SectionSkeleton() {
  return (
    <div className="py-24 px-4 sm:px-6 max-w-6xl mx-auto">
      <div className="h-4 w-24 bg-surface rounded animate-pulse mb-3" />
      <div className="h-10 w-56 bg-surface rounded animate-pulse mb-10" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-48 bg-surface rounded-xl animate-pulse" />
        ))}
      </div>
    </div>
  )
}

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main className="pb-16 md:pb-0">
        <HeroSection />
        <Suspense fallback={<SectionSkeleton />}>
          <BarbersSection />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <ServicesSectionServer />
        </Suspense>
        <Suspense fallback={<SectionSkeleton />}>
          <GallerySection />
        </Suspense>
        <BookingCTA />
      </main>
      <Footer />
    </>
  )
}
