import { createFileRoute } from '@tanstack/react-router'
import { HeroSection } from '@/features/home/components/HeroSection'
import { DataDemo } from '@/features/home/components/DataDemo'

export const Route = createFileRoute('/')({
  component: HomePage,
})

function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16 space-y-24">
      <HeroSection />
      <DataDemo />
    </div>
  )
}
