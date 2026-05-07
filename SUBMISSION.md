# Submission

## What's included

| File / Folder | Description |
|---|---|
| `backend/` | FastAPI app — routes, models, schemas, tests |
| `frontend/` | React + Vite app with TipTap editor |
| `README.md` | Local setup instructions, supported features, demo walkthrough |
| `ARCHITECTURE.md` | Stack decisions, data model, prioritization rationale |
| `AI_WORKFLOW.md` | AI tools used, what was changed, how correctness was verified |
| `SUBMISSION.md` | This file |
| `video.txt` | Walkthrough video link |

## Live URL

## Deployment Status

A live deployment was attempted using multiple free-tier hosting providers (Railway and Render), but account-level free resource limits prevented successful public deployment within the assignment timebox.

The application is fully functional locally and can be run in under 5 minutes using the provided setup instructions.

A complete walkthrough video demonstrating all core functionality is included.

| Name | Email |
|---|---|
| Vidya | vidya@example.com |
| Divya | divya@example.com |
| Kavya | kavya@example.com |

No passwords needed — click the name to sign in.

## Sharing demo flow

1. Sign in as Vidya
2. Create a document, write something, format it
3. Click **Share** → enter `divya@example.com`
4. Sign out → sign in as Divya
5. See the document under "Shared with me" in the sidebar

## What's working

- Document creation, editing, rename, delete
- Rich-text formatting (bold, italic, underline, H1/H2/H3, bullet lists, numbered lists)
- File upload (.txt and .md → new editable document)
- Sharing by email with access revocation
- Owned vs shared distinction in sidebar
- Auto-save with debouncing
- Persistence across page refresh

## What's incomplete / out of scope

- Real-time collaboration — would need WebSockets + OT/CRDT, out of timebox
- Role-based permissions — only owner/shared distinction, no read-only mode

## Skills & technologies demonstrated

### Backend

- FastAPI — REST API design, dependency injection, middleware
- SQLAlchemy ORM — models, relationships, migrations, UniqueConstraint
- Pydantic v2 — request/response validation, ConfigDict
- SQLite — zero-config persistence, swap-ready for Postgres
- Python — async patterns, file handling, error propagation

### Frontend

- React 18 — hooks (useState, useEffect, useCallback, useRef), component composition
- TipTap — ProseMirror-based rich text editor, extension system
- Vite — modern build tooling, env variable handling
- Vanilla CSS — no framework, custom design system with CSS variables

### Architecture & engineering

- REST API design — clean resource naming, proper HTTP status codes (201, 204, 403, 409)
- Access control — owner vs shared distinction, enforced at the API layer
- Debounced autosave — 800ms delay, save status indicator
- File upload — multipart form, extension + encoding validation
- Pytest — fixture-based testing, dependency override pattern for isolated DB
- Docker-ready structure — single requirements.txt, no global state
- .docx upload — scoped to .txt and .md for this submission
- Email auth — demo users are seeded; auth pattern is extensible to JWT

## What I'd build next (2–4 more hours)

1. Proper JWT auth with password hashing
2. Read-only vs editor permission modes
3. Document version history
4. .docx file upload support via python-docx
