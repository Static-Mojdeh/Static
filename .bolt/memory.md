# Project memory

## Product intent & audience

- Educational reading platform for learners, built on Vite + React (JSX, Tailwind, lucide-react).
- Serves students, teachers, and admins (role-based accounts).
- Learners read digital books (PDFs with page-turning reader, audio, covers).
- Audience includes children — data minimization and safety are explicit priorities for the user.

## Brand personality & voice

- Friendly, plain-language explanations are valued; the user appreciates honest, accessible security/product answers (no overpromising).

## Visual design & UX direction

- Guest browsing allowed, but progress tracking is a signed-in feature — account-gated UX pattern for persistence.
- Admin panel is the management surface for books and user management (no hard-coded content).

## Decisions, constraints & rationale

- Backend is Supabase: database for accounts, book metadata, and reading tracking; Supabase Storage for book files (PDFs, audio, cover images). DB stores file URLs.
- Accounts store name, role (student/teacher/admin), and access window with start/end dates (memberships can expire).
- Reading tracking is per-user: page position, completion percentage, finished flag, bookmarks, likes, treasure hunt claims.
- Guests can read but progress is not saved (by design).
- Security posture (audited): RLS enabled on all tables; users can only read/write their own progress, bookmarks, and likes; no script-injection vectors, no hardcoded secrets, passwords handled entirely by Supabase Auth.
- Fixed privilege-escalation hole: profiles table locked so regular users can only update their display name; role changes only via an admin-only, checked path. Admin panel user management unaffected.
- Children's stored data kept minimal: display name and email only (no addresses, photos, birthdates).

## Open questions & assumptions

- Nothing hard-coded in the frontend; all content managed via admin panel — assume this pattern for new features.
- Expired access windows: exact enforcement behavior not yet confirmed.
- Optional future hardening the user may request: failed-login alerts, sign-up rate limiting.