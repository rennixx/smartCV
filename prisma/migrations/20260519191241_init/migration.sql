-- CreateEnum
CREATE TYPE "public"."CvLanguage" AS ENUM ('ku', 'en', 'ar');

-- CreateEnum
CREATE TYPE "public"."CvStatus" AS ENUM ('draft', 'generated', 'pending_payment', 'paid', 'exported');

-- CreateEnum
CREATE TYPE "public"."PaymentStatus" AS ENUM ('pending', 'approved', 'rejected', 'refunded');

-- CreateEnum
CREATE TYPE "public"."CvSectionType" AS ENUM ('personal_info', 'education', 'experience', 'skills', 'languages', 'certificates', 'projects', 'summary');

-- CreateTable
CREATE TABLE "public"."users" (
    "id" UUID NOT NULL,
    "full_name" TEXT,
    "phone" TEXT,
    "email" TEXT,
    "city" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."cvs" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "language" "public"."CvLanguage" NOT NULL,
    "target_job" TEXT,
    "template_id" UUID,
    "status" "public"."CvStatus" NOT NULL DEFAULT 'draft',
    "generated_summary" TEXT,
    "pdf_url" TEXT,
    "is_paid" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cvs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."cv_sections" (
    "id" UUID NOT NULL,
    "cv_id" UUID NOT NULL,
    "section_type" "public"."CvSectionType" NOT NULL,
    "content" JSONB NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cv_sections_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."templates" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "supports_rtl" BOOLEAN NOT NULL DEFAULT true,
    "preview_url" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."payments" (
    "id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "cv_id" UUID NOT NULL,
    "amount_iqd" INTEGER NOT NULL,
    "method" TEXT NOT NULL,
    "transaction_id" TEXT,
    "screenshot_url" TEXT,
    "status" "public"."PaymentStatus" NOT NULL DEFAULT 'pending',
    "admin_note" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "users_phone_idx" ON "public"."users"("phone");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "public"."users"("email");

-- CreateIndex
CREATE INDEX "cvs_user_id_idx" ON "public"."cvs"("user_id");

-- CreateIndex
CREATE INDEX "cvs_status_idx" ON "public"."cvs"("status");

-- CreateIndex
CREATE INDEX "cvs_language_idx" ON "public"."cvs"("language");

-- CreateIndex
CREATE INDEX "cv_sections_cv_id_idx" ON "public"."cv_sections"("cv_id");

-- CreateIndex
CREATE UNIQUE INDEX "cv_sections_cv_id_section_type_key" ON "public"."cv_sections"("cv_id", "section_type");

-- CreateIndex
CREATE UNIQUE INDEX "templates_slug_key" ON "public"."templates"("slug");

-- CreateIndex
CREATE INDEX "payments_user_id_idx" ON "public"."payments"("user_id");

-- CreateIndex
CREATE INDEX "payments_cv_id_idx" ON "public"."payments"("cv_id");

-- CreateIndex
CREATE INDEX "payments_status_idx" ON "public"."payments"("status");

-- AddForeignKey
ALTER TABLE "public"."cvs" ADD CONSTRAINT "cvs_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cvs" ADD CONSTRAINT "cvs_template_id_fkey" FOREIGN KEY ("template_id") REFERENCES "public"."templates"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."cv_sections" ADD CONSTRAINT "cv_sections_cv_id_fkey" FOREIGN KEY ("cv_id") REFERENCES "public"."cvs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."payments" ADD CONSTRAINT "payments_cv_id_fkey" FOREIGN KEY ("cv_id") REFERENCES "public"."cvs"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
