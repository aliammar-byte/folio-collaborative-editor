# Folio walkthrough script (3 minutes)

## 0:00–0:15 — Introduction

Hi, I’m Ali, and this is Folio, a simple document editor for small teams. I focused on one complete journey: create, format, save, share, and reopen a document.

## 0:15–1:00 — Creating and editing a document

I’ll create and rename a document, then add a heading and some text. The toolbar provides familiar formatting such as bold, italic, underline, and lists.

Folio saves automatically and shows when saving is complete. After I refresh, the document and its formatting are still here. I can also search or download it.

## 1:00–1:25 — Importing a file

I’ll import this Word file. Its filename becomes the title, while its headings, bold text, and lists remain editable. Folio also accepts plain-text and Markdown files, checks their size, and cleans imported content before saving it.

## 1:25–1:55 — Sharing with another person

Now I’ll share the document with Maya and switch users from this menu. It appears under “Shared with me,” separate from documents Maya owns.

Maya can read and download it but cannot change it. History remains visible so she can understand earlier versions. The server blocks editing and restoring for shared users, so the view-only rule is not merely visual.

## 1:55–2:25 — How the application works

The README diagram shows the flow simply. The browser sends an action to the server, which checks the information and the person’s permission before storing it in the database. Documents, sharing access, and previous versions are kept separately.

The key decision that shaped the project was using three built-in demo users instead of building account registration. This made ownership and sharing immediately testable within the timebox, while secure login remains the clear next step.

## 2:25–2:40 — What I intentionally left out

I deliberately left out live cursors, comments, folders, and real login. I prioritized the main journey. Next, I would add secure login, sharing roles and removal, and deeper database tests.

## 2:40–2:55 — How AI supported my work

I used OpenAI Codex to speed up repetitive coding, mobile debugging, deployment, and testing. I made the product decisions myself, rejected controls that only looked functional, redesigned the mobile layout, and strengthened imported-file handling instead of accepting suggestions without review.

## 2:55–3:00 — Closing

Finally, I verified Folio with code checks, eight automated tests, a production build, and manual testing of the complete live journey.
