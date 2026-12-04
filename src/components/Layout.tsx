import { Link, Outlet } from 'react-router'
import { formatFr } from '@/lib/dates'
import { useToday } from '@/lib/useToday'
import { BottomNav } from './BottomNav'

export function Layout() {
  const todayDate = useToday()
  return (
    <>
      <header className="app-header">
        <Link to="/" className="wordmark" aria-label="MaC, accueil">
          MaC
        </Link>
        <span className="header-date">{formatFr(todayDate, 'EEE d MMMM')}</span>
      </header>
      <main className="app-main">
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}
