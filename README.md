# EduPlatform - Udemy-like Learning Platform

A complete, production-ready Udemy-like application built with Vue 3, Cloudflare Workers, Hono, Drizzle ORM, and Turso/D1.

## Stack

| Layer | Technology |
|-------|------------|
| Frontend | Vue 3, Vite, TypeScript, Pinia, Vue Router, TailwindCSS |
| Backend | Cloudflare Workers, Hono, TypeScript |
| Database | Turso (libSQL) / Cloudflare D1 |
| ORM | Drizzle ORM |
| Auth | JWT (access + refresh tokens) |
| Validation | Zod |
| Email | Resend |

## Project Structure

```
APP_CURSOS/
├── apps/
│   ├── backend/          # Cloudflare Workers + Hono API
│   └── frontend/         # Vue 3 + Vite SPA
├── docs/
│   ├── ARCHITECTURE.md
│   ├── FLOW_DIAGRAMS.md
│   ├── DATABASE_SCHEMA.md
│   ├── FOLDER_STRUCTURES.md
│   ├── PRODUCTION_RECOMMENDATIONS.md
│   └── FUTURE_IMPROVEMENTS.md
└── package.json          # Workspace root
```

## Quick Start

### Prerequisites

- Node.js 18+
- npm or pnpm
- Wrangler CLI (`npm i -g wrangler`)
- Cloudflare account (for D1/Workers)

### 1. Install dependencies

```bash
npm install
```

### 2. Backend setup

```bash
cd apps/backend

# Create D1 database (first time)
wrangler d1 create eduplatform-db

# Update wrangler.toml with the database_id from output

# Apply schema locally
wrangler d1 execute eduplatform-db --local --file=./db/schema.sql

# Set secrets
wrangler secret put JWT_SECRET   # Use a strong random string
wrangler secret put RESEND_API_KEY  # Optional for email

# Run dev server
npm run dev
```

Backend runs at `http://localhost:8787`

### 3. Frontend setup

```bash
cd apps/frontend
npm run dev
```

Frontend runs at `http://localhost:5173` and proxies `/api` to the backend.

### 4. Create first user & promote to instructor

1. Register at `/auth/register`
2. To create courses, the user must have `instructor` role. For development, run:
   ```bash
   cd apps/backend
   wrangler d1 execute eduplatform-db --local --command "UPDATE users SET role='instructor' WHERE email='your@email.com'"
   ```

## API Endpoints

### Auth
- `POST /api/auth/register` - Register
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh token
- `POST /api/auth/logout` - Logout

### Courses (public)
- `GET /api/courses` - List published courses (paginated)
- `GET /api/courses/categories` - List categories
- `GET /api/courses/slug/:slug` - Get course by slug

### Courses (auth required)
- `POST /api/courses` - Create course (instructor)
- `GET /api/courses/:id` - Get course by id (owner sees draft)
- `PATCH /api/courses/:id` - Update course
- `DELETE /api/courses/:id` - Delete draft course
- `POST /api/courses/:id/submit-for-review` - Submit for review
- `POST /api/courses/:courseId/sections` - Add section
- `PATCH /api/courses/sections/:sectionId` - Update section
- `DELETE /api/courses/sections/:sectionId` - Delete section
- `POST /api/courses/sections/:sectionId/lessons` - Add lesson
- `PATCH /api/courses/lessons/:lessonId` - Update lesson
- `DELETE /api/courses/lessons/:lessonId` - Delete lesson

## Deployment

### Backend (Cloudflare Workers)
```bash
cd apps/backend
wrangler d1 migrations apply eduplatform-db --remote  # Or use schema.sql
wrangler deploy
```

### Frontend (Cloudflare Pages)
```bash
cd apps/frontend
npm run build
# Connect to Cloudflare Pages and set build output: dist
```

### Frontend (Vercel)
```bash
cd apps/frontend
npm run build
vercel --prod
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md) - System design and layers
- [Flow Diagrams](docs/FLOW_DIAGRAMS.md) - Request and feature flows
- [Database Schema](docs/DATABASE_SCHEMA.md) - Full schema reference
- [Folder Structures](docs/FOLDER_STRUCTURES.md) - Backend and frontend layout
- [Production Recommendations](docs/PRODUCTION_RECOMMENDATIONS.md) - Deployment checklist
- [Future Improvements](docs/FUTURE_IMPROVEMENTS.md) - Roadmap

## License

MIT
