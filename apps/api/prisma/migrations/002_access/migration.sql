-- Supabase browser roles must never access the API tables directly.
DO $$
DECLARE
  relation_name text;
  browser_role text;
BEGIN
  FOREACH relation_name IN ARRAY ARRAY['Area','Shop','Product','Price','Profile','Member','Basket','Report','Audit']
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',relation_name);
    FOREACH browser_role IN ARRAY ARRAY['anon','authenticated']
    LOOP
      IF EXISTS (SELECT FROM pg_roles WHERE rolname = browser_role) THEN
        EXECUTE format('REVOKE ALL ON public.%I FROM %I',relation_name,browser_role);
      END IF;
    END LOOP;
  END LOOP;
END $$;

CREATE INDEX latest_active_price ON "Price"
 ("merchantId", "variantId", "observedAt" DESC, "createdAt" DESC, id DESC)
 WHERE withdrawn IS NULL;
ALTER TABLE "Basket" ADD CONSTRAINT positive_budget CHECK ("budgetIdr" IS NULL OR "budgetIdr" ~ '^[1-9][0-9]{0,8}$');
ALTER TABLE "Price" ADD CONSTRAINT source_kind CHECK ("sourceKind" IN ('MERCHANT','COMMUNITY','SYNTHETIC'));
ALTER TABLE "Price" ADD CONSTRAINT attributed_community CHECK (("sourceKind"='COMMUNITY') = ("reportId" IS NOT NULL));
