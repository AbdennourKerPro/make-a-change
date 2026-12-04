import { Activity, ChartLine, Dumbbell, NotebookText, Plus, Scale, Settings, UtensilsCrossed } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router'

const ADD_ACTIONS = [
  { to: '/meals/new', label: 'Repas', Icon: UtensilsCrossed },
  { to: '/workouts/new', label: 'Séance', Icon: Dumbbell },
  { to: '/weight', label: 'Pesée', Icon: Scale },
]

const ICON = { size: 22, strokeWidth: 1.75, 'aria-hidden': true } as const

export function BottomNav() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navRef = useRef<HTMLElement>(null)

  // Close the add menu on Escape or a tap outside the nav.
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setMenuOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  return (
    <nav className="bottom-nav" aria-label="Navigation principale" ref={navRef}>
      {menuOpen && (
        <ul className="add-menu" role="menu" aria-label="Ajouter">
          {ADD_ACTIONS.map(({ to, label, Icon }) => (
            <li key={to} role="none">
              <Link to={to} role="menuitem" onClick={() => setMenuOpen(false)}>
                <Icon {...ICON} />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <ul className="nav-list">
        <li>
          <NavLink to="/" end className="nav-link">
            <Activity {...ICON} />
            Aujourd'hui
          </NavLink>
        </li>
        <li>
          <NavLink to="/journal" className="nav-link">
            <NotebookText {...ICON} />
            Journal
          </NavLink>
        </li>
        <li style={{ display: 'grid' }}>
          <button
            type="button"
            className="add-button"
            aria-label="Ajouter une saisie"
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <Plus size={28} strokeWidth={2.25} aria-hidden />
          </button>
        </li>
        <li>
          <NavLink to="/progress" className="nav-link">
            <ChartLine {...ICON} />
            Progrès
          </NavLink>
        </li>
        <li>
          <NavLink to="/settings" className="nav-link">
            <Settings {...ICON} />
            Réglages
          </NavLink>
        </li>
      </ul>
    </nav>
  )
}
