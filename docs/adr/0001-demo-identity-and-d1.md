# ADR 0001: Use seeded identities and D1 persistence

- Status: accepted
- Date: 2026-12-01

## Context

The evaluation needs a working owner/sharee flow with durable data, no paid dependency, and minimal reviewer setup. A complete authentication system would consume time without improving the core document workflow.

## Decision

Use three fixed demo identities selected in the UI and validated at the API boundary. Persist documents, grants, and revisions in Cloudflare D1 with Drizzle migrations.

## Consequences

Reviewers can prove the sharing model in one browser session. Authorization logic remains real and server-enforced, while identity proof is explicitly simulated. Production use requires signed authentication, CSRF protection, and share-management controls.
