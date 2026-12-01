CREATE OR REPLACE FUNCTION public.prepare_batch_weighing() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.calf_batches; latest_date date;
BEGIN
  SELECT * INTO b FROM public.calf_batches WHERE id=NEW.batch_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'BATCH_NOT_FOUND'; END IF;
  IF b.remaining_quantity=0 THEN RAISE EXCEPTION 'BATCH_INSUFFICIENT'; END IF;
  SELECT max(x.d) INTO latest_date FROM (SELECT sale_date d FROM public.sales WHERE batch_id=b.id AND cancelled_at IS NULL UNION ALL SELECT weighing_date FROM public.batch_weighings WHERE batch_id=b.id AND id IS DISTINCT FROM NEW.id) x;
  IF NEW.weighing_date < b.entry_date OR NEW.weighing_date > CURRENT_DATE OR NEW.weighing_date < latest_date THEN RAISE EXCEPTION 'BATCH_WEIGHT_DATE_ORDER'; END IF;
  NEW.calf_count=b.remaining_quantity;
  NEW.created_by=COALESCE(auth.uid(),NEW.created_by);
  RETURN NEW;
END; $$;
CREATE TRIGGER prepare_batch_weighing BEFORE INSERT ON public.batch_weighings FOR EACH ROW EXECUTE FUNCTION public.prepare_batch_weighing();
CREATE OR REPLACE FUNCTION public.apply_batch_weighing() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  UPDATE public.calf_batches SET remaining_weight=NEW.total_weight WHERE id=NEW.batch_id;
  RETURN NEW;
END; $$;
CREATE TRIGGER apply_batch_weighing AFTER INSERT ON public.batch_weighings FOR EACH ROW EXECUTE FUNCTION public.apply_batch_weighing();
CREATE OR REPLACE FUNCTION public.validate_batch_sale_target() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.calf_batches;
BEGIN
  IF NEW.batch_id IS NULL THEN RETURN NEW; END IF;
  IF NEW.animal_id IS NOT NULL THEN RAISE EXCEPTION 'SALE_TARGET_REQUIRED'; END IF;
  SELECT * INTO b FROM public.calf_batches WHERE id=NEW.batch_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'BATCH_NOT_FOUND'; END IF;
  IF NEW.quantity>b.remaining_quantity OR NEW.weight>b.remaining_weight THEN RAISE EXCEPTION 'BATCH_INSUFFICIENT'; END IF;
  IF NEW.quantity<b.remaining_quantity AND NEW.weight>=b.remaining_weight THEN RAISE EXCEPTION 'BATCH_WEIGHT_REQUIRES_FULL_QUANTITY'; END IF;
  IF NEW.sale_date<b.entry_date THEN RAISE EXCEPTION 'BATCH_WEIGHT_DATE_ORDER'; END IF;
  IF EXISTS(SELECT 1 FROM public.batch_weighings WHERE batch_id=b.id AND weighing_date>NEW.sale_date) THEN RAISE EXCEPTION 'BATCH_WEIGHT_DATE_ORDER'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER validate_batch_sale_target BEFORE INSERT ON public.sales FOR EACH ROW EXECUTE FUNCTION public.validate_batch_sale_target();
CREATE OR REPLACE FUNCTION public.apply_batch_sale() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF TG_OP='INSERT' THEN
    IF NEW.batch_id IS NOT NULL THEN
      UPDATE public.calf_batches SET remaining_quantity=remaining_quantity-NEW.quantity,
        remaining_weight=CASE WHEN remaining_quantity=NEW.quantity THEN 0 ELSE remaining_weight-NEW.weight END WHERE id=NEW.batch_id;
    END IF;
    RETURN NEW;
  END IF;
  IF OLD.batch_id IS NOT NULL AND OLD.cancelled_at IS NULL THEN
    UPDATE public.calf_batches SET remaining_quantity=remaining_quantity+OLD.quantity, remaining_weight=remaining_weight+OLD.weight WHERE id=OLD.batch_id;
  END IF;
  RETURN OLD;
END; $$;
REVOKE EXECUTE ON FUNCTION public.employee_current_segment(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.employee_current_segment(uuid) TO authenticated, service_role;
CREATE OR REPLACE FUNCTION public.employee_current_segment(_employee_id uuid)
RETURNS TABLE(segment_start date, segment_days integer) LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  WITH e AS (SELECT * FROM public.employees WHERE id=_employee_id AND public.is_staff(auth.uid())),
  ll AS (SELECT max(work_date) d FROM public.employee_attendance t,e WHERE t.employee_id=e.id AND NOT present AND absence_type='leave' AND public.employed_on(e.id,t.work_date)),
  ss AS (SELECT min(t.work_date) s FROM public.employee_attendance t,e,ll WHERE t.employee_id=e.id AND t.present AND t.work_date>ll.d AND public.employed_on(e.id,t.work_date)),
  h AS (SELECT count(*)::int n FROM e,ll,generate_series(e.start_date,LEAST(e.attendance_start_date,CURRENT_DATE+1)-1,interval '1 day') hd(dt) WHERE ll.d IS NULL AND public.employed_on(e.id,hd.dt::date)),
  a AS (SELECT count(*)::int n FROM public.employee_attendance t,e,ll WHERE t.employee_id=e.id AND t.present AND public.employed_on(e.id,t.work_date) AND t.work_date<=CURRENT_DATE AND t.work_date>=GREATEST(e.attendance_start_date,e.start_date) AND (ll.d IS NULL OR t.work_date>ll.d))
  SELECT COALESCE(ss.s,e.start_date),h.n+a.n FROM e,ll,ss,h,a
$$;