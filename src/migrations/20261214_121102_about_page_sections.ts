import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_pages_blocks_about_what_we_do_services_icon" AS ENUM('cap', 'application', 'scholarship', 'visa', 'plane', 'support', 'globe', 'chat');
  CREATE TYPE "public"."enum_pages_blocks_about_contact_socials_platform" AS ENUM('facebook', 'linkedin', 'instagram', 'youtube', 'whatsapp', 'x');
  CREATE TYPE "public"."enum__pages_v_blocks_about_what_we_do_services_icon" AS ENUM('cap', 'application', 'scholarship', 'visa', 'plane', 'support', 'globe', 'chat');
  CREATE TYPE "public"."enum__pages_v_blocks_about_contact_socials_platform" AS ENUM('facebook', 'linkedin', 'instagram', 'youtube', 'whatsapp', 'x');
  ALTER TYPE "public"."enum_programs_level" ADD VALUE 'foundation' BEFORE 'diploma';
  ALTER TYPE "public"."enum_programs_level" ADD VALUE 'pre-masters' BEFORE 'masters';
  ALTER TYPE "public"."enum_programs_field" ADD VALUE 'education';
  ALTER TYPE "public"."enum_programs_field" ADD VALUE 'hospitality-tourism';
  ALTER TYPE "public"."enum_programs_field" ADD VALUE 'agriculture-environment';
  ALTER TYPE "public"."enum_programs_field" ADD VALUE 'culture-arts';
  ALTER TYPE "public"."enum_programs_field" ADD VALUE 'other';
  CREATE TABLE "pages_blocks_about_hero_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_about_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"tagline" varchar,
  	"primary_button_label" varchar,
  	"primary_button_url" varchar,
  	"secondary_button_label" varchar,
  	"secondary_button_url" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_about_intro_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar
  );
  
  CREATE TABLE "pages_blocks_about_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_about_vision_mission_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"body" varchar
  );
  
  CREATE TABLE "pages_blocks_about_vision_mission" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_about_leadership_leaders" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"label" varchar,
  	"quote" varchar,
  	"message" varchar
  );
  
  CREATE TABLE "pages_blocks_about_leadership" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"read_more_label" varchar DEFAULT 'Read the full message',
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_about_what_we_do_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"icon" "enum_pages_blocks_about_what_we_do_services_icon" DEFAULT 'cap',
  	"description" varchar
  );
  
  CREATE TABLE "pages_blocks_about_what_we_do" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"body" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_about_team_members" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"job_title" varchar,
  	"photo_id" integer
  );
  
  CREATE TABLE "pages_blocks_about_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "pages_blocks_about_contact_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"link" varchar
  );
  
  CREATE TABLE "pages_blocks_about_contact_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"email" varchar
  );
  
  CREATE TABLE "pages_blocks_about_contact_websites" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_about_contact_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"platform" "enum_pages_blocks_about_contact_socials_platform",
  	"url" varchar
  );
  
  CREATE TABLE "pages_blocks_about_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"address" varchar,
  	"directions_label" varchar,
  	"directions_url" varchar,
  	"show_form" boolean DEFAULT true,
  	"form_title" varchar,
  	"form_name_placeholder" varchar,
  	"form_contact_placeholder" varchar,
  	"form_destination_placeholder" varchar,
  	"form_message_placeholder" varchar,
  	"form_button_label" varchar,
  	"form_success_message" varchar,
  	"form_error_message" varchar,
  	"form_save_to_id" integer,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_hero_highlights" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"value" varchar,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"image_id" integer,
  	"tagline" varchar,
  	"primary_button_label" varchar,
  	"primary_button_url" varchar,
  	"secondary_button_label" varchar,
  	"secondary_button_url" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_intro_values" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_intro" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"body" varchar,
  	"image_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_vision_mission_items" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"image_id" integer,
  	"body" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_vision_mission" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_leadership_leaders" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"role" varchar,
  	"photo_id" integer,
  	"label" varchar,
  	"quote" varchar,
  	"message" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_leadership" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"read_more_label" varchar DEFAULT 'Read the full message',
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_what_we_do_services" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar,
  	"icon" "enum__pages_v_blocks_about_what_we_do_services_icon" DEFAULT 'cap',
  	"description" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_what_we_do" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"body" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_team_members" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"job_title" varchar,
  	"photo_id" integer,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_team" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_contact_phones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"number" varchar,
  	"link" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_contact_emails" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"email" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_contact_websites" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"label" varchar,
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_contact_socials" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"platform" "enum__pages_v_blocks_about_contact_socials_platform",
  	"url" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_pages_v_blocks_about_contact" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"eyebrow" varchar,
  	"heading" varchar,
  	"heading_highlight" varchar,
  	"description" varchar,
  	"address" varchar,
  	"directions_label" varchar,
  	"directions_url" varchar,
  	"show_form" boolean DEFAULT true,
  	"form_title" varchar,
  	"form_name_placeholder" varchar,
  	"form_contact_placeholder" varchar,
  	"form_destination_placeholder" varchar,
  	"form_message_placeholder" varchar,
  	"form_button_label" varchar,
  	"form_success_message" varchar,
  	"form_error_message" varchar,
  	"form_save_to_id" integer,
  	"_uuid" varchar,
  	"block_name" varchar
  );
  
  ALTER TABLE "pages_blocks_about_hero_highlights" ADD CONSTRAINT "pages_blocks_about_hero_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_hero" ADD CONSTRAINT "pages_blocks_about_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_hero" ADD CONSTRAINT "pages_blocks_about_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_intro_values" ADD CONSTRAINT "pages_blocks_about_intro_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_intro" ADD CONSTRAINT "pages_blocks_about_intro_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_intro" ADD CONSTRAINT "pages_blocks_about_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_vision_mission_items" ADD CONSTRAINT "pages_blocks_about_vision_mission_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_vision_mission_items" ADD CONSTRAINT "pages_blocks_about_vision_mission_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_vision_mission"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_vision_mission" ADD CONSTRAINT "pages_blocks_about_vision_mission_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_leadership_leaders" ADD CONSTRAINT "pages_blocks_about_leadership_leaders_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_leadership_leaders" ADD CONSTRAINT "pages_blocks_about_leadership_leaders_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_leadership"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_leadership" ADD CONSTRAINT "pages_blocks_about_leadership_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_what_we_do_services" ADD CONSTRAINT "pages_blocks_about_what_we_do_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_what_we_do"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_what_we_do" ADD CONSTRAINT "pages_blocks_about_what_we_do_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_team_members" ADD CONSTRAINT "pages_blocks_about_team_members_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_team_members" ADD CONSTRAINT "pages_blocks_about_team_members_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_team" ADD CONSTRAINT "pages_blocks_about_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_contact_phones" ADD CONSTRAINT "pages_blocks_about_contact_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_contact_emails" ADD CONSTRAINT "pages_blocks_about_contact_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_contact_websites" ADD CONSTRAINT "pages_blocks_about_contact_websites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_contact_socials" ADD CONSTRAINT "pages_blocks_about_contact_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_contact" ADD CONSTRAINT "pages_blocks_about_contact_form_save_to_id_forms_id_fk" FOREIGN KEY ("form_save_to_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pages_blocks_about_contact" ADD CONSTRAINT "pages_blocks_about_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pages"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_hero_highlights" ADD CONSTRAINT "_pages_v_blocks_about_hero_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_hero"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_hero" ADD CONSTRAINT "_pages_v_blocks_about_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_hero" ADD CONSTRAINT "_pages_v_blocks_about_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_intro_values" ADD CONSTRAINT "_pages_v_blocks_about_intro_values_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_intro"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_intro" ADD CONSTRAINT "_pages_v_blocks_about_intro_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_intro" ADD CONSTRAINT "_pages_v_blocks_about_intro_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_vision_mission_items" ADD CONSTRAINT "_pages_v_blocks_about_vision_mission_items_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_vision_mission_items" ADD CONSTRAINT "_pages_v_blocks_about_vision_mission_items_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_vision_mission"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_vision_mission" ADD CONSTRAINT "_pages_v_blocks_about_vision_mission_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_leadership_leaders" ADD CONSTRAINT "_pages_v_blocks_about_leadership_leaders_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_leadership_leaders" ADD CONSTRAINT "_pages_v_blocks_about_leadership_leaders_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_leadership"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_leadership" ADD CONSTRAINT "_pages_v_blocks_about_leadership_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_what_we_do_services" ADD CONSTRAINT "_pages_v_blocks_about_what_we_do_services_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_what_we_do"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_what_we_do" ADD CONSTRAINT "_pages_v_blocks_about_what_we_do_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_team_members" ADD CONSTRAINT "_pages_v_blocks_about_team_members_photo_id_media_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_team_members" ADD CONSTRAINT "_pages_v_blocks_about_team_members_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_team"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_team" ADD CONSTRAINT "_pages_v_blocks_about_team_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_contact_phones" ADD CONSTRAINT "_pages_v_blocks_about_contact_phones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_contact_emails" ADD CONSTRAINT "_pages_v_blocks_about_contact_emails_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_contact_websites" ADD CONSTRAINT "_pages_v_blocks_about_contact_websites_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_contact_socials" ADD CONSTRAINT "_pages_v_blocks_about_contact_socials_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v_blocks_about_contact"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_contact" ADD CONSTRAINT "_pages_v_blocks_about_contact_form_save_to_id_forms_id_fk" FOREIGN KEY ("form_save_to_id") REFERENCES "public"."forms"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_pages_v_blocks_about_contact" ADD CONSTRAINT "_pages_v_blocks_about_contact_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_pages_v"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "pages_blocks_about_hero_highlights_order_idx" ON "pages_blocks_about_hero_highlights" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_hero_highlights_parent_id_idx" ON "pages_blocks_about_hero_highlights" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_hero_order_idx" ON "pages_blocks_about_hero" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_hero_parent_id_idx" ON "pages_blocks_about_hero" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_hero_path_idx" ON "pages_blocks_about_hero" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_hero_image_idx" ON "pages_blocks_about_hero" USING btree ("image_id");
  CREATE INDEX "pages_blocks_about_intro_values_order_idx" ON "pages_blocks_about_intro_values" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_intro_values_parent_id_idx" ON "pages_blocks_about_intro_values" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_intro_order_idx" ON "pages_blocks_about_intro" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_intro_parent_id_idx" ON "pages_blocks_about_intro" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_intro_path_idx" ON "pages_blocks_about_intro" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_intro_image_idx" ON "pages_blocks_about_intro" USING btree ("image_id");
  CREATE INDEX "pages_blocks_about_vision_mission_items_order_idx" ON "pages_blocks_about_vision_mission_items" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_vision_mission_items_parent_id_idx" ON "pages_blocks_about_vision_mission_items" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_vision_mission_items_image_idx" ON "pages_blocks_about_vision_mission_items" USING btree ("image_id");
  CREATE INDEX "pages_blocks_about_vision_mission_order_idx" ON "pages_blocks_about_vision_mission" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_vision_mission_parent_id_idx" ON "pages_blocks_about_vision_mission" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_vision_mission_path_idx" ON "pages_blocks_about_vision_mission" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_leadership_leaders_order_idx" ON "pages_blocks_about_leadership_leaders" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_leadership_leaders_parent_id_idx" ON "pages_blocks_about_leadership_leaders" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_leadership_leaders_photo_idx" ON "pages_blocks_about_leadership_leaders" USING btree ("photo_id");
  CREATE INDEX "pages_blocks_about_leadership_order_idx" ON "pages_blocks_about_leadership" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_leadership_parent_id_idx" ON "pages_blocks_about_leadership" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_leadership_path_idx" ON "pages_blocks_about_leadership" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_what_we_do_services_order_idx" ON "pages_blocks_about_what_we_do_services" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_what_we_do_services_parent_id_idx" ON "pages_blocks_about_what_we_do_services" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_what_we_do_order_idx" ON "pages_blocks_about_what_we_do" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_what_we_do_parent_id_idx" ON "pages_blocks_about_what_we_do" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_what_we_do_path_idx" ON "pages_blocks_about_what_we_do" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_team_members_order_idx" ON "pages_blocks_about_team_members" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_team_members_parent_id_idx" ON "pages_blocks_about_team_members" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_team_members_photo_idx" ON "pages_blocks_about_team_members" USING btree ("photo_id");
  CREATE INDEX "pages_blocks_about_team_order_idx" ON "pages_blocks_about_team" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_team_parent_id_idx" ON "pages_blocks_about_team" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_team_path_idx" ON "pages_blocks_about_team" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_contact_phones_order_idx" ON "pages_blocks_about_contact_phones" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_contact_phones_parent_id_idx" ON "pages_blocks_about_contact_phones" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_contact_emails_order_idx" ON "pages_blocks_about_contact_emails" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_contact_emails_parent_id_idx" ON "pages_blocks_about_contact_emails" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_contact_websites_order_idx" ON "pages_blocks_about_contact_websites" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_contact_websites_parent_id_idx" ON "pages_blocks_about_contact_websites" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_contact_socials_order_idx" ON "pages_blocks_about_contact_socials" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_contact_socials_parent_id_idx" ON "pages_blocks_about_contact_socials" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_contact_order_idx" ON "pages_blocks_about_contact" USING btree ("_order");
  CREATE INDEX "pages_blocks_about_contact_parent_id_idx" ON "pages_blocks_about_contact" USING btree ("_parent_id");
  CREATE INDEX "pages_blocks_about_contact_path_idx" ON "pages_blocks_about_contact" USING btree ("_path");
  CREATE INDEX "pages_blocks_about_contact_form_form_save_to_idx" ON "pages_blocks_about_contact" USING btree ("form_save_to_id");
  CREATE INDEX "_pages_v_blocks_about_hero_highlights_order_idx" ON "_pages_v_blocks_about_hero_highlights" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_hero_highlights_parent_id_idx" ON "_pages_v_blocks_about_hero_highlights" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_hero_order_idx" ON "_pages_v_blocks_about_hero" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_hero_parent_id_idx" ON "_pages_v_blocks_about_hero" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_hero_path_idx" ON "_pages_v_blocks_about_hero" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_hero_image_idx" ON "_pages_v_blocks_about_hero" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_about_intro_values_order_idx" ON "_pages_v_blocks_about_intro_values" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_intro_values_parent_id_idx" ON "_pages_v_blocks_about_intro_values" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_intro_order_idx" ON "_pages_v_blocks_about_intro" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_intro_parent_id_idx" ON "_pages_v_blocks_about_intro" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_intro_path_idx" ON "_pages_v_blocks_about_intro" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_intro_image_idx" ON "_pages_v_blocks_about_intro" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_about_vision_mission_items_order_idx" ON "_pages_v_blocks_about_vision_mission_items" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_vision_mission_items_parent_id_idx" ON "_pages_v_blocks_about_vision_mission_items" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_vision_mission_items_image_idx" ON "_pages_v_blocks_about_vision_mission_items" USING btree ("image_id");
  CREATE INDEX "_pages_v_blocks_about_vision_mission_order_idx" ON "_pages_v_blocks_about_vision_mission" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_vision_mission_parent_id_idx" ON "_pages_v_blocks_about_vision_mission" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_vision_mission_path_idx" ON "_pages_v_blocks_about_vision_mission" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_leadership_leaders_order_idx" ON "_pages_v_blocks_about_leadership_leaders" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_leadership_leaders_parent_id_idx" ON "_pages_v_blocks_about_leadership_leaders" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_leadership_leaders_photo_idx" ON "_pages_v_blocks_about_leadership_leaders" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_about_leadership_order_idx" ON "_pages_v_blocks_about_leadership" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_leadership_parent_id_idx" ON "_pages_v_blocks_about_leadership" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_leadership_path_idx" ON "_pages_v_blocks_about_leadership" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_what_we_do_services_order_idx" ON "_pages_v_blocks_about_what_we_do_services" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_what_we_do_services_parent_id_idx" ON "_pages_v_blocks_about_what_we_do_services" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_what_we_do_order_idx" ON "_pages_v_blocks_about_what_we_do" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_what_we_do_parent_id_idx" ON "_pages_v_blocks_about_what_we_do" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_what_we_do_path_idx" ON "_pages_v_blocks_about_what_we_do" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_team_members_order_idx" ON "_pages_v_blocks_about_team_members" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_team_members_parent_id_idx" ON "_pages_v_blocks_about_team_members" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_team_members_photo_idx" ON "_pages_v_blocks_about_team_members" USING btree ("photo_id");
  CREATE INDEX "_pages_v_blocks_about_team_order_idx" ON "_pages_v_blocks_about_team" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_team_parent_id_idx" ON "_pages_v_blocks_about_team" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_team_path_idx" ON "_pages_v_blocks_about_team" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_contact_phones_order_idx" ON "_pages_v_blocks_about_contact_phones" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_contact_phones_parent_id_idx" ON "_pages_v_blocks_about_contact_phones" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_contact_emails_order_idx" ON "_pages_v_blocks_about_contact_emails" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_contact_emails_parent_id_idx" ON "_pages_v_blocks_about_contact_emails" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_contact_websites_order_idx" ON "_pages_v_blocks_about_contact_websites" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_contact_websites_parent_id_idx" ON "_pages_v_blocks_about_contact_websites" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_contact_socials_order_idx" ON "_pages_v_blocks_about_contact_socials" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_contact_socials_parent_id_idx" ON "_pages_v_blocks_about_contact_socials" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_contact_order_idx" ON "_pages_v_blocks_about_contact" USING btree ("_order");
  CREATE INDEX "_pages_v_blocks_about_contact_parent_id_idx" ON "_pages_v_blocks_about_contact" USING btree ("_parent_id");
  CREATE INDEX "_pages_v_blocks_about_contact_path_idx" ON "_pages_v_blocks_about_contact" USING btree ("_path");
  CREATE INDEX "_pages_v_blocks_about_contact_form_form_save_to_idx" ON "_pages_v_blocks_about_contact" USING btree ("form_save_to_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "pages_blocks_about_hero_highlights" CASCADE;
  DROP TABLE "pages_blocks_about_hero" CASCADE;
  DROP TABLE "pages_blocks_about_intro_values" CASCADE;
  DROP TABLE "pages_blocks_about_intro" CASCADE;
  DROP TABLE "pages_blocks_about_vision_mission_items" CASCADE;
  DROP TABLE "pages_blocks_about_vision_mission" CASCADE;
  DROP TABLE "pages_blocks_about_leadership_leaders" CASCADE;
  DROP TABLE "pages_blocks_about_leadership" CASCADE;
  DROP TABLE "pages_blocks_about_what_we_do_services" CASCADE;
  DROP TABLE "pages_blocks_about_what_we_do" CASCADE;
  DROP TABLE "pages_blocks_about_team_members" CASCADE;
  DROP TABLE "pages_blocks_about_team" CASCADE;
  DROP TABLE "pages_blocks_about_contact_phones" CASCADE;
  DROP TABLE "pages_blocks_about_contact_emails" CASCADE;
  DROP TABLE "pages_blocks_about_contact_websites" CASCADE;
  DROP TABLE "pages_blocks_about_contact_socials" CASCADE;
  DROP TABLE "pages_blocks_about_contact" CASCADE;
  DROP TABLE "_pages_v_blocks_about_hero_highlights" CASCADE;
  DROP TABLE "_pages_v_blocks_about_hero" CASCADE;
  DROP TABLE "_pages_v_blocks_about_intro_values" CASCADE;
  DROP TABLE "_pages_v_blocks_about_intro" CASCADE;
  DROP TABLE "_pages_v_blocks_about_vision_mission_items" CASCADE;
  DROP TABLE "_pages_v_blocks_about_vision_mission" CASCADE;
  DROP TABLE "_pages_v_blocks_about_leadership_leaders" CASCADE;
  DROP TABLE "_pages_v_blocks_about_leadership" CASCADE;
  DROP TABLE "_pages_v_blocks_about_what_we_do_services" CASCADE;
  DROP TABLE "_pages_v_blocks_about_what_we_do" CASCADE;
  DROP TABLE "_pages_v_blocks_about_team_members" CASCADE;
  DROP TABLE "_pages_v_blocks_about_team" CASCADE;
  DROP TABLE "_pages_v_blocks_about_contact_phones" CASCADE;
  DROP TABLE "_pages_v_blocks_about_contact_emails" CASCADE;
  DROP TABLE "_pages_v_blocks_about_contact_websites" CASCADE;
  DROP TABLE "_pages_v_blocks_about_contact_socials" CASCADE;
  DROP TABLE "_pages_v_blocks_about_contact" CASCADE;
  ALTER TABLE "programs" ALTER COLUMN "level" SET DATA TYPE text;
  DROP TYPE "public"."enum_programs_level";
  CREATE TYPE "public"."enum_programs_level" AS ENUM('diploma', 'bachelors', 'masters', 'phd');
  ALTER TABLE "programs" ALTER COLUMN "level" SET DATA TYPE "public"."enum_programs_level" USING "level"::"public"."enum_programs_level";
  ALTER TABLE "programs" ALTER COLUMN "field" SET DATA TYPE text;
  DROP TYPE "public"."enum_programs_field";
  CREATE TYPE "public"."enum_programs_field" AS ENUM('business-management', 'engineering-it', 'health-medicine', 'science', 'arts-design-media', 'social-sciences-law');
  ALTER TABLE "programs" ALTER COLUMN "field" SET DATA TYPE "public"."enum_programs_field" USING "field"::"public"."enum_programs_field";
  DROP TYPE "public"."enum_pages_blocks_about_what_we_do_services_icon";
  DROP TYPE "public"."enum_pages_blocks_about_contact_socials_platform";
  DROP TYPE "public"."enum__pages_v_blocks_about_what_we_do_services_icon";
  DROP TYPE "public"."enum__pages_v_blocks_about_contact_socials_platform";`)
}
