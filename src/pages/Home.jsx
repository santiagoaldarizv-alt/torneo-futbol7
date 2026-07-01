import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'

function formatDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleDateString('es-CO', {
    day: 'numeric', month: 'long', year: 'numeric',
  })
}

function formatCurrency(amount) {
  if (!amount) return '$0'
  return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(amount)
}

const STATUS_LABELS = {
  open:        { label: 'Inscripciones abiertas', color: 'bg-green-100 text-green-800' },
  closed:      { label: 'Inscripciones cerradas', color: 'bg-red-100 text-red-800' },
  in_progress: { label: 'Torneo en curso',        color: 'bg-blue-100 text-blue-800' },
  finished:    { label: 'Finalizado',              color: 'bg-gray-100 text-gray-700' },
}

export default function Home() {
  const [tournament, setTournament] = useState(null)
  const [teams, setTeams]           = useState([])
  const [loading, setLoading]       = useState(true)

  useEffect(() => {
    async function load() {
      const [{ data: t }, { data: ts }] = await Promise.all([
        supabase.from('tournaments').select('*').limit(1).single(),
        supabase.from('teams').select('id, team_name, captain_name, payment_status, created_at').order('created_at'),
      ])
      setTournament(t)
      setTeams(ts || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-64">
        <div className="w-8 h-8 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  const t = tournament
  const statusInfo = STATUS_LABELS[t?.status] || STATUS_LABELS.open
  const confirmedTeams = teams.filter(t => t.payment_status === 'confirmed').length
  const spotsLeft = (t?.max_teams || 16) - confirmedTeams

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-10">

      {/* Hero */}
      <section className="relative bg-green-800 text-white rounded-3xl overflow-hidden p-8 md:p-12">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_50%,white,transparent)]" />
        <div className="relative z-10">
          <span className={`inline-block text-xs font-bold px-3 py-1 rounded-full mb-4 ${statusInfo.color}`}>
            {statusInfo.label}
          </span>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-2">
            ⚽ {t?.name}
          </h1>
          {t?.edition && (
            <p className="text-green-200 text-lg font-medium mb-4">Edición {t.edition}</p>
          )}
          <p className="text-green-100 text-base max-w-xl mb-6 leading-relaxed">{t?.description}</p>

          <div className="flex flex-wrap gap-3">
            {t?.status === 'open' && (
              <Link to="/inscribirse" className="btn-primary bg-yellow-400 text-gray-900 hover:bg-yellow-300 text-base px-8 py-3">
                Inscribir mi equipo
              </Link>
            )}
            <Link to="/estado" className="btn-secondary border-white text-white hover:bg-white/10 text-base px-6 py-3">
              Ver estado de mi equipo
            </Link>
          </div>
        </div>
      </section>

      {/* Datos clave */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { icon: '📅', label: 'Fecha inicio', value: formatDate(t?.tournament_start_date) },
          { icon: '⏰', label: 'Cierre inscripciones', value: formatDate(t?.registration_deadline) },
          { icon: '💰', label: 'Inscripción', value: formatCurrency(t?.inscription_cost) },
          { icon: '🏟️', label: 'Cupos disponibles', value: spotsLeft > 0 ? `${spotsLeft} de ${t?.max_teams}` : 'Sin cupos' },
        ].map(({ icon, label, value }) => (
          <div key={label} className="card text-center">
            <div className="text-3xl mb-1">{icon}</div>
            <div className="text-xs text-gray-500 font-medium uppercase tracking-wide">{label}</div>
            <div className="text-sm font-bold text-gray-800 mt-0.5">{value}</div>
          </div>
        ))}
      </section>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Reglamento */}
        <div className="card">
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
            📋 Reglamento
          </h2>
          <div className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
            {t?.rules || 'Próximamente...'}
          </div>
        </div>

        {/* Premios + Ubicación + Contacto */}
        <div className="space-y-4">
          {t?.prize_info && (
            <div className="card">
              <h2 className="text-xl font-bold text-gray-800 mb-3 flex items-center gap-2">
                🏆 Premios
              </h2>
              <div className="text-sm text-gray-600 whitespace-pre-line leading-relaxed">
                {t.prize_info}
              </div>
            </div>
          )}

          {t?.location && (
            <div className="card">
              <h2 className="text-lg font-bold text-gray-800 mb-1 flex items-center gap-2">
                📍 Sede
              </h2>
              <p className="text-sm text-gray-600">{t.location}</p>
            </div>
          )}

          {(t?.contact_whatsapp || t?.contact_phone) && (
            <div className="card">
              <h2 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                📲 Contacto
              </h2>
              {t.contact_whatsapp && (
                <a
                  href={`https://wa.me/${t.contact_whatsapp.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 text-sm text-green-700 font-medium hover:underline"
                >
                  <span>💬</span> WhatsApp: {t.contact_whatsapp}
                </a>
              )}
              {t.contact_phone && (
                <p className="text-sm text-gray-600 mt-1">📞 {t.contact_phone}</p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Equipos inscritos */}
      <div className="card">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          👕 Equipos inscritos
          <span className="ml-auto text-sm font-normal text-gray-400">{confirmedTeams} confirmados</span>
        </h2>
        {teams.length === 0 ? (
          <p className="text-sm text-gray-400 text-center py-6">Aún no hay equipos inscritos. ¡Sé el primero!</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 uppercase tracking-wide border-b border-gray-100">
                  <th className="pb-2 font-medium">#</th>
                  <th className="pb-2 font-medium">Equipo</th>
                  <th className="pb-2 font-medium hidden sm:table-cell">Capitán</th>
                  <th className="pb-2 font-medium">Pago</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {teams.map((team, i) => (
                  <tr key={team.id} className="hower:bg-gray-50">
                    <td className="py-2.5 pr-3 text-gray-400 font-mono text-xs">{i + 1}</td>
                    <td className="py-2.5 font-semibold text-gray-800">{team.team_name}</td>
                    <td className="py-2.5 text-gray-500 hidden sm:table-cell">{team.captain_name}</td>
                    <td className="py-2.5">
                      {team.payment_status === 'confirmed' && <span className="badge-confirmed">✓ Confirmado</span>}
                      {team.payment_status === 'pending'   && <span className="badge-pending">⏳ Pendiente</span>}
                      {team.payment_status === 'rejected'  && <span className="badge-rejected">✗ Rechazado</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CTA final */}
      {t?.status === 'open' && spotsLeft > 0 && (
        <div className="text-center py-6">
          <p className="text-gray-500 text-sm mb-4">
            Solo quedan <strong className="text-green-700">{spotsLeft} cupos</strong>. ¡No te quedes por fuera!
          </p>
          <Link to="/inscribirse" className="btn-primary text-base px-10 py-4 text-lg">
            ¡Inscribir mi equipo ahora!
          </Link>
        </div>
      )}
    </div>
  )
}
