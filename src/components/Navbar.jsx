import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

const links = [
  { to: '/',            label: 'Inicio' },
  { to: '/inscribirse', label: 'Inscribirse' },
  { to: '/estado',      label: 'Mi equipo' },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)

  return (
    <nav className="bg-green-800 text-white shadow-lg">
      <div className="max-w-5xl mx-auto px-4 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 font-bold text-lg tracking-tight">
          <span className="text-2xl">⚽</span>
          <span>Torneo Fútbol 7</span>
        </Link>

        {/* Desktop links */}
        <div className="hidden sm:flex items-center gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                pathname === l.to
                  ? 'bg-white/20 text-white'
                  : 'text-green-100 hover:bg-white/10'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/inscribirse"
            className="ml-3 bg-yellow-400 text-gray-900 font-bold px-4 py-1.5 rounded-lg text-sm hover:bg-yellow-300 transition-colors"
          >
            ¡Inscribirse ya!
          </Link>
        </div>

        {/* Mobile burger */}
        <button
          className="sm:hidden p-2 rounded-lg hover:bg-white/10"
          onClick={() => setOpen(!open)}
          aria-label="Menú"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {open
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="sm:hidden px-4 pb-4 flex flex-col gap-1">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              onClick={() => setOpen(false)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                pathname === l.to ? 'bg-white/20' : 'text-green-100 hover:bg-white/10'
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            to="/inscribirse"
            onClick={() => setOpen(false)}
            className="mt-1 bg-yellow-400 text-gray-900 font-bold px-4 py-2 rounded-lg text-sm text-center"
          >
            ¡Inscribirse ya!
          </Link>
        </div>
      )}
    </nav>
  )
}
