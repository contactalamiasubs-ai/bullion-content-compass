ALTER TABLE public.price_api_config ADD COLUMN daily_request_limit integer DEFAULT NULL CHECK (daily_request_limit IS NULL OR daily_request_limit BETWEEN 0 AND 1000000), ADD COLUMN usage_day date, ADD COLUMN requests_used integer NOT NULL DEFAULT 0 CHECK (requests_used >= 0);
CREATE OR REPLACE FUNCTION public.price_api_usage()
RETURNS TABLE(daily_limit integer, used integer, remaining integer, resets_at timestamptz)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE d date := (now() AT TIME ZONE 'Africa/Cairo')::date;
BEGIN
 IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
 RETURN QUERY SELECT c.daily_request_limit, CASE WHEN c.usage_day = d THEN c.requests_used ELSE 0 END, CASE WHEN c.daily_request_limit IS NULL THEN NULL ELSE greatest(0, c.daily_request_limit - CASE WHEN c.usage_day = d THEN c.requests_used ELSE 0 END) END, ((d + 1)::timestamp AT TIME ZONE 'Africa/Cairo') FROM public.price_api_config c WHERE c.id = 1;
END $$;
CREATE OR REPLACE FUNCTION public.save_price_api_limit(_limit integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
 IF _limit IS NOT NULL AND (_limit < 0 OR _limit > 1000000) THEN RAISE EXCEPTION 'invalid daily limit'; END IF;
 UPDATE public.price_api_config SET daily_request_limit = _limit, updated_at = now() WHERE id = 1;
END $$;
CREATE OR REPLACE FUNCTION public.reserve_price_api_requests(_count integer)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.price_api_config; d date := (now() AT TIME ZONE 'Africa/Cairo')::date; u integer;
BEGIN
 IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
 IF _count IS DISTINCT FROM 2 THEN RAISE EXCEPTION 'invalid request count'; END IF;
 SELECT * INTO STRICT c FROM public.price_api_config WHERE id = 1 FOR UPDATE;
 u := CASE WHEN c.usage_day = d THEN c.requests_used ELSE 0 END;
 IF c.daily_request_limit IS NOT NULL AND u + _count > c.daily_request_limit THEN RAISE EXCEPTION 'daily_price_limit'; END IF;
 UPDATE public.price_api_config SET usage_day = d, requests_used = u + _count WHERE id = 1;
END $$;
REVOKE ALL ON FUNCTION public.price_api_usage(), public.save_price_api_limit(integer), public.reserve_price_api_requests(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.price_api_usage(), public.save_price_api_limit(integer), public.reserve_price_api_requests(integer) TO authenticated;