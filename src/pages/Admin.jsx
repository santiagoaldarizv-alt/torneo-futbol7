import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// ─── Auth ────────────────────────────────────────────────────────────────────

function LoginForm({ onLogin }) {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { setError(error.message); setLoading(false) }
    else onLogin()
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="card w-full max-w-sm">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">🔐 Admin</h1>
        <p className="text-sm text-gray-400 mb-6">Acceso restringido</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          </div>
          <div>
            <label className="label">Contraseña</label>
            <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          </div>
          {error && <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar'}
          </button>
        </form>
      </div>
    </div>
  )
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

const TABS = ['Equipos', 'Torneo']

function Dashboard({ onLogout }) {
  const [tab, setTab]             = useState('Equipos')
  const [teams, setTeams]         = useState([])
  const [tournament, setTournament] = useState(null)
  const [loading, setLoading]     = useState(true)
  const [saving, setSaving]       = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [filter, setFilter]       = useState('all')

  // Tournament edit fields
  const [tEdit, setTEdit] = useState({})

  useEffect(() => { loadData() }, [])

  async function loadData() {
    setLoading(true)
    const [{ data: ts }, { data: tour }] = await Promise.all([
      supabase.from('teams').select('*, players(*)').order('created_at'),
      supabase.from('tournaments').select('*').limit(1).single(),
    ])
    setTeams(ts || [])
    setTournament(tour)
    setTEdit(tour || {})
    setLoading(false)
  }

  async function updatePaymentStatus(id, status) {
    await supabase.from('teams').update({ payment_status: status }).eq('id', id)
    setTeams(teams.map(t => t.id === id ? { ...t, payment_status: status } : t))
  }

  async function updateNotes(id, notes) {
    await supabase.from('teams').update({ admin_notes: notes }).eq('id', id)
    setTeams(teams.map(t => t.id === id ? { ...t, admin_notes: notes } : t))
  }

  async function deleteTeam(id, name) {
    if (!confirm(`¿Eliminar el equipo "${name}"? Esta acción no se puede deshacer.`)) return
    await supabase.from('teams').delete().eq('id', id)
    setTeams(teams.filter(t => t.id !== id))
  }

  async function saveTournament() {
    setSaving(true)
    const { error } = await supabase
      .from('tournaments')
      .update({ ...tEdit, updated_at: new Date().toISOString() })
      .eq('id', tournament.id)
    setSaving(false)
    if (!error) alert('✅ Torneo actualizado')
    else alert('Error: ' + error.message)
  }

  const filteredTeams = filter === 'all' ? teams : teams.filter(t => t.payment_status === filter)
  const counts = {
    all:       teams.length,
    pending:   teams.filter(t => t.payment_status === 'pending').length,
    confirmed: teams.filter(t => t.payment_status === 'confirmed').length,
    rejected:  teams.filter(t => t.payment_status === 'rejected').length,
  }

  if (loading) return <div className="flex items-center justify-center min-h-64"><div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" /></div>

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Panel de administración</h1>
          <p className="text-sm text-gray-400">{tournament?.name}</p>
        </div>
        <button onClick={onLogout} className="text-sm text-gray-400 hover:text-gray-600 transition-colors">
          Cerrar sesión →
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {[
          { label: 'Total',      value: counts.all,       color: 'text-gray-800' },
          { label: 'Pendientes', value: counts.pending,   color: 'text-yellow-600' },
          { label: 'Confirmados',value: counts.confirmed, color: 'text-green-600' },
          { label: 'Rechazados', value: counts.rejected,  color: 'text-red-500' },
        ].map(({ label, value, color }) => (
          <div key={label} className="card text-center py-4">
            <div className={`text-3xl font-extrabold ${color}`}>{value}</div>
            <div className="text-xs text-gray-400 mt-0.5">{label}</div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-gray-200 mb-6">
        {TABS.map(t => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`px-5 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px ${
              tab === t ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* ── Tab Equipos ── */}
      {tab === 'Equipos' && (
        <div>
          {/* Filter */}
          <div className="flex gap-2 mb-4 flex-wrap">
            {[
              { key: 'all',       label: `Todos (${counts.all})` },
              { key: 'pending',   label: `⏳ Pendientes (${counts.pending})` },
              { key: 'confirmed', label: `✅ Confirmados (${counts.confirmed})` },
              { key: 'rejected',  label: `❌ Rechazados (${counts.rejected})` },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                className={`text-xs px-3 py-1.5 rounded-full font-medium transition-colors ${
                  filter === f.key ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {filteredTeams.length === 0 && (
              <p className="text-center text-gray-400 py-10">Sin equipos para mostrar.</p>
            )}
            {filteredTeams.map(team => (
              <div key={team.id} className="card">
                {/* Row principal */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-bold text-gray-900">{team.team_name}</h3>
                      {team.jersey_color && <span className="text-xs text-gray-400">({team.jersey_color})</span>}
                    </div>
                    <p className="text-sm text-gray-500">{team.captain_name} · {team.captain_phone}</p>
                    {team.captain_email && <p className="text-xs text-gray-400">{team.captain_email}</p>}
                    {team.payment_reference && (
                      <p className="text-xs text-blue-600 mt-0.5">Ref: {team.payment_reference}</p>
                    )}
                  </div>

                  {/* Acciones de pago */}
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <select
                      value={team.payment_status}
                      onChange={e => updatePaymentStatus(team.id, e.target.value)}
                      className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-green-500 cursor-pointer"
                    >
                      <option value="pending">⏳ Pendiente</option>
                      <option value="confirmed">✅ Confirmado</option>
                      <option value="rejected">❌ Rechazado</option>
                    </select>

                    <div className="flex gap-1">
                      {team.captain_whatsapp || team.captain_phone ? (
                        <a
                          href={`https://wa.me/${(team.captain_phone || '').replace(/\D/g, '')}?text=Hola ${team.captain_name}! Tu inscripción del equipo ${team.team_name} ha sido ${team.payment_status === 'confirmed' ? '✅ *confirmada*' : '❌ *rechazada*'}. Cualquier consulta escríbenos.`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded-lg hover:bg-green-100"
                        >
                          💬
                        </a>
                      ) : null}
                      <button
                        onClick={() => setExpandedId(expandedId === team.id ? null : team.id)}
                        className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-lg hover:bg-gray-100"
                      >
                        {expandedId === team.id ? '▲' : '▼'}
                      </button>
                      <button
                        onClick={() => deleteTeam(team.id, team.team_name)}
                        className="text-xs bg-red-50 text-red-500 px-2 py-1 rounded-lg hover:bg-red-100"
                      >
                        🗑
                      </button>
                    </div>
                  </div>
                </div>

                {/* Detalle expandido */}
                {expandedId === team.id && (
                  <div className="mt-4 border-t border-gray-100 pt-4 space-y-4">
                    {/* Jugadores */}
                    {team.players?.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">
                          Jugadores ({team.players.length})
                        </p>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-1">
                          {team.players.map((p, i) => (
                            <div key={p.id} className="text-sm text-gray-600 flex items-center gap-1">
                              <span className="text-xs text-gray-300 font-mono">{i + 1}.</span>
                              {p.name}
                              {p.jersey_number && <span className="text-xs text-gray-400">#{p.jersey_number}</span>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Notas del admin */}
                    <div>
                      <label className="text-xs font-semibold text-gray-400 uppercase tracking-wide block mb-1">
                        Nota interna
                      </label>
                      <textarea
                        className="input text-sm resize-none"
                        rows={2}
                        defaultValue={team.admin_notes || ''}
                        onBlur={e => updateNotes(team.id, e.target.value)}
                        placeholder="Solo visible para el admin..."
                      />
                    </div>

                    <p className="text-xs text-gray-300">
                      Inscrito: {new Date(team.created_at).toLocaleString('es-CO')}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Tab Torneo ── */}
      {tab === 'Torneo' && (
        <div className="card space-y-5">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">Configuración del torneo</h2>

          {[
            { label: 'Nombre', field: 'name' },
            { label: 'Edición', field: 'edition' },
            { label: 'Ubicación', field: 'location' },
            { label: 'Teléfono de contacto', field: 'contact_phone' },
            { label: 'WhatsApp', field: 'contact_whatsapp' },
            { label: 'Costo inscripción (sin puntos)', field: 'inscription_cost', type: 'number' },
            { label: 'Cupos máximos', field: 'max_teams', type: 'number' },
            { label: 'Mín. jugadores por equipo', field: 'min_players', type: 'number' },
            { label: 'Máx. jugadores por mquipo', field: 'max_players', type: 'number' },
          ].map(({ label, field, type }) => (
            <div key={field}>
              <label className="label">{label}</label>
              <input
                className="input"
                type={type || 'text'}
                value={tEdit[field] || ''}
                onChange={e => setTEdit({ ...tEdit, [field]: e.target.value })}
              />
            </div>
          ))}

          <div>
            <label className="label">Cierre de inscripciones</label>
            <input
              className="input"
              type="datetime-local"
              value={tEdit.registration_deadline ? tEdit.registration_deadline.slice(0, 16) : ''}
              onChange={e => setTEdit({ ...tEdit, registration_deadline: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Fecha de inicio del torneo</label>
            <input
              className="input"
              type="datetime-local"
              value={tEdit.tournament_start_date ? tEdit.tournament_start_date.slice(0, 16) : ''}
              onChange={e => setTEdit({ ...tEdit, tournament_start_date: e.target.value })}
            />
          </div>

          <div>
            <label className="label">Estado</label>
            <select
              className="input"
              value={tEdit.status || 'open'}
              onChange={e => setTEdit({ ...tEdit, status: e.target.value })}
            >
              <option value="open">Abierto (inscripciones activas)</option>
              <option value="closed">Cerrado (sin inscripciones)</option>
              <option value="in_progress">En curso</option>
              <option value="finished">Finalizado</option>
            </select>
          </div>

          {[
            { label: 'Descripción', field: 'description', rows: 3 },
            { label: 'Reglamento (una regla por línea con •)', field: 'rules', rows: 8 },
            { label: 'Datos bancarios para pago', field: 'bank_info', rows: 5 },
            { label: 'Premios', field: 'prize_info', rows: 4 },
          ].map(({ label, field, rows }) => (
            <div key={field}>
              <label className="label">{label}</label>
              <textarea
                className="input resize-none"
                rows={rows}
                value={tEdit[field] || ''}
                onChange={e => setTEdit({ ...tEdit, [field]: e.target.value })}
              />
            </div>
          ))}

          <button
            onClick={saveTournament}
            className="btn-primary w-full"
            disabled={saving}
          >
            {saving ? 'Guardando...' : '💾 Guardar cambios'}
          </button>
        </div>
      )}
    </div>
  )
}

// ─── Page root ────────────────────────────────────────────────────────────────

export default function Admin() {
  const [session, setSession] = useState(undefined)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => setSession(session))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => subscription.unsubscribe()
  }, [])

  async function handleLogout() {
    await supabase.auth.signOut()
  }

  if (session === undefined) {
    return <div className="flex items-center justify-center min-h-64"><div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" /></div>
  }

  if (!session) {
    return <LoginForm onLogin={() => {}} />
  }

  return <Dashboard onLogout={handleLogout} />
}
