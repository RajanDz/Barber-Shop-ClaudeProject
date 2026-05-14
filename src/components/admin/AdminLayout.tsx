'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { ToastProvider } from '@/components/ui/Toast'
import {
  Scissors,
  LayoutDashboard,
  Calendar,
  Wrench,
  Users,
  Image,
  CalendarOff,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

const navItems = [
  { label: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
  { label: 'Rezervacije', href: '/admin/appointments', icon: Calendar },
  { label: 'Usluge', href: '/admin/services', icon: Wrench },
  { label: 'Barberi', href: '/admin/barbers', icon: Users },
  { label: 'Galerija', href: '/admin/gallery', icon: Image },
  { label: 'Blokirana vremena', href: '/admin/blocked-times', icon: CalendarOff },
]

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const handleLogout = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
    router.refresh()
  }

  const NavLinks = () => (
    <nav className="flex-1 px-3 py-4 space-y-1">
      {navItems.map(({ label, href, icon: Icon }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            onClick={() => setSidebarOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
              active
                ? 'bg-accent/10 text-accent font-medium'
                : 'text-muted hover:text-foreground hover:bg-surface'
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Sidebar desktop */}
      <aside className="hidden md:flex w-56 shrink-0 flex-col border-r border-border bg-surface">
        <div className="flex items-center gap-2 px-4 h-14 border-b border-border">
          <Scissors className="w-4 h-4 text-accent" />
          <span className="font-playfair font-semibold text-sm">Admin Panel</span>
        </div>
        <NavLinks />
        <div className="px-3 pb-4 border-t border-border pt-3">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-foreground hover:bg-background transition-all w-full"
          >
            <LogOut className="w-4 h-4" />
            Odjavi se
          </button>
        </div>
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            className="absolute inset-0 bg-background/80 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="absolute left-0 top-0 bottom-0 w-56 bg-surface border-r border-border flex flex-col z-50">
            <div className="flex items-center justify-between px-4 h-14 border-b border-border">
              <div className="flex items-center gap-2">
                <Scissors className="w-4 h-4 text-accent" />
                <span className="font-playfair font-semibold text-sm">Admin Panel</span>
              </div>
              <button onClick={() => setSidebarOpen(false)}>
                <X className="w-4 h-4 text-muted" />
              </button>
            </div>
            <NavLinks />
            <div className="px-3 pb-4 border-t border-border pt-3">
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-muted hover:text-foreground hover:bg-background transition-all w-full"
              >
                <LogOut className="w-4 h-4" />
                Odjavi se
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Mobile top bar */}
        <header className="md:hidden flex items-center justify-between px-4 h-14 border-b border-border bg-surface shrink-0">
          <div className="flex items-center gap-2">
            <Scissors className="w-4 h-4 text-accent" />
            <span className="font-playfair font-semibold text-sm">Admin Panel</span>
          </div>
          <button onClick={() => setSidebarOpen(true)} className="text-muted">
            <Menu className="w-5 h-5" />
          </button>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <ToastProvider>
            {children}
          </ToastProvider>
        </main>
      </div>
    </div>
  )
}
