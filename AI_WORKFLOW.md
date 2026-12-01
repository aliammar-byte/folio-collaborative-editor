# AI-native workflow

I used OpenAI Codex as a development accelerator for targeted implementation, research, debugging, and verification tasks. I retained ownership of the product direction, architecture, code, documentation, and final submission.

## Where it sped up my work

- It accelerated implementation of the responsive editor, D1-backed APIs, document sharing, file conversion, and deployment configuration.
- It helped me compare practical approaches for Word import, Cloudflare persistence, access control, and responsive editor layouts.
- It reduced repetitive work during viewport checks, API verification, documentation review, and regression testing.

## What I changed or rejected

- I replaced incremental responsive CSS fixes with a deliberate mobile workspace layout after testing exposed horizontal overflow and cramped controls.
- I rejected decorative or non-functional menus and connected visible controls to real document actions.
- I changed imported Word output to sanitize generated HTML before it reaches the editor.
- I corrected duplicate shared-document listings and stale application-shell caching discovered during production verification.
- I kept collaboration asynchronous and used seeded demo users instead of adding real-time co-editing or a full identity provider, which would not improve the assignment's core workflow enough to justify the added scope.

## How I verified the result

- Ran ESLint, strict TypeScript checks, eight automated tests, production builds, and a Cloudflare deployment dry run.
- Confirmed the dependency audit reports zero known vulnerabilities.
- Tested the interface at desktop, tablet, and 390-pixel mobile widths, including navigation, dialogs, menus, editing, and overflow behavior.
- Exercised live API flows for creation, sharing, cross-user access, persistence, authorization failures, and cleanup.
- Verified the deployed page, styles, API health, and D1-backed persistence independently of the local environment.

All final product decisions, documentation, and submitted work are authored and reviewed by **Ali Ammar**.
