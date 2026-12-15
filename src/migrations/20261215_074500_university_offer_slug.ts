import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "universities" ADD COLUMN "present_offer" varchar;
  ALTER TABLE "universities" ADD COLUMN "featured_offer" boolean DEFAULT false;
  ALTER TABLE "universities" ADD COLUMN "generate_slug" boolean DEFAULT true;
  ALTER TABLE "universities" ADD COLUMN "slug" varchar;`)

  // Page URLs for the existing universities, from their names (made unique with -2, -3…).
  await db.execute(sql`
   WITH base AS (
     SELECT "id",
       COALESCE(NULLIF(btrim(regexp_replace(lower("name"), '[^a-z0-9]+', '-', 'g'), '-'), ''), 'university') AS s
     FROM "universities"
   ), numbered AS (
     SELECT "id", s, row_number() OVER (PARTITION BY s ORDER BY "id") AS n FROM base
   )
   UPDATE "universities" u
   SET "slug" = CASE WHEN numbered.n = 1 THEN numbered.s ELSE numbered.s || '-' || numbered.n END
   FROM numbered WHERE numbered."id" = u."id";`)

  await db.execute(sql`
   ALTER TABLE "universities" ALTER COLUMN "slug" SET NOT NULL;
  CREATE UNIQUE INDEX "universities_slug_idx" ON "universities" USING btree ("slug");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "universities_slug_idx";
  ALTER TABLE "universities" DROP COLUMN "present_offer";
  ALTER TABLE "universities" DROP COLUMN "featured_offer";
  ALTER TABLE "universities" DROP COLUMN "generate_slug";
  ALTER TABLE "universities" DROP COLUMN "slug";`)
}
