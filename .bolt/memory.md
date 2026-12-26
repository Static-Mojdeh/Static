# Project memory

## Product intent & audience

- The Static Online School (thestaticschool.org): educational platform for children/teens on Vite + React (JSX, Tailwind, lucide-react).
- Serves students, teachers, and admins (role-based accounts); audience includes children — safety and data minimization are explicit priorities.
- Learners read digital books (PDFs, page-turning reader, audio, covers) and watch educational video in a "Cinema" section.
- Content is CEFR-leveled (Pre-A1 through C2, Easy/Core tiers) — used across library and Cinema.

## Brand personality & voice

- Own "The Static" brand throughout — never third-party streaming branding.
- Honest, plain-language communication; no fake content, fake ratings, or dead buttons — empty states are truthful and beautifully designed.

## Visual design & UX direction

- Cinema redesigned as streaming-style page (own component, `src/components/CinemaPage.tsx`): midnight navy/charcoal canvas, cinematic hero with backdrop, elegant overlay (title, synopsis, level chip), Watch button only when a published, playable episode exists.
- Horizontal scroll rows: landscape 16:9 series cards, arrow + touch navigation, subtle hover/focus lift; responsive mobile layout; clean typography, generous spacing.
- Tabs/filters by level (All, Pre-A1…C2 Core) and kids-friendly genres (Adventure, Comedy, Mystery, Friendship, Fantasy); empty rows hidden; title search; one card per series; detail view with ordered season/episode list, duration, poster, level, genre; standalone films supported.
- Honest empty state pattern: "Something wonderful is coming to the Cinema" + preview-only sample shelf (labeled, no fake records) when no published videos exist.
- Guest browsing allowed; progress tracking is a signed-in feature.
- Admin panel is the sole management surface — nothing hard-coded in the frontend.
- Prefer CSS + existing assets over external imagery; no analytics/tracking cookies, no autoplay audio, no downloads.

## Decisions, constraints & rationale

- Backend is Supabase: DB for accounts, book/video metadata, reading tracking; Supabase Storage for files (PDFs, audio, covers), URLs stored in DB.
- Accounts store name, role (student/teacher/admin), access window with start/end dates (memberships can expire).
- Reading tracking per-user: page position, completion %, finished flag, bookmarks, likes, treasure hunt claims.
- Security posture (audited): RLS on all tables; users read/write only their own progress/bookmarks/likes; no injection vectors, no hardcoded secrets; passwords fully via Supabase Auth.
- Profiles table locked so regular users can only update display name; role changes only via admin-only checked path.
- Children's stored data minimal: display name + email only.
- Cinema rebuild (staged in preview, not published; pre-change state kept in Version History for rollback):
  - Only Cinema's visual layout replaced; all other pages, routes, DB rows, storage, auth, and RLS untouched. `/library` verified unchanged.
  - New `src/lib/player.ts` player adapter layer: current playback path plus a Mux adapter stub for future signed playback — no Mux credentials, no public URLs, no weakened access. Keep this adapter pattern for future video work.
  - Draft/unpublished videos stay private (only published items load); video metadata and series/episode ordering manageable via existing admin controls.
  - Cinema nav/page visibility uses existing settings (was already active).

## Open questions & assumptions

- Expired access windows: exact enforcement behavior not yet confirmed.
- Mux signed playback: future server-side integration expected; adapter interface ready but untested against real Mux.
- Optional hardening the user may request later: failed-login alerts, sign-up rate limiting.
- Cinema currently has zero published videos; empty state is live until approved content arrives — never publish drafts or test videos.