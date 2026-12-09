import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "home_showcase_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"product_id" integer,
  	"link" varchar,
  	"scene_image_id" integer NOT NULL,
  	"product_image_id" integer NOT NULL
  );
  
  CREATE TABLE "home_showcase_items_locales" (
  	"title" varchar NOT NULL,
  	"description" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "home_showcase" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "home_showcase_locales" (
  	"eyebrow" varchar,
  	"link_label" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "home_showcase_items" ADD CONSTRAINT "home_showcase_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_showcase_items" ADD CONSTRAINT "home_showcase_items_scene_image_id_media_id_fk" FOREIGN KEY ("scene_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_showcase_items" ADD CONSTRAINT "home_showcase_items_product_image_id_media_id_fk" FOREIGN KEY ("product_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "home_showcase_items" ADD CONSTRAINT "home_showcase_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_showcase"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_showcase_items_locales" ADD CONSTRAINT "home_showcase_items_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_showcase_items"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "home_showcase_locales" ADD CONSTRAINT "home_showcase_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."home_showcase"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "home_showcase_items_order_idx" ON "home_showcase_items" USING btree ("_order");
  CREATE INDEX "home_showcase_items_parent_id_idx" ON "home_showcase_items" USING btree ("_parent_id");
  CREATE INDEX "home_showcase_items_product_idx" ON "home_showcase_items" USING btree ("product_id");
  CREATE INDEX "home_showcase_items_scene_image_idx" ON "home_showcase_items" USING btree ("scene_image_id");
  CREATE INDEX "home_showcase_items_product_image_idx" ON "home_showcase_items" USING btree ("product_image_id");
  CREATE UNIQUE INDEX "home_showcase_items_locales_locale_parent_id_unique" ON "home_showcase_items_locales" USING btree ("_locale","_parent_id");
  CREATE UNIQUE INDEX "home_showcase_locales_locale_parent_id_unique" ON "home_showcase_locales" USING btree ("_locale","_parent_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "home_showcase_items" CASCADE;
  DROP TABLE "home_showcase_items_locales" CASCADE;
  DROP TABLE "home_showcase" CASCADE;
  DROP TABLE "home_showcase_locales" CASCADE;`)
}
