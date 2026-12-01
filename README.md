# Folio

Folio is a calm, full-stack collaborative document editor for small teams that need to create, format, import, and share working drafts without setup friction.

**Source:** https://github.com/aliammar-byte/folio-collaborative-editor

**Live product:** https://folio-collaborative-editor.pheonix666999.workers.dev

## Problem and solution

Shared writing tools often make a simple review flow feel heavier than the document itself. Folio focuses on the smallest useful collaborative loop: create a document, write with familiar formatting, save automatically, share with a teammate, and reopen it later. Three built-in demo identities make the complete ownership and sharing flow testable in under a minute.

## Features

- Create, rename, delete, save, and reopen documents.
- Format content with headings, bold, italic, underline, and ordered or unordered lists.
- Auto-save edits after an 850 ms idle period with visible save status.
- Import `.txt` and `.md` files up to 1 MB or `.docx` files up to 5 MB as editable documents.
- Download documents as formatting-preserving Markdown or plain text.
- Share owner-controlled documents with a seeded teammate.
- Switch between three demo users to verify owned and shared access.
- Restore any of the 20 most recent saved versions.
- Search the current user's accessible documents.
- Use the responsive editor with keyboard focus states and reduced-motion support.

## Tech stack

| Technology | Why it is used |
| --- | --- |
| TypeScript 5.9 | Strict boundary and domain typing with strong current market demand. |
| React 19 + Next.js 16 | Mainstream component and full-stack application model with a large hiring ecosystem. |
| Vinext + Cloudflare Workers | Runs the Next.js-shaped application on an edge-native deployment target. |
| Cloudflare D1 | Durable SQLite-compatible persistence without paid infrastructure or reviewer setup. |
| Drizzle ORM | Typed SQL schema and immutable migrations with little runtime overhead. |
| Zod | Runtime validation at every write API boundary. |
| Mammoth | Converts Word `.docx` structure to clean semantic HTML before Folio sanitizes it. |
| Node test runner | Fast automated coverage for imports, exports, security, and structure preservation. |
| ESLint + TypeScript | Static quality gates in local development and CI. |

TipTap was the strongest editor-library alternative, but the timeboxed scope only needs a small formatting surface. A browser-native editing layer keeps the bundle and implementation focused. PostgreSQL would be the next persistence choice for multi-region concurrency, but D1 fits this deployment and evaluation workload better.

## Architecture

The client owns the editing interaction and debounced save state. Route handlers validate every mutation, enforce ownership or shared access, and write to D1. Each meaningful save creates a revision snapshot.

```mermaid
flowchart LR
    B[Browser editor] -->|JSON + demo user header| API[Next route handlers]
    API --> V[Zod validation]
    V --> A[Access policy]
    A --> D[(Cloudflare D1)]
    D --> DOC[documents]
    D --> SHR[shares]
    D --> REV[revisions]
```

See [ARCHITECTURE.md](./ARCHITECTURE.md) for priorities and tradeoffs.

## Prerequisites

- Node.js 22.16.0 or newer in the Node 22 line
- npm 10.9.2 or newer
- Git 2.50 or newer

## Getting started

From the extracted source folder:

```bash
npm ci
npm run build
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_absurd_captain_stacy.sql
npm run dev
```

Open `http://localhost:5173`. The first three commands install locked dependencies, generate the local worker configuration, and apply the schema. Run the migration only once for a given `.wrangler/state` directory.

## Configuration

No environment variables are required. The hosting manifest declares one provisioned D1 binding:

| Name | Purpose | Example | Required? |
| --- | --- | --- | --- |
| `DB` | D1 binding injected by local Wrangler or the hosting platform | `DB` | Yes |

The repository includes `.env.example` to make the no-secret local setup explicit.

## Usage

1. Open Folio as Ali Ammar and create or import a document.
2. Change the title, add rich text, and wait for the `Saved` indicator.
3. Select **Share**, grant Maya Chen access, then use the account menu to switch to Maya.
4. Open the document under **Shared with me**, edit it, and inspect **History**.
5. Download the current document as Markdown from the top bar, or choose Markdown or plain text from its three-dot menu.
6. Switch back to Ali to see the shared edit and the owner-only delete control.

API routes:

| Method | Route | Purpose |
| --- | --- | --- |
| `GET/POST/PATCH/DELETE` | `/api/documents` | List, create, save, and delete documents |
| `POST` | `/api/documents/share` | Grant a seeded user access; owner only |
| `GET/POST` | `/api/documents/revisions` | List and restore revisions |

All routes require a valid `x-demo-user` header (`ali`, `maya`, or `noah`). This is deliberately a demo identity boundary, not production authentication.

## Testing

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

The automated tests check that imported Markdown keeps supported structure, Word headings and emphasis convert to editable HTML, executable markup is escaped, exports preserve readable structure, and downloaded filenames are filesystem-safe. The production build also verifies route compilation and the deployable Worker artifact.

## Deployment

The app deploys as one Cloudflare Worker containing the frontend, API routes, and a D1 binding. It stays within Cloudflare's free Workers and D1 allowances and requires no paid service.

Authenticate once, apply migrations, and deploy:

```bash
npx wrangler login
npm run db:migrate:cloudflare
npm run deploy:cloudflare
```

`wrangler.jsonc` contains the non-secret D1 database identifier. For GitHub-based deployment, connect this repository in **Workers & Pages → Create → Import a repository**, use `npm run deploy:cloudflare` as the deploy command, and keep the production branch as `main`.

The multi-stage `Dockerfile` builds the app and runs the Worker as the non-root `node` user. To run it on a machine with Docker:

```bash
docker build -t folio .
docker run --rm -p 8787:8787 -v folio-data:/app/.wrangler folio
```

The container starts by applying the local D1 migration, then previews the built Worker. Docker was unavailable in the development environment, so these two container commands are documented but not locally verified. The hosted deployment is the preferred evaluation environment because it provisions durable D1 automatically.

## Project structure

```text
.
├── app/
│   ├── api/documents/       # Validated document, share, and revision routes
│   ├── globals.css          # Responsive product design system
│   └── page.tsx             # Application entry point
├── components/folio-app.tsx # Editor and collaboration experience
├── db/                      # Drizzle database access and schema
├── drizzle/                 # Immutable D1 migration
├── lib/                     # Users, access helpers, and safe import conversion
├── tests/                   # Node test-runner coverage
├── docs/adr/                # Architectural decision records
├── ARCHITECTURE.md          # Scope and system design note
├── AI_WORKFLOW.md           # First-person workflow and verification note
└── SUBMISSION.md            # Reviewer-facing inventory and demo path
```

## Roadmap and known limitations

- Demo identities are intentionally seeded; production would use signed sessions and CSRF protection.
- Collaboration is asynchronous. Live cursors and conflict-free editing need WebSockets plus a CRDT such as Yjs.
- Word import preserves semantic content such as headings, emphasis, and lists, but intentionally omits images, comments, tracked changes, and page-level layout.
- Revision snapshots are capped to 20 in the interface but are not pruned from storage.
- The browser editing command API is compact for this exercise; a production editor would use TipTap/ProseMirror for deterministic document schemas.

With another 2–4 hours, I would replace demo identity headers with authenticated sessions, add share revocation and viewer/editor roles, then add request-level integration tests against a local D1 database.

## License and author

MIT License. Built by **Ali Ammar** (`ali.ammar.dev.tech@gmail.com`).
