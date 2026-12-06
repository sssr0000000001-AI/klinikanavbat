CREATE TABLE "appointments" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"doctor_id" text NOT NULL,
	"patient_name" text NOT NULL,
	"phone" text NOT NULL,
	"slot_date" date NOT NULL,
	"slot_start" time NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"note" text,
	"source" text DEFAULT 'web' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "doctors" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"specialty_key" text NOT NULL,
	"bio_uz" text,
	"bio_ru" text,
	"photo" text,
	"room" text,
	"work_days" integer[] DEFAULT ARRAY[1,2,3,4,5] NOT NULL,
	"slot_minutes" integer DEFAULT 30 NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL
);
--> statement-breakpoint
ALTER TABLE "appointments" ADD CONSTRAINT "appointments_doctor_id_doctors_id_fk" FOREIGN KEY ("doctor_id") REFERENCES "public"."doctors"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "appointments_code_uniq" ON "appointments" USING btree ("code");--> statement-breakpoint
CREATE UNIQUE INDEX "appointments_slot_uniq" ON "appointments" USING btree ("doctor_id","slot_date","slot_start") WHERE status <> 'cancelled';--> statement-breakpoint
CREATE INDEX "appointments_date_idx" ON "appointments" USING btree ("slot_date");--> statement-breakpoint
CREATE INDEX "appointments_doctor_idx" ON "appointments" USING btree ("doctor_id");