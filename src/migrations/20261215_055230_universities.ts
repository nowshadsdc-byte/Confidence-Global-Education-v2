import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "universities" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar NOT NULL,
  	"country_id" integer NOT NULL,
  	"city" varchar,
  	"short_description" varchar,
  	"website_url" varchar,
  	"website_label" varchar DEFAULT 'Explore',
  	"logo_id" integer,
  	"featured_image_id" integer,
  	"youtube_url" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "universities_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  ALTER TABLE "programs" ADD COLUMN "university_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "universities_id" integer;
  ALTER TABLE "universities" ADD CONSTRAINT "universities_country_id_destinations_id_fk" FOREIGN KEY ("country_id") REFERENCES "public"."destinations"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "universities" ADD CONSTRAINT "universities_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "universities" ADD CONSTRAINT "universities_featured_image_id_media_id_fk" FOREIGN KEY ("featured_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "universities_rels" ADD CONSTRAINT "universities_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."universities"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "universities_rels" ADD CONSTRAINT "universities_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "universities_country_idx" ON "universities" USING btree ("country_id");
  CREATE INDEX "universities_logo_idx" ON "universities" USING btree ("logo_id");
  CREATE INDEX "universities_featured_image_idx" ON "universities" USING btree ("featured_image_id");
  CREATE INDEX "universities_updated_at_idx" ON "universities" USING btree ("updated_at");
  CREATE INDEX "universities_created_at_idx" ON "universities" USING btree ("created_at");
  CREATE INDEX "universities_rels_order_idx" ON "universities_rels" USING btree ("order");
  CREATE INDEX "universities_rels_parent_idx" ON "universities_rels" USING btree ("parent_id");
  CREATE INDEX "universities_rels_path_idx" ON "universities_rels" USING btree ("path");
  CREATE INDEX "universities_rels_media_id_idx" ON "universities_rels" USING btree ("media_id");
  ALTER TABLE "programs" ADD CONSTRAINT "programs_university_id_universities_id_fk" FOREIGN KEY ("university_id") REFERENCES "public"."universities"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_universities_fk" FOREIGN KEY ("universities_id") REFERENCES "public"."universities"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "programs_university_idx" ON "programs" USING btree ("university_id");
  CREATE INDEX "payload_locked_documents_rels_universities_id_idx" ON "payload_locked_documents_rels" USING btree ("universities_id");`)

  // Move the old free-text university names into the new collection: one university per
  // name and destination (city from its programs), then link every program to it.
  await db.execute(sql`
   INSERT INTO "universities" ("name", "country_id", "city")
   SELECT btrim("university"), "destination_id", min(NULLIF(btrim("city"), ''))
   FROM "programs"
   WHERE NULLIF(btrim("university"), '') IS NOT NULL AND "destination_id" IS NOT NULL
   GROUP BY btrim("university"), "destination_id"
   ORDER BY btrim("university");

  UPDATE "programs" p SET "university_id" = u."id"
   FROM "universities" u
   WHERE u."name" = btrim(p."university") AND u."country_id" = p."destination_id";`)

  // Programs that could not be linked (no name or no destination) would break NOT NULL.
  const unlinked = await db.execute(sql`SELECT count(*)::int AS n FROM "programs" WHERE "university_id" IS NULL`)
  const n = (unlinked.rows[0] as { n: number } | undefined)?.n ?? 0
  if (n > 0) {
    throw new Error(`${n} program(s) have no university name or destination; fix them before migrating.`)
  }
  payload.logger.info('Universities: created from existing programs and linked.')

  await db.execute(sql`
   ALTER TABLE "programs" ALTER COLUMN "university_id" SET NOT NULL;
  ALTER TABLE "programs" DROP COLUMN "university";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Put the university names back on the programs before the table goes.
  await db.execute(sql`
   ALTER TABLE "programs" ADD COLUMN "university" varchar;
  UPDATE "programs" p SET "university" = u."name" FROM "universities" u WHERE u."id" = p."university_id";
  UPDATE "programs" SET "university" = '' WHERE "university" IS NULL;
  ALTER TABLE "programs" ALTER COLUMN "university" SET NOT NULL;`)

  await db.execute(sql`
   ALTER TABLE "universities" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "universities_rels" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "universities" CASCADE;
  DROP TABLE "universities_rels" CASCADE;
  ALTER TABLE "programs" DROP CONSTRAINT IF EXISTS "programs_university_id_universities_id_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT IF EXISTS "payload_locked_documents_rels_universities_fk";
  
  DROP INDEX IF EXISTS "programs_university_idx";
  DROP INDEX IF EXISTS "payload_locked_documents_rels_universities_id_idx";
  ALTER TABLE "programs" DROP COLUMN "university_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "universities_id";`)
}
