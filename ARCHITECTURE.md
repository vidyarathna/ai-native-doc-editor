# Architecture Note

## Stack

| Layer | Choice | Reason |
|---|---|---|
| Backend | FastAPI | My comfort zone; async-ready, Pydantic validation included, auto docs |
| Database | SQLite via SQLAlchemy | Zero infra — single file, easy to inspect. Swap URL for Postgres in production |
| Frontend | React + Vite | Fast iteration, hot reload, straightforward component model |
| Editor | TipTap | Best React rich-text library for the scope — handles ProseMirror complexity, serializes cleanly to HTML |
| Deployment | Railway (backend) + Vercel (frontend) | Both support zero-config deploys from a GitHub push |

## Data model

Three tables:

```
users           — id, email, name
documents       — id, title, content (HTML), owner_id, created_at, updated_at
document_shares — id, document_id, shared_with_id, shared_at
                  UNIQUE(document_id, shared_with_id)
```

The content field stores TipTap's HTML output. This is intentional: HTML is portable, renderable without the editor, and already structured. An alternative would be TipTap's JSON format, which is more structured but requires the editor to render. For this scope, HTML is simpler and more debuggable.

## Auth approach

I skipped JWT/email auth and seeded three demo users instead. The frontend sends an `X-User-Id` header on every request; the backend resolves it to a User row. This isn't production auth, but it demonstrates the access control logic clearly, which is what matters here. The pattern is straightforward to replace with a proper JWT flow without touching any route business logic.

## Sharing model

- A document has one owner (the creator)
- Owners can share with any registered user by email
- Shared users can view and edit content but cannot share further or delete
- The sidebar shows owned and shared docs in separate sections with a "shared" badge

## What I prioritized

1. The editing experience — TipTap integration needed to feel solid and save reliably
2. The sharing flow — this is the most interesting product logic and the most testable
3. Clean API contracts — keeping the backend thin and the routes obvious
4. Documentation — tradeoff notes matter as much as code at this stage

## What I'd build next

- Postgres for production (swap `SQLALCHEMY_DATABASE_URL`, everything else stays)
- Proper JWT auth (issue token on login, verify on each request)
- Role-based sharing: read-only vs editor
- Document version history using a `document_revisions` table
- `.docx` upload support via `python-docx`
- WebSocket-based real-time collaboration (would need OT or CRDT)
