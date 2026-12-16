-- 1. Create new key-value app_config table
CREATE TABLE "app_config_new" (
    "id" TEXT NOT NULL,
    "value" TEXT,

    CONSTRAINT "app_config_new_pkey" PRIMARY KEY ("id")
);

-- 2. Migrate existing singleton config columns into key-value rows
DO $$
DECLARE
    rec RECORD;
BEGIN
    IF EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = 'public'
          AND table_name = 'app_config'
          AND column_name = 'smtpHost'
    ) THEN
        SELECT *
        INTO rec
        FROM "app_config"
        ORDER BY CASE WHEN "id" = 'singleton' THEN 0 ELSE 1 END
        LIMIT 1;

        IF FOUND THEN
            INSERT INTO "app_config_new" ("id", "value") VALUES
                ('email_from', NULLIF(rec."fromEmail", '')),
                ('smtp_host', NULLIF(rec."smtpHost", '')),
                ('smtp_port', COALESCE(rec."smtpPort"::TEXT, '587')),
                ('smtp_user', NULLIF(rec."smtpUser", '')),
                ('smtp_pass', NULLIF(rec."smtpPass", '')),
                ('smtp_secure', COALESCE(rec."smtpSecure"::TEXT, 'false'))
            ON CONFLICT ("id") DO NOTHING;
        END IF;
    END IF;
END $$;

-- 3. Replace old table with new key-value table
DROP TABLE IF EXISTS "app_config";
ALTER TABLE "app_config_new" RENAME TO "app_config";
ALTER TABLE "app_config" RENAME CONSTRAINT "app_config_new_pkey" TO "app_config_pkey";
