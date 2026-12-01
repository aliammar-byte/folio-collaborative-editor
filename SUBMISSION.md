# Folio submission

**Source repository:** https://github.com/aliammar-byte/folio-collaborative-editor

**Live product:** https://folio-collaborative-editor.pheonix666999.workers.dev

## Included

- Full source code for the responsive document editor and Worker API
- Durable D1 schema and migration
- Automated import safety and formatting tests
- `README.md` with verified setup, usage, quality, and deployment commands
- `ARCHITECTURE.md` with scope, boundaries, and tradeoffs
- `AI_WORKFLOW.md` with the required first-person workflow and verification note
- `LIVE_PRODUCT_URL.txt` with the deployed product URL
- `WALKTHROUGH_URL.txt` with the public three-minute Loom recording
- ADR for the identity and persistence decision
- GitHub Actions quality workflow
- Multi-stage non-root Dockerfile
- Walkthrough recording script in `WALKTHROUGH_SCRIPT.md`

Screenshots and a demo GIF are not included because the live deployment opens directly and requires no setup or credentials.

## Fast review path

1. Open the live product.
2. Import a `.txt`, `.md`, or `.docx` file and confirm it becomes an editable document.
3. Create a document as Ali Ammar and add rich formatting.
4. Share it with Maya Chen.
5. Switch to Maya from the top-right account menu.
6. Open the item under **Shared with me**, confirm the view-only state, and inspect its history.
7. Refresh to verify persistence, then download the document as Markdown or plain text.

## Demo users

No password is required.

| Name | Demo email | Role in suggested flow |
| --- | --- | --- |
| Ali Ammar | `ali@folio.demo` | Document owner |
| Maya Chen | `maya@folio.demo` | Collaborator |
| Noah Williams | `noah@folio.demo` | Additional collaborator |

## Scope status

All required product capabilities are complete, with version history, document export, and `.docx` import as focused enhancements. Real-time presence, comments, and production authentication were deliberately excluded. The next 2–4 hours would go to signed sessions, share revocation and roles, then D1-backed integration tests.
