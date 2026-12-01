# Folio architecture note

## Product slice

I prioritized a complete collaborative handoff over breadth: one owner creates and formats a durable document, shares it, a second user finds it in a visibly separate collection, and both users can reopen and edit it. File import is a first-class document creation path rather than a disconnected attachment. Version history, Word import, and document export are focused enhancements that strengthen trust and file interoperability without expanding the collaboration model.

I intentionally excluded real-time cursors, comments, folders, and production authentication. Each adds a separate interaction or infrastructure surface and would reduce confidence in the core flow inside the assignment timebox.

## Boundaries

- `components/folio-app.tsx` owns browser editing, file reads, optimistic state, and debounced saves.
- `app/api/documents` owns validation, authorization, persistence, and response errors.
- `lib/documents.ts` centralizes access checks so read, save, and revision routes use the same rule.
- `db/schema.ts` defines documents, many-to-many shares, and append-only revision snapshots.
- D1 foreign keys cascade document deletion into shares and revisions.

## Access model

The app has three seeded identities so reviewers can demonstrate sharing without registration. Every request validates the identity header against that fixed set. Reads and writes require either `documents.owner_id = user` or a matching `shares` row. Only the owner can share or delete. The UI mirrors these restrictions, but the route handlers are the security boundary.

This model is intentionally demonstrative rather than production authentication. A production transition would replace the header with a signed session while preserving the document policy and schema.

## Reliability choices

- External writes are Zod-validated and bounded to a 120-character title and 500 KB of rich text.
- Imports accept `.txt` and `.md` under 1 MB and `.docx` under 5 MB. Text is escaped, while Word output is converted client-side and passed through the same strict rich-text sanitizer before persistence.
- Auto-save exposes `unsaved`, `saving`, `saved`, and `error` states.
- Each changed save captures a revision before returning success.
- Indexed owner and share-user columns keep the dashboard query predictable.

## Tradeoffs

The editor uses the browser editing surface to keep the product slice dependency-light. This is coherent for the required formatting set but lacks ProseMirror's normalized schema and collaborative transaction model. D1 is operationally excellent for this deployment, though a larger collaborative product would likely move to PostgreSQL and a dedicated real-time service.
