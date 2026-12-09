CREATE OR REPLACE FUNCTION public.apply_verified_prices(_update_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE r public.price_updates;
BEGIN
  IF auth.uid() IS NULL OR public.has_dashboard_permission(auth.uid(),'prices') IS NOT TRUE THEN
    RAISE EXCEPTION 'Forbidden';
  END IF;
  SELECT * INTO STRICT r FROM public.price_updates WHERE id=_update_id;
  UPDATE public.site_settings SET gold_usd=r.gold_usd, silver_usd=r.silver_usd, updated_at=r.verified_at WHERE id=1;
END;
$function$;
REVOKE EXECUTE ON FUNCTION public.apply_verified_prices(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.apply_verified_prices(uuid) TO authenticated, service_role;