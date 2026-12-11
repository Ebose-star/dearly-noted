ALTER TABLE public.letters
  ADD COLUMN user_id uuid,
  ADD COLUMN claim_token uuid NOT NULL DEFAULT gen_random_uuid(),
  ADD COLUMN open_count integer NOT NULL DEFAULT 0,
  ADD COLUMN first_opened_at timestamptz;

CREATE INDEX letters_user_id_created_idx ON public.letters (user_id, created_at DESC);
CREATE INDEX letters_created_at_idx ON public.letters (created_at);

-- Like create_letter, but links the letter to the signed-in caller (if any) and
-- hands guests a claim token so they can save the letter after signing in.
CREATE FUNCTION public.seal_letter(
  _recipient text, _message text, _sender text,
  _paper text, _font text, _seal text, _secret_message text
) RETURNS TABLE (id uuid, claim_token uuid)
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  INSERT INTO public.letters AS l (recipient, message, sender, paper, font, seal, secret_message, user_id)
  VALUES (btrim(_recipient), btrim(_message), btrim(_sender), _paper, _font, _seal,
          NULLIF(btrim(COALESCE(_secret_message, '')), ''), (SELECT auth.uid()))
  RETURNING l.id, CASE WHEN l.user_id IS NULL THEN l.claim_token END
$$;

CREATE FUNCTION public.claim_letter(_id uuid, _claim_token uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  claimed uuid;
BEGIN
  IF uid IS NULL THEN
    RETURN false;
  END IF;
  UPDATE public.letters l
     SET user_id = uid
   WHERE l.id = _id AND l.claim_token = _claim_token AND l.user_id IS NULL
  RETURNING l.id INTO claimed;
  RETURN claimed IS NOT NULL;
END;
$$;

CREATE FUNCTION public.get_my_letters()
RETURNS TABLE (
  id uuid, recipient text, preview text, paper text, font text, seal text,
  created_at timestamptz, first_opened_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT l.id, l.recipient, left(l.message, 160), l.paper, l.font, l.seal, l.created_at, l.first_opened_at
  FROM public.letters l
  WHERE l.user_id = (SELECT auth.uid())
  ORDER BY l.created_at DESC
  LIMIT 200
$$;

-- Counts an envelope opening; the sender re-reading their own letter is ignored.
CREATE FUNCTION public.mark_letter_opened(_id uuid)
RETURNS void
LANGUAGE sql
VOLATILE
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.letters l
     SET open_count = l.open_count + 1,
         first_opened_at = COALESCE(l.first_opened_at, now())
   WHERE l.id = _id
     AND (l.user_id IS NULL OR l.user_id IS DISTINCT FROM (SELECT auth.uid()))
$$;

CREATE FUNCTION public.get_admin_stats()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT jsonb_build_object(
    'total_letters', (SELECT count(*) FROM public.letters),
    'envelopes_opened', (SELECT count(*) FROM public.letters WHERE first_opened_at IS NOT NULL),
    'total_opens', (SELECT COALESCE(sum(open_count), 0) FROM public.letters),
    'total_users', (SELECT count(*) FROM auth.users),
    'per_day', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object('day', to_char(s.d, 'YYYY-MM-DD'), 'count', s.c) ORDER BY s.d), '[]'::jsonb)
      FROM (
        SELECT g.d,
               (SELECT count(*) FROM public.letters l
                 WHERE (l.created_at AT TIME ZONE 'utc') >= g.d
                   AND (l.created_at AT TIME ZONE 'utc') < g.d + interval '1 day') AS c
        FROM generate_series(
          date_trunc('day', now() AT TIME ZONE 'utc') - interval '29 days',
          date_trunc('day', now() AT TIME ZONE 'utc'),
          interval '1 day'
        ) AS g(d)
      ) s
    )
  )
$$;

REVOKE EXECUTE ON FUNCTION public.seal_letter(text, text, text, text, text, text, text) FROM public;
REVOKE EXECUTE ON FUNCTION public.mark_letter_opened(uuid) FROM public;
REVOKE EXECUTE ON FUNCTION public.claim_letter(uuid, uuid) FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.get_my_letters() FROM public, anon;
REVOKE EXECUTE ON FUNCTION public.get_admin_stats() FROM public, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.seal_letter(text, text, text, text, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.mark_letter_opened(uuid) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.claim_letter(uuid, uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_my_letters() TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_admin_stats() TO service_role;