BEGIN;

-- GiST equality for the field UUID alongside time-range overlap.
CREATE EXTENSION IF NOT EXISTS btree_gist;

-- CreateEnum
CREATE TYPE "FieldStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'MAINTENANCE');

-- CreateEnum
CREATE TYPE "ReservationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'CANCELLED', 'COMPLETED', 'REJECTED');

-- CreateTable
CREATE TABLE "city" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL,

    CONSTRAINT "city_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sport" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,

    CONSTRAINT "sport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "field" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "imageUrl" TEXT NOT NULL,
    "playerCapacity" INTEGER NOT NULL,
    "isIndoor" BOOLEAN NOT NULL,
    "status" "FieldStatus" NOT NULL,
    "slotDurationMinutes" INTEGER NOT NULL,
    "cityId" UUID NOT NULL,
    "sportId" UUID NOT NULL,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "field_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "field_schedule" (
    "fieldId" UUID NOT NULL,
    "dayOfWeek" INTEGER NOT NULL,
    "openingMinute" INTEGER NOT NULL,
    "closingMinute" INTEGER NOT NULL,
    "isActive" BOOLEAN NOT NULL,

    CONSTRAINT "field_schedule_pkey" PRIMARY KEY ("fieldId","dayOfWeek")
);

-- CreateTable
CREATE TABLE "field_closure" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "fieldId" UUID NOT NULL,
    "startAt" TIMESTAMPTZ(3) NOT NULL,
    "endAt" TIMESTAMPTZ(3) NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "field_closure_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "reservation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "userId" TEXT NOT NULL,
    "fieldId" UUID NOT NULL,
    "startAt" TIMESTAMPTZ(3) NOT NULL,
    "endAt" TIMESTAMPTZ(3) NOT NULL,
    "status" "ReservationStatus" NOT NULL DEFAULT 'CONFIRMED',
    "note" TEXT,
    "cancelledAt" TIMESTAMPTZ(3),
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "reservation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "city_name_key" ON "city"("name");

-- CreateIndex
CREATE UNIQUE INDEX "city_slug_key" ON "city"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "sport_name_key" ON "sport"("name");

-- CreateIndex
CREATE INDEX "field_cityId_sportId_status_idx" ON "field"("cityId", "sportId", "status");

-- CreateIndex
CREATE INDEX "field_sportId_status_idx" ON "field"("sportId", "status");

-- CreateIndex
CREATE INDEX "field_closure_fieldId_startAt_idx" ON "field_closure"("fieldId", "startAt");

-- CreateIndex
CREATE INDEX "reservation_userId_startAt_idx" ON "reservation"("userId", "startAt");

-- CreateIndex
CREATE INDEX "reservation_fieldId_startAt_idx" ON "reservation"("fieldId", "startAt");

-- AddForeignKey
ALTER TABLE "field" ADD CONSTRAINT "field_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "city"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "field" ADD CONSTRAINT "field_sportId_fkey" FOREIGN KEY ("sportId") REFERENCES "sport"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "field_schedule" ADD CONSTRAINT "field_schedule_fieldId_fkey" FOREIGN KEY ("fieldId") REFERENCES "field"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "field_closure" ADD CONSTRAINT "field_closure_fieldId_fkey" FOREIGN KEY ("fieldId") REFERENCES "field"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_fieldId_fkey" FOREIGN KEY ("fieldId") REFERENCES "field"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- These checks and the exclusion constraint must be preserved in future migrations.
ALTER TABLE "field"
    ADD CONSTRAINT "field_capacity_positive" CHECK ("playerCapacity" > 0),
    ADD CONSTRAINT "field_duration_positive" CHECK ("slotDurationMinutes" > 0);

ALTER TABLE "field_schedule"
    ADD CONSTRAINT "field_schedule_weekday" CHECK ("dayOfWeek" BETWEEN 1 AND 7),
    ADD CONSTRAINT "field_schedule_hours" CHECK (
        "openingMinute" >= 0 AND "openingMinute" < "closingMinute" AND "closingMinute" <= 1440
    );

ALTER TABLE "field_closure"
    ADD CONSTRAINT "field_closure_interval" CHECK ("startAt" < "endAt");

ALTER TABLE "reservation"
    ADD CONSTRAINT "reservation_interval" CHECK ("startAt" < "endAt"),
    ADD CONSTRAINT "reservation_no_active_overlap" EXCLUDE USING gist (
        "fieldId" WITH =,
        tstzrange("startAt", "endAt", '[)') WITH &&
    ) WHERE ("status" IN ('PENDING', 'CONFIRMED'));

INSERT INTO "sport" ("name") VALUES ('Football'), ('Tennis'), ('Volleyball');

COMMIT;
