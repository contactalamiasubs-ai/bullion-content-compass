CREATE OR REPLACE FUNCTION public.save_price_api_limit(_limit integer DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NOT public.has_dashboard_permission(auth.uid(), 'prices') THEN RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501'; END IF;
 IF _limit IS NOT NULL AND (_limit < 0 OR _limit > 1000000) THEN RAISE EXCEPTION 'invalid daily limit'; END IF;
 UPDATE public.price_api_config SET daily_request_limit = _limit, updated_at = now() WHERE id = 1;
END $$;
REVOKE ALL ON FUNCTION public.save_price_api_limit(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_price_api_limit(integer) TO authenticated;