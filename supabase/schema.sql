-- ============================================================
-- TORNEO FÚTBOL 7 — Schema Supabase
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- Extensión UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================
-- TABLAS
-- ============================================================

-- Configuración del torneo (una fila por torneo)
CREATE TABLE IF NOT EXISTS tournaments (
  id                      UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name                    TEXT NOT NULL DEFAULT 'Torneo Fútbol 7',
  edition                 TEXT DEFAULT '2026',
  description             TEXT,
  rules                   TEXT,
  inscription_cost        NUMERIC(12,0) DEFAULT 0,
  bank_info               TEXT,                         -- datos para transferencia
  registration_deadline   TIMESTAMPTZ,
  tournament_start_date   TIMESTAMPTZ,
  location                TEXT,
  max_teams               INTEGER DEFAULT 16,
  min_players             INTEGER DEFAULT 7,
  max_players             INTEGER DEFAULT 12,
  status                  TEXT DEFAULT 'open'
                            CHECK (status IN ('open','closed','in_progress','finished')),
  contact_phone           TEXT,
  contact_whatsapp        TEXT,
  prize_info              TEXT,
  created_at              TIMESTAMPTZ DEFAULT NOW(),
  updated_at              TIMESTAMPTZ DEFAULT NOW()
);

-- Equipos inscritos
CREATE TABLE IF NOT EXISTS teams (
  id                    UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tournament_id         UUID REFERENCES tournaments(id) ON DELETE CASCADE,
  team_name             TEXT NOT NULL,
  captain_name          TEXT NOT NULL,
  captain_phone         TEXT NOT NULL,
  captain_email         TEXT,
  jersey_color          TEXT,
  payment_status        TEXT DEFAULT 'pending'
                          CHECK (payment_status IN ('pending','confirmed','rejected')),
  payment_reference     TEXT,                           -- número de comprobante
  admin_notes           TEXT,
  created_at            TIMESTAMPTZ DEFAULT NOW()
);

-- Jugadores por equipo
CREATE TABLE IF NOT EXISTS players (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  team_id       UUID REFERENCES teams(id) ON DELETE CASCADE,
  name          TEXT NOT NULL,
  jersey_number INTEGER,
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE tournaments  ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams        ENABLE ROW LEVEL SECURITY;
ALTER TABLE players      ENABLE ROW LEVEL SECURITY;

-- Tournaments: lectura pública, escritura solo autenticados (admin)
CREATE POLICY "tournaments_select_public"
  ON tournaments FOR SELECT USING (true);

CREATE POLICY "tournaments_insert_admin"
  ON tournaments FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "tournaments_update_admin"
  ON tournaments FOR UPDATE
  USING (auth.role() = 'authenticated');

-- Teams: inserción pública (registro), lectura pública, gestión por admin
CREATE POLICY "teams_select_public"
  ON teams FOR SELECT USING (true);

CREATE POLICY "teams_insert_public"
  ON teams FOR INSERT WITH CHECK (true);

CREATE POLICY "teams_update_admin"
  ON teams FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "teams_delete_admin"
  ON teams FOR DELETE
  USING (auth.role() = 'authenticated');

-- Players: inserción pública, lectura pública, eliminación por admin
CREATE POLICY "players_select_public"
  ON players FOR SELECT USING (true);

CREATE POLICY "players_insert_public"
  ON players FOR INSERT WITH CHECK (true);

CREATE POLICY "players_delete_admin"
  ON players FOR DELETE
  USING (auth.role() = 'authenticated');

-- ============================================================
-- DATOS INICIALES — Editar antes de ejecutar
-- ============================================================

INSERT INTO tournaments (
  name,
  edition,
  description,
  rules,
  inscription_cost,
  bank_info,
  registration_deadline,
  tournament_start_date,
  location,
  max_teams,
  min_players,
  max_players,
  status,
  contact_phone,
  contact_whatsapp,
  prize_info
) VALUES (
  'Torneo Fútbol 7',
  '2026',
  'El mejor torneo de fútbol 7 de la región. ¡Arma tu equipo, inscríbete y a demostrar quién manda en la cancha!',
  '• Plantilla: mínimo 7, máximo 12 jugadores
• Partidos: 2 tiempos de 20 minutos con 5 min de descanso
• Cancha: grass sintético
• 3 pts victoria · 1 pt empate · 0 pts derrota
• Clasifican los 8 mejores a cuartos de final
• Se permiten 3 cambios por partido
• Tarjeta roja: suspensión automática 1 partido
• El balón oficial lo suministra la organización
• Uniforme obligatorio con número en camiseta',
  150000,
  'Banco: Bancolombia
Tipo de cuenta: Ahorros
Número: 123-456789-00
Titular: Nombre Organizador
Nequi / Daviplata: 300 000 0000',
  '2026-07-31 23:59:59+00',
  '2026-08-15 09:00:00+00',
  'Cancha El Barrio — Cra. 10 # 45-20',
  16,
  7,
  12,
  'open',
  '+57 300 000 0000',
  '+57 300 000 0000',
  '🏆 1.er lugar: $500.000 + trofeo
🥈 2.do lugar: $200.000 + medallas
🥉 3.er lugar: $100.000 + medallas
⚽ Goleador del torneo: $50.000'
);
