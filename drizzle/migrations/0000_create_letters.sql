CREATE TABLE public.letters (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient text NOT NULL,
  message text NOT NULL,
  sender text NOT NULL,
  paper text NOT NULL DEFAULT 'parchment',
  font text NOT NULL DEFAULT 'typewriter',
  seal text NOT NULL DEFAULT 'crimson',
  secret_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT letters_recipient_len CHECK (char_length(recipient) BETWEEN 1 AND 80),
  CONSTRAINT letters_sender_len CHECK (char_length(sender) BETWEEN 1 AND 80),
  CONSTRAINT letters_message_len CHECK (char_length(message) BETWEEN 1 AND 4000),
  CONSTRAINT letters_secret_len CHECK (secret_message IS NULL OR char_length(secret_message) BETWEEN 1 AND 300),
  CONSTRAINT letters_paper_valid CHECK (paper IN ('parchment','lined','floral','charcoal')),
  CONSTRAINT letters_font_valid CHECK (font IN ('typewriter','cursive','serif')),
  CONSTRAINT letters_seal_valid CHECK (seal IN ('crimson','gold','forest','rose'))
);

GRANT ALL ON public.letters TO service_role;

ALTER TABLE public.letters ENABLE ROW LEVEL SECURITY;
-- No policies: the table is only reachable through the two functions below,
-- so letters can be read by link only and never listed.

CREATE FUNCTION public.create_letter(
  _recipient text, _message text, _sender text,
  _paper text, _font text, _seal text, _secret_message text
) RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_id uuid;
BEGIN
  INSERT INTO public.letters (recipient, message, sender, paper, font, seal, secret_message)
  VALUES (btrim(_recipient), btrim(_message), btrim(_sender), _paper, _font, _seal,
          NULLIF(btrim(COALESCE(_secret_message, '')), ''))
  RETURNING id INTO new_id;
  RETURN new_id;
END;
$$;

CREATE FUNCTION public.get_letter(_id uuid)
RETURNS TABLE (
  id uuid, recipient text, message text, sender text,
  paper text, font text, seal text, secret_message text, created_at timestamptz
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT l.id, l.recipient, l.message, l.sender, l.paper, l.font, l.seal, l.secret_message, l.created_at
  FROM public.letters l
  WHERE l.id = _id
$$;

REVOKE EXECUTE ON FUNCTION public.create_letter(text, text, text, text, text, text, text) FROM public;
REVOKE EXECUTE ON FUNCTION public.get_letter(uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.create_letter(text, text, text, text, text, text, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_letter(uuid) TO anon, authenticated, service_role;