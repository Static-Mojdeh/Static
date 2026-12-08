# Project memory

## Product intent & audience

- Educational reading platform for learners, built on Vite + React (JSX, Tailwind, lucide-react).
- Serves students, teachers, and admins (role-based accounts).
- Learners read digital books (PDFs with page-turning reader, audio, covers).

## Brand personality & voice

- Friendly, plain-language explanations are valued (user asked simple product questions; assistant answered in accessible terms).

## Visual design & UX direction

- Guest browsing allowed, but progress tracking is a signed-in feature — account-gated UX pattern for persistence.
- Admin panel is the management surface for books (no hard-coded content).

## Decisions, constraints & rationale

- Backend is Supabase: database for accounts, book metadata, and reading tracking; Supabase Storage for book files (PDFs, audio, cover images). DB stores file URLs.
- Accounts store name, role (student/teacher/admin), and access window with start/end dates (memberships can expire).
- Reading tracking is per-user: page position, completion percentage, finished flag, bookmarks, likes, treasure hunt claims.
- Guests can read but progress is not saved (by design).

## Open questions & assumptions

- Nothing hard-coded in the frontend; all content managed via admin panel — assume this remains the pattern for new features.
- Expired access windows: exact enforcement behavior not yet confirmed.