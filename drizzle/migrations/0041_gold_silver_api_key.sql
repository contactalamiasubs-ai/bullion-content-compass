CREATE TABLE public.price_api_config (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  api_key text NOT NULL DEFAULT '',
  status text NOT NULL DEFAULT 'unknown' CHECK (status IN ('unknown','connected','failed')),
  last_error text,
  checked_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.price_api_config TO service_role;
ALTER TABLE public.price_api_config ENABLE ROW LEVEL SECURITY;
INSERT INTO public.price_api_config (id) VALUES (1) ON CONFLICT DO NOTHING;

CREATE OR REPLACE FUNCTION public.price_api_status()
RETURNS TABLE(has_key boolean, status text, last_error text, checked_at timestamptz, updated_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  RETURN QUERY SELECT c.api_key <> '', c.status, c.last_error, c.checked_at, c.updated_at FROM public.price_api_config c WHERE c.id = 1;
END $$;

CREATE OR REPLACE FUNCTION public.price_api_key()
RETURNS text LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE k text;
BEGIN
  IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  SELECT api_key INTO k FROM public.price_api_config WHERE id = 1;
  RETURN coalesce(k, '');
END $$;

CREATE OR REPLACE FUNCTION public.save_price_api_key(_api_key text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  IF _api_key IS NULL OR _api_key !~ '^[A-Za-z0-9_-]{8,200}$' THEN RAISE EXCEPTION 'invalid api key'; END IF;
  UPDATE public.price_api_config SET api_key = _api_key, status = 'connected', last_error = NULL, checked_at = now(), updated_at = now() WHERE id = 1;
END $$;

CREATE OR REPLACE FUNCTION public.record_price_api_check(_ok boolean, _error text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
  UPDATE public.price_api_config SET status = CASE WHEN _ok THEN 'connected' ELSE 'failed' END,
    last_error = CASE WHEN _ok THEN NULL ELSE left(_error, 300) END, checked_at = now() WHERE id = 1;
END $$;

REVOKE ALL ON FUNCTION public.price_api_status() FROM public, anon;
REVOKE ALL ON FUNCTION public.price_api_key() FROM public, anon;
REVOKE ALL ON FUNCTION public.save_price_api_key(text) FROM public, anon;
REVOKE ALL ON FUNCTION public.record_price_api_check(boolean, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.price_api_status() TO authenticated;
GRANT EXECUTE ON FUNCTION public.price_api_key() TO authenticated;
GRANT EXECUTE ON FUNCTION public.save_price_api_key(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.record_price_api_check(boolean, text) TO authenticated;

COMMENT ON COLUMN public.site_settings.gold_source_url IS 'DEPRECATED: replaced by price_api_config (GoldAPI key)';
COMMENT ON COLUMN public.site_settings.silver_source_url IS 'DEPRECATED: replaced by price_api_config (GoldAPI key)';