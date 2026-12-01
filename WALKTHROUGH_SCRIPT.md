# Walkthrough script (3–5 minutes)

## 0:00–0:35 — Product and scope

Introduce Folio as a focused collaborative writing tool. Explain that the shipped slice emphasizes a complete create–edit–share–reopen loop and uses seeded identities to make evaluation immediate.

## 0:35–1:35 — Core editor

Create a document, rename it, add a heading and body copy, then demonstrate bold, italic, underline, and a list. Point out the explicit auto-save states and refresh the page to prove durable persistence.

## 1:35–2:10 — Import

Import a small Word document. Show that its filename becomes the title and its headings, emphasis, and lists become editable rich text. Mention the visible 5 MB Word limit and the `.txt`/`.md` alternatives.

## 2:10–3:00 — Sharing

Share the document with Maya Chen. Switch users from the top-right menu, show the document under **Shared with me**, edit it, and switch back to Ali. Point out that sharing and delete permissions are enforced in the API, not only hidden in the UI.

## 3:00–3:35 — Version history

Open History, identify the author and timestamp snapshots, and restore an older version. Explain why this was chosen as the single enhancement: it makes auto-save and asynchronous collaboration safer.

## 3:35–4:20 — Architecture and tradeoffs

Show the architecture diagram and three D1 tables. Explain the deliberate cuts: no real-time presence, comments, or production auth. With another 2–4 hours, add signed sessions, share roles/revocation, and request-level D1 integration tests.

## 4:20–4:40 — Verification

Show the passing lint, type-check, test, and production-build commands. Close on the live deployment and the one-minute fast review path in `SUBMISSION.md`.
