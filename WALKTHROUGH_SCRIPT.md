# Walkthrough script (3 minutes)

## 0:00–0:15 — Product and scope

Introduce Folio as a focused collaborative editor. The shipped slice covers one complete workflow: create, format, save, share, and reopen a document. Seeded users make sharing immediately testable without registration.

## 0:15–1:05 — Main user flow and editor

As Ali Ammar, create and rename a document. Add a heading and short paragraph, then demonstrate bold, italic, underline, and a list. Wait for **Saved**, refresh, and reopen it to prove content and formatting persist in D1. Briefly show search and Markdown download.

## 1:05–1:30 — File import

Import a small `.docx` file and show that its title, headings, emphasis, and lists become editable. Mention the visible `.txt`, `.md`, and `.docx` support, file-size validation, and import sanitization.

## 1:30–2:05 — Sharing and version history

Share the document with Maya Chen, switch users, and open it under **Shared with me**. Edit it as Maya and open **History** to show the author and revisions. Refresh to demonstrate durable shared access. Explain that the API enforces ownership and access; the UI distinction is not the security boundary.

## 2:05–2:30 — Implementation decisions and deliberate cuts

Show the architecture diagram. Explain the key decisions: React and TypeScript for the UI, validated route handlers, Drizzle and D1 persistence, and seeded identities for a reviewable sharing model. Every meaningful save creates a revision.

State the deliberate cuts: no real-time cursors, comments, folders, or production authentication. I prioritized a reliable end-to-end handoff instead. Next, I would add signed sessions, share roles and revocation, and D1 integration tests.

## 2:30–2:50 — How AI supported development

Explain that I used OpenAI Codex to accelerate repetitive implementation, responsive debugging, deployment, and verification. I retained ownership of scope and architecture, rejected non-functional controls, replaced piecemeal mobile fixes with a deliberate responsive layout, and strengthened generated import logic with sanitization.

## 2:50–3:00 — Verification and close

Show the passing lint, type-check, six tests, build, and live deployment. Close by saying I manually verified the complete workflow and authorization behavior instead of assuming generated output was correct.
