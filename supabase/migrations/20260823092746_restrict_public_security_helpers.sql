/*
# Restrict public security helper functions

1. Purpose
- Prevent unauthenticated callers from invoking database helper functions through the public Data API.
- Preserve the signup trigger and authenticated admin policy checks.

2. Modified functions
- `public.handle_new_user()` remains available to its signup trigger, but is no longer executable by API roles.
- `public.is_admin()` remains executable by signed-in users because RLS policies call it, but is no longer executable anonymously.

3. Security changes
- Revoke default PUBLIC execution on both SECURITY DEFINER functions.
- Grant `is_admin()` only to the authenticated role required by admin checks.
- The functions keep their fixed `search_path` and existing authorization behavior.

4. Important notes
- No tables, rows, columns, or user data are deleted or changed.
- The signup trigger continues to create profiles because trigger execution does not depend on API EXECUTE grants.
*/

REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM anon;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM authenticated;

REVOKE EXECUTE ON FUNCTION public.is_admin() FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.is_admin() FROM anon;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;
