import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const EMPTY_PLAYER = { name: '', jersey_number: '' }

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)
}

export default function Register() {
  const [tournament, setTournament] = useState(null)
  const [loading, setLoading]       = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess]       = useState(null)   // { teamName, paymentInfo }
  const [error, setError]           = useState('')

  // Form state
  const [teamName, setTeamName]           = useState('')
  const [jerseyColor, setJerseyColor]     = useState('')
  const [captainName, setCaptainName]     = useState('')
  const [captainPhone, setCaptainPhone]   = useState('')
  const [captainEmail, setCaptainEmail]   = useState('')
  const [paymentRef, setPaymentRef]       = useState('')
  const [players, setPlayers]             = useState([{ ...EMPTY_PLAYER }, { ...EMPTY_PLAYER }])

  useEffect(() => {
    supabase.from('tournaments').select('*').limit(1).single()
      .then(({ data }) => { setTournament(data); setLoading(false) })
  }, [])

  function addPlayer() {
    if (players.length < (tournament?.max_players || 12)) {
      setPlayers([...players, { ...EMPTY_PLAYER }])
    }
  }

  function removePlayer(i) {
    if (players.length > 1) setPlayers(players.filter((_, idx) => idx !== i))
  }

  function updatePlayer(i, field, value) {
    setPlayers(players.map((p, idx) => idx === i ? { ...p, [field]: value } : p))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (players.filter(p => p.name.trim()).length < (tournament?.min_players || 7)) {
      setError(`Debes ingresar al menos ${tournament?.min_players || 7} jugadores.`)
      return
    }

    setSubmitting(true)
    try {
      // Insert team
      const { data: team, error: teamErr } = await supabase
        .from('teams')
        .insert({
          tournament_id:    tournament.id,
          team_name:        teamName.trim(),
          jersey_color:     jerseyColor.trim(),
          captain_name:     captainName.trim(),
          captain_phone:    captainPhone.trim(),
          captain_email:    captainEmail.trim(),
          payment_reference: paymentRef.trim() || null,
          payment_status:   'pending',
        })
        .select()
        .single()

      if (teamErr) throw teamErr

      // Insert players
      const validPlayers = players
        .filter(p => p.name.trim())
        .map(p => ({
          team_id:       team.id,
          name:          p.name.trim(),
          jersey_number: p.jersey_number ? parseInt(p.jersey_number) : null,
        }))

      const { error: playersErr } = await supabase.from('players').insert(validPlayers)
      if (playersErr) throw playersErr

      setSuccess({ teamName: teamName.trim(), bankInfo: tournament?.bank_info })
    } catch (err) {
      setError(err.message || 'Ocurrió un error. Intenta de nuevo.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (tournament?.status !== 'open') {
    return (
      <div className="max-w-lg mx-auto px-4 py-16 text-center">
        <div className="text-5xl mb-4">🔒</div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Inscripciones cerradas</h2>
        <p className="text-gray-500">Las inscripciones para este torneo ya no están disponibles.</p>
      </div>
    )
  }

  if (success) {
    return (
      <div className="max-w-lg mx-auto px-4 py-12">
        <div className="card text-center">
          <div className="text-5xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold text-green-700 mb-2">¡Inscripción recibida!</h2>
          <p className="text-gray-600 mb-6">
            <strong>{success.teamName}</strong> está pre-inscrito. Para confirmar tu cupo, realiza el pago y envíanos el comprobante.
          </p>

          {success.bankInfo && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-left mb-6">
              <p className="text-sm font-bold text-green-800 mb-2">📲 Datos para el pago</p>
              <pre className="text-sm text-green-700 whitespace-pre-wrap font-mono">{success.bankInfo}</pre>
            </div>
          )}

          <p className="text-sm text-gray-500 mb-6">
            Una vez verifiquemos el pago, tu equipo quedará <strong>confirmado</strong>. Puedes revisar el estado en la sección <em>"Mi equipo"</em>.
          </p>

          <div className="flex gap-3 justify-center flex-wrap">
            <a
              href={`https://wa.me/${tournament?.contact_whatsapp?.replace(/\D/g, '')}?text=Hola! Acabo de inscribir al equipo *${encodeURIComponent(success.teamName)}* al torneo. Ya realicé el pago, aquí el comprobante:`}
              target="_blank"
              rel="noreferrer"
              className="btn-primary bg-green-500 hover:bg-green-600"
            >
              💬 Enviar comprobante por WhatsApp
            </a>
            <button onClick={() => { setSuccess(null); setTeamName(''); setCaptainName(''); setCaptainPhone(''); setCaptainEmail(''); setPaymentRef(''); setPlayers([{ ...EMPTY_PLAYER }, { ...EMPTY_PLAYER }]) }} className="btn-secondary">
              Inscribir otro equipo
            </button>
          </div>
        </div>
      </div>
    )
  }

  const minPlayers = tournament?.min_players || 7
  const maxPlayers = tournament?.max_players || 12

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">📝 Inscripción de equipo</h1>
        <p className="text-gray-500 mt-1">
          Completa el formulario. El cupo se confirma al verificar el pago.
        </p>
      </div>

      {/* Costo */}
      {tournament?.inscription_cost > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 flex items-center gap-3">
          <span className="text-2xl">💰</span>
          <div>
            <p className="font-bold text-yellow-900">Valor inscripción: {formatCurrency(tournament.inscription_cost)}</p>
            <p className="text-sm text-yellow-700">Pago por transferencia bancaria al finalizar el formulario.</p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">

        {/* Datos del equipo */}
        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">👕 Datos del equipo</h2>

          <div>
            <label className="label">Nombre del equipo *</label>
            <input
              className="input"
              value={teamName}
              onChange={e => setTeamName(e.target.value)}
              placeholder="Los Cracks FC"
              required
            />
          </div>

          <div>
            <label className="label">Color de camiseta</label>
            <input
              className="input"
              value={jerseyColor}
              onChange={e => setJerseyColor(e.target.value)}
              placeholder="Rojo / Azul / Verde..."
            />
          </div>
        </div>

        {/* Datos del capitán */}
        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">👤 Capitán del equipo</h2>

          <div>
            <label className="label">Nombre completo *</label>
            <input
              className="input"
              value={captainName}
              onChange={e => setCaptainName(e.target.value)}
              placeholder="Juan Pérez"
              required
            />
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Teléfono / WhatsApp *</label>
              <input
                className="input"
                type="tel"
                value={captainPhone}
                onChange={e => setCaptainPhone(e.target.value)}
                placeholder="300 000 0000"
                required
              />
            </div>
            <div>
              <label className="label">Correo electrónico</label>
              <input
                className="input"
                type="email"
                value={captainEmail}
                onChange={e => setCaptainEmail(e.target.value)}
                placeholder="correo@ejemplo.com"
              />
            </div>
          </div>
        </div>

        {/* Jugadores */}
        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
            ⚽ Jugadores
            <span className="ml-2 text-sm font-normal text-gray-400">
              {players.filter(p => p.name.trim()).length}/{maxPlayers} — mínimo {minPlayers}
            </span>
          </h2>

          <div className="space-y-3">
            {players.map((p, i) => (
              <div key={i} className="flex gap-2 items-start">
                <div className="w-7 h-9 flex items-center justify-center text-xs text-gray-400 font-mono shrink-0">
                  {i + 1}
                </div>
                <input
                  className="input flex-1"
                  value={p.name}
                  onChange={e => updatePlayer(i, 'name', e.target.value)}
                  placeholder={`Jugador ${i + 1}`}
                />
                <input
                  className="input w-20"
                  type="number"
                  min="1"
                  max="99"
                  value={p.jersey_number}
                  onChange={e => updatePlayer(i, 'jersey_number', e.target.value)}
                  placeholder="#"
                  title="Número de camiseta"
                />
                {players.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePlayer(i)}
                    className="p-2 text-gray-300 hover:text-red-400 transition-colors"
                    title="Eliminar"
                  >
                    ✕
                  </button>
                )}
              </div>
            ))}
          </div>

          {players.length < maxPlayers && (
            <button
              type="button"
              onClick={addPlayer}
              className="text-sm text-green-600 font-medium hover:text-green-700 flex items-center gap-1"
            >
              + Agregar jugador
            </button>
          )}
        </div>

        {/* Comprobante de pago (opcional) */}
        <div className="card space-y-4">
          <h2 className="text-lg font-bold text-gray-800 border-b border-gray-100 pb-3">
            💳 Comprobante de pago <span className="text-sm font-normal text-gray-400">(opcional)</span>
          </h2>
          {tournament?.bank_info && (
            <div className="bg-gray-50 rounded-xl p-4 text-sm">
              <p className="font-semibold text-gray-700 mb-1">Datos para transferencia:</p>
              <pre className="text-gray-600 whitespace-pre-wrap font-mono text-xs">{tournament.bank_info}</pre>
            </div>
          )}
          <div>
            <label className="label">Número de referencia / comprobante</label>
            <input
              className="input"
              value={paymentRef}
              onChange={e => setPaymentRef(e.target.value)}
              placeholder="Ej: 123456789 o número de transacción"
            />
            <p className="text-xs text-gray-400 mt-1">
              También puedes enviar el comprobante por WhatsApp después de inscribirte.
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            ⚠️ {error}
          </div>
        )}

        <button type="submit" className="btn-primary w-full text-base py-4" disabled={submitting}>
          {submitting ? (
            <><span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> Inscribiendo...</>
          ) : '✅ Inscribir equipo'}
        </button>
      </form>
    </div>
  )
}
