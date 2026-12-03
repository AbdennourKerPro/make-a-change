import { Outlet } from 'react-router'
import { BottomNav } from './BottomNav'

export function Layout() {
  return (
    <>
      <header className="app-header">MaC</header>
      <main className="app-main">
        <Outlet />
      </main>
      <BottomNav />
    </>
  )
}
