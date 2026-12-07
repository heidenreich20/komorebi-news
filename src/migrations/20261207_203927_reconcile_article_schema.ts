import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

// Reconciles the hand-written 20261120_223000_article_editorial_metadata migration with the
// collection config: isFeatured is a plain checkbox (nullable, default false), and the
// versions table indexes the same fields the articles table does.

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "articles" ALTER COLUMN "is_featured" SET DEFAULT false;
  ALTER TABLE "articles" ALTER COLUMN "is_featured" DROP NOT NULL;
  ALTER TABLE "_articles_v" ALTER COLUMN "version_is_featured" SET DEFAULT false;
  ALTER TABLE "_articles_v" ALTER COLUMN "version_is_featured" DROP NOT NULL;
  CREATE INDEX "_articles_v_version_version_is_featured_idx" ON "_articles_v" USING btree ("version_is_featured");
  CREATE INDEX "_articles_v_version_version_updated_at_editorial_idx" ON "_articles_v" USING btree ("version_updated_at_editorial");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   UPDATE "articles" SET "is_featured" = false WHERE "is_featured" IS NULL;
  UPDATE "_articles_v" SET "version_is_featured" = false WHERE "version_is_featured" IS NULL;
  DROP INDEX "_articles_v_version_version_is_featured_idx";
  DROP INDEX "_articles_v_version_version_updated_at_editorial_idx";
  ALTER TABLE "articles" ALTER COLUMN "is_featured" SET DEFAULT false;
  ALTER TABLE "articles" ALTER COLUMN "is_featured" SET NOT NULL;
  ALTER TABLE "_articles_v" ALTER COLUMN "version_is_featured" SET DEFAULT false;
  ALTER TABLE "_articles_v" ALTER COLUMN "version_is_featured" SET NOT NULL;`)
}
