ALTER TABLE public.sales ADD COLUMN batch_cost numeric, ADD COLUMN batch_inventory_weight numeric;
CREATE OR REPLACE FUNCTION public.validate_batch_sale_target() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE b public.calf_batches;
BEGIN
  IF NEW.batch_id IS NULL THEN RETURN NEW; END IF;
  IF NEW.animal_id IS NOT NULL THEN RAISE EXCEPTION 'SALE_TARGET_REQUIRED'; END IF;
  SELECT * INTO b FROM public.calf_batches WHERE id=NEW.batch_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'BATCH_NOT_FOUND'; END IF;
  IF NEW.quantity>b.remaining_quantity OR NEW.weight>b.remaining_weight THEN RAISE EXCEPTION 'BATCH_INSUFFICIENT'; END IF;
  IF NEW.quantity<b.remaining_quantity AND NEW.weight>=b.remaining_weight THEN RAISE EXCEPTION 'BATCH_WEIGHT_REQUIRES_FULL_QUANTITY'; END IF;
  IF NEW.sale_date<b.entry_date OR EXISTS(SELECT 1 FROM public.batch_weighings WHERE batch_id=b.id AND weighing_date>NEW.sale_date) THEN RAISE EXCEPTION 'BATCH_WEIGHT_DATE_ORDER'; END IF;
  NEW.batch_inventory_weight=CASE WHEN NEW.quantity=b.remaining_quantity THEN b.remaining_weight ELSE NEW.weight END;
  NEW.batch_cost=CASE WHEN b.total_cost IS NULL THEN NULL ELSE b.total_cost*NEW.quantity/b.quantity END;
  RETURN NEW;
END; $$;
CREATE OR REPLACE FUNCTION public.apply_batch_sale() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN
  IF TG_OP='INSERT' THEN
    IF NEW.batch_id IS NOT NULL THEN UPDATE public.calf_batches SET remaining_quantity=remaining_quantity-NEW.quantity, remaining_weight=remaining_weight-COALESCE(NEW.batch_inventory_weight,NEW.weight) WHERE id=NEW.batch_id; END IF;
    RETURN NEW;
  END IF;
  IF OLD.batch_id IS NOT NULL AND OLD.cancelled_at IS NULL THEN UPDATE public.calf_batches SET remaining_quantity=remaining_quantity+OLD.quantity,remaining_weight=remaining_weight+COALESCE(OLD.batch_inventory_weight,OLD.weight) WHERE id=OLD.batch_id; END IF;
  RETURN OLD;
END; $$;
CREATE OR REPLACE FUNCTION public.keep_batch_sale_inventory_immutable() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN
  IF (OLD.batch_id IS NOT NULL OR NEW.batch_id IS NOT NULL) AND (NEW.batch_id,NEW.animal_id,NEW.quantity,NEW.weight,NEW.batch_cost,NEW.batch_inventory_weight) IS DISTINCT FROM (OLD.batch_id,OLD.animal_id,OLD.quantity,OLD.weight,OLD.batch_cost,OLD.batch_inventory_weight) THEN RAISE EXCEPTION 'BATCH_SALE_CANCEL_TO_CORRECT'; END IF;
  RETURN NEW;
END; $$;
CREATE TRIGGER keep_batch_sale_inventory_immutable BEFORE UPDATE ON public.sales FOR EACH ROW EXECUTE FUNCTION public.keep_batch_sale_inventory_immutable();
DO $patch$
DECLARE def text;
BEGIN
 SELECT pg_get_functiondef('public.cancel_sale(uuid,text)'::regprocedure) INTO def;
 def=replace(def,'quantity, weight, customer_id','quantity, COALESCE(batch_inventory_weight, weight), customer_id');
 EXECUTE def;
 SELECT pg_get_functiondef('public.employee_leave_breakdown(uuid)'::regprocedure) INTO def;
 def=replace(def,'WHERE id = _employee_id)','WHERE id = _employee_id AND public.is_staff(auth.uid()))');
 EXECUTE def;
END; $patch$;
REVOKE EXECUTE ON FUNCTION public.employee_leave_breakdown(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.employee_leave_breakdown(uuid) TO authenticated,service_role;