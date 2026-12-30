ALTER TABLE "categories" ALTER COLUMN "color" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "color" SET DATA TYPE varchar(32) USING "color"::text;--> statement-breakpoint
ALTER TABLE "categories" ALTER COLUMN "color" SET DEFAULT 'violet';--> statement-breakpoint
DROP TYPE "public"."category_color";
