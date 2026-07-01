import { useState } from 'react'
import { supabase } from '../lib/supabase'

const PAYMENT_INFO = {
  pending:   { icon: '⏳', label: 'Pago pendiente',   desc: 'Tu inscripción fue recibida. Estamos esperando confirmar el pago.', cls: 'badge-pending' },
  confirmed: { icon: '✅', label: 'Pago confirmado',  desc: '¡Tu equipo está confirmado en el torneo!', cls: 'badge-confirmed' },
  rejected:  { icon: '❌', label: 'Pago rechazado',   desc: 'Hubo un problema con el pago. Contáctanos por WhatsApp.', cls: 'badge-rejected' },
}

export default function Status() {
  const [query, setQuery]     = useState('')
  const [result, setResult]   = useState(null)   // { team, players }
  const [searched, setSearched] = useState(false)
  const [loading, setLoading] = useState(false)

  async function search(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setSearched(false)

    const q = query.trim().toLowerCase()

    // Search by phone or email (case-insensitive)
    const { data: teams } = await supabase
      .from('teams')
      .select('*, players(*)')
      .or(`captain_phone.ilike.%${q}%,captain_email.ilike.%${q}%,team_name.ilike.%${q}%`)
      .limit(5)

    setResult(teams || [])
    setSearched(true)
    setLoading(false)
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">🔍 Estado de mi equipo</h1>
        <p className="text-gray-500 mt-1">Busca por nombre del equipo, teléfono o correo del capitán.</p>
      </div>

      <form onSubmit={search} className="flex gap-2 mb-8">
        <input
          className="input flex-1"
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Nombre del equipo, teléfono o correo..."
        />
        <button type="submit" className="btn-primary px-5" disabled={loading}>
          {loading
            ? <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            : '🔍'}
        </button>
      </form>

      {searched && result.length === 0 && (
        <div className="card text-center py-10">
          <div className="text-4xl mb-3">🤔</div>
          <p className="text-gray-600 font-medium">No encontramos ningún equipo con esa búsqueda.</p>
          <p className="text-sm text-gray-400 mt-1">Revisa que el dato ingresado sea el mismo con el que te inscribiste.</p>
        </div>
      )}

      {result && result.length > 0 && (
        <div className="space-y-4">
          {result.map(team => {
            const info = PAYMENT_INFO[team.payment_status] || PAYMENT_INFO.pending
            return (
              <div key={team.id} className="card">
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{team.team_name}</h2>
                    {team.jersey_color && (
                      <p className="text-sm text-gray-400">Camiseta: {team.jersey_color}</p>
                    )}
                  </div>
                  <span className={team.payment_status === 'confirmed' ? 'badge-confirmed' : team.payment_status === 'rejected' ? 'badge-rejected' : 'badge-pending'}>
                    {info.icon} {info.label}
                  </span>
                </div>

                {/* Estado del pago */}
                <div className={`rounded-xl p-3 mb-4 text-sm ${
                  team.payment_status === 'confirmed' ? 'bg-green-50 text-green-700' :
                  team.payment_status === 'rejected'  ? 'bg-red-50 text-red-700' :
                  'bg-yellow-50 text-yellow-700'
                }`}>
                  {info.desc}
                  {team.admin_notes && (
                    <p className="mt-1 font-medium">Nota: {team.admin_notes}</p>
                  )}
                </div>

                {/* Capitán */}
                <div className="border-t border-gray-100 pt-3 mb-3">
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">Capitán</p>
                  <p className="text-sm font-medium text-gray-700">{team.captain_name}</p>
                  <p className="text-sm text-gray-500">{team.captain_phone}</p>
                  {team.captain_email && <p className="text-sm text-gray-500">{team.captain_email}</p>}
                </div>

                {/* Jugadores */}
                {team.players && team.players.length > 0 && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-2">
                      Jugadores ({team.players.length})
                    </p>
                    <div className="grid grid-cols-2 gap-1">
                      {team.players.map((p, i) => (
                        <div key={p.id} className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="text-xs text-gray-300 font-mono w-4">{i + 1}</span>
                          <span>{p.name}</span>
                          {p.jersey_number && (
                            <span className="text-xs text-gray-400">#{p.jersey_number}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <p className="text-xs text-gray-300 mt-4">
                  Inscrito el {new Date(team.created_at).toLocaleDateString('es-CO', { day: 'numeric', month: 'long', year: 'numeric' })}
                </p>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
