alter table "public"."ticket_categories"
  add column "is_active" boolean not null default true;

ALTER TABLE "public"."ticket_categories"
  DROP CONSTRAINT "ticket_categories_name_key";

ALTER TABLE "public"."ticket_categories"
  ADD COLUMN "event_id" bigint NOT NULL;

ALTER TABLE "public"."ticket_categories"
  ADD CONSTRAINT "ticket_categories_event_id_fkey" FOREIGN KEY (event_id) REFERENCES public.events(id) ON UPDATE CASCADE ON DELETE CASCADE;

ALTER TABLE "public"."ticket_categories"
  ADD CONSTRAINT "ticket_categories_id_name_key" UNIQUE (id, name);

