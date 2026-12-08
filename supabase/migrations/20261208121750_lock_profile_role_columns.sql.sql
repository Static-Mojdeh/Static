/*
# Lock down profile columns users must not control

1. Problem
- The profiles_self_update policy allows a user to update every column of their
  own profile row, including role, access_starts_at and access_ends_at.
  A signed-in student could promote themselves to admin through the Data API.

2. Fix
- Revoke table-wide UPDATE on profiles from authenticated.
- Grant UPDATE on display_name only (the one user-owned field).
- Admin role changes move into a SECURITY DEFINER function that verifies the
  caller is an admin before writing, derived from auth.uid().

3. Notes
- No rows or columns are removed; existing data is unchanged.
- is_admin() EXECUTE for authenticated is intentional: RLS policies call it on
  behalf of the calling role, and it only reports the caller's own admin status.
*/

REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (display_name) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.set_user_role(p_user uuid, p_role text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  ) THEN
    RAISE EXCEPTION 'Not authorized';
  END IF;

  IF p_role NOT IN ('student','teacher','admin') THEN
    RAISE EXCEPTION 'Invalid role';
  END IF;

  UPDATE public.profiles
  SET role = p_role, updated_at = now()
  WHERE id = p_user;
END;
$$;

REVOKE EXECUTE ON FUNCTION public.set_user_role(uuid, text) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.set_user_role(uuid, text) FROM anon;
GRANT EXECUTE ON FUNCTION public.set_user_role(uuid, text) TO authenticated;