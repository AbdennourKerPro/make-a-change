import { useState } from 'react'
import { Link, NavLink } from 'react-router'

const ADD_ACTIONS = [
  { to: '/meals/new', label: 'Repas' },
  { to: '/workouts/new', label: 'Séance' },
  { to: '/weight', label: 'Poids' },
]

export function BottomNav() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {menuOpen && (
        <ul className="add-menu" role="menu">
          {ADD_ACTIONS.map((a) => (
            <li key={a.to} role="none">
              <Link to={a.to} role="menuitem" onClick={() => setMenuOpen(false)}>
                {a.label}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <NavLink to="/" end>
        Aujourd'hui
      </NavLink>
      <NavLink to="/journal">Journal</NavLink>
      <button
        type="button"
        className="add-button"
        aria-label="Ajouter"
        aria-haspopup="menu"
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((o) => !o)}
      >
        +
      </button>
      <NavLink to="/progress">Progression</NavLink>
      <NavLink to="/settings">Réglages</NavLink>
    </nav>
  )
}
