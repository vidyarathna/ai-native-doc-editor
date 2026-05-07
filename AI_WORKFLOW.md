# AI Workflow Note

## Tools used

- **Claude (Anthropic)** — architecture planning, boilerplate generation, documentation drafts
- **GitHub Copilot** — inline completions while writing route handlers and React components

---

## Where AI materially sped things up

**Scaffolding the FastAPI structure.** I described the data model and asked Claude to generate the SQLAlchemy models and Pydantic schemas. Getting the relationship definitions and `UniqueConstraint` syntax right without consulting docs would have taken 20–30 minutes. AI cut that to about 5.

**TipTap integration.** I hadn't used TipTap before. I asked Claude to show me how to wire up the `useEditor` hook with `StarterKit`, `Underline`, and `Placeholder` extensions, and how to debounce the `onUpdate` callback for autosave. The output was mostly correct — I adjusted the debounce timing from 1000ms to 800ms and changed how I was calling `getHTML()` vs `getJSON()` after seeing the actual output.

**Test setup.** Writing Pytest fixtures with an in-memory SQLite override for FastAPI's dependency injection is verbose but formulaic. Claude generated the boilerplate; I wrote the actual test assertions myself.

**Documentation.** Architecture note and README first drafts came from AI, based on the decisions I'd already made. I rewrote most of the "what I prioritized" section and all the tradeoff reasoning — AI tends to be too balanced and hedged there.

---

## What I changed or rejected

**Rejected: JWT auth.** Claude's first suggestion was to implement a full JWT flow with password hashing. I decided against it — it would have added 45 minutes of scope that wasn't really being evaluated here. I replaced it with the seeded-user + header approach and documented the tradeoff clearly.

**Rejected: TipTap JSON format.** AI initially suggested storing content as TipTap's JSON schema rather than HTML. After thinking it through, I disagreed — HTML is more portable, easier to inspect in a database, and avoids a runtime dependency on TipTap for rendering. Storing JSON would tie the content format to one editor library forever.

**Changed: error handling in the upload route.** The generated route only checked content-type from the header, which is trivially spoofable. I added the extension check as a second gate and made the error messages specific enough to be helpful in the UI.

**Changed: frontend state management.** AI suggested using a context provider for current user state. For an app this small, I kept it as prop drilling from `App.jsx` — context would have been over-engineering. Simpler is easier to follow during a code review.

---

## How I verified correctness

- Ran the full test suite (`pytest -v`) after every backend change
- Manually tested the complete user flow: create → edit → save → reload → share → switch user → verify access
- Checked the share uniqueness constraint by trying to share twice and confirming 409
- Verified the access control by trying to GET a document as a user with no access and confirming 403
- For the frontend, I tested in Chrome and checked that the toolbar state updates correctly for each formatting type (easy to get wrong with TipTap's `isActive` API)

The AI-generated code was a starting point, not a final answer. I read every line before committing it.
