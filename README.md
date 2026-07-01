# ⚽ Torneo Fútbol 7

App web para inscripción y gestión de equipos en torneos de fútbol 7.

🌐 **URL en vivo:** https://torneo-futbol7.netlify.app

---

## Stack

- **Frontend:** React 18 + Vite + Tailwind CSS
- **Backend/DB:** Supabase (PostgreSQL + Auth + RLS)
- **Deploy:** Netlify (CI/CD automático desde GitHub)

---

## Páginas

| Ruta | Descripción |
|------|-------------|
| `/` | Home — info del torneo, reglamento y premios |
| `/inscribirse` | Formulario de inscripción de equipo |
| `/estado` | Consulta del estado de inscripción por email |
| `/admin` | Panel de administración (protegido) |

---

## Variables de entorno

Crear un archivo `.env` en la raíz (ver `.env.example`):

```env
VITE_SUPABASE_URL=https://<ref>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon-key>
```

Estas variables ya están configuradas en Netlify para producción.

---

## Correr localmente

```bash
npm install
npm run dev
```

---

## Deploy

Cada push a `main` dispara un deploy automático en Netlify.

Build command: `npm run build`
Publish dir: `dist`

---

## Base de datos (Supabase)

Proyecto: **fut7** — `rlnszxmqwwkjlvenctes.supabase.co`

Tablas:
- `tournaments` — configuración del torneo activo
- `teams` — equipos inscritos
- `players` — jugadores por equipo

Schema completo: `supabase/schema.sql`

---

## Panel de Admin

Acceso en `/admin` con credenciales de Supabase Auth.

- Email: `santiagoaldarizv@gmail.com`
- Contraseña: *(cambiar desde Supabase Dashboard → Authentication → Users)*

Funciones del panel:
- Ver todos los equipos inscritos
- Aprobar / rechazar inscripciones
- Confirmar pago manual (transferencia bancaria)

---

## Estructura del proyecto

```
torneo-futbol7/
├── src/
│   ├── components/
│   │   └── Navbar.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Register.jsx
│   │   ├── Status.jsx
│   │   └── Admin.jsx
│   ├── lib/
│   │   └── supabase.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── supabase/
│   └── schema.sql
├── .env.example
├── netlify.toml
├── package.json
└── vite.config.js
```