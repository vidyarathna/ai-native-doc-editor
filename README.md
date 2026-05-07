# DocCollab — Collaborative Document Editor

A lightweight Google Docs-inspired document editor with rich-text editing, file upload, and sharing. Built with FastAPI + React in a 4–5 hour timebox.

**Live demo:** https://your-deployment-url.com  
**Test accounts:** vidya@example.com · divya@example.com · kavya@example.com (no passwords needed)

---

## What works

- Create, rename, edit, and delete documents
- Rich-text formatting: bold, italic, underline, H1/H2/H3, bullet and numbered lists
- Upload `.txt` or `.md` files — they become editable documents
- Share documents with other users by email
- Revoke access
- Sidebar shows "My documents" and "Shared with me" separately
- Auto-save on every keystroke (debounced 800ms)
- Persists across refresh (SQLite)

## What's intentionally not built

- Real-time collaboration (WebSockets/CRDT) — too broad for this timebox
- Email-based authentication — I seeded 3 demo users instead; the auth pattern is clearly extensible
- Role-based permissions (read-only vs editor) — only owner/shared distinction for now
- `.docx` upload — would need python-docx parsing; `.txt` and `.md` cover the demo case cleanly

---

## Local setup

### Requirements

- Python 3.11+
- Node 18+

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

API runs at `http://localhost:8000`. The SQLite database (`doccollab.db`) is created automatically on first run. Demo users are seeded on the first `/auth/users` call.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`.

If you're running the backend somewhere other than localhost:8000, create a `.env` file in `frontend/`:

```
VITE_API_URL=https://your-backend-url.com
```

### Running tests

```bash
cd backend
pytest test_sharing.py -v
```

---

## Supported file types for upload

Only `.txt` and `.md` files are accepted. Files must be UTF-8 encoded and under 1 MB. The filename (without extension) becomes the document title.

---

## Demo walkthrough

1. Open the app — pick "Vidya" to sign in
2. Click **New** to create a document, type something with formatting
3. Click the **Share** button → enter `divya@example.com`
4. Sign out, sign in as Divya — you'll see the document under "Shared with me"
5. Try uploading a `.txt` file using the upload button in the sidebar
