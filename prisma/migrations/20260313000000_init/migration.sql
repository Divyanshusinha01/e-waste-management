-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'ASSIGNED', 'COLLECTED', 'PROCESSING', 'COMPLETED', 'CANCELLED');

-- CreateTable
CREATE TABLE "customer" (
    "customer_id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "customer_pkey" PRIMARY KEY ("customer_id")
);

-- CreateTable
CREATE TABLE "collection_center" (
    "center_id" SERIAL NOT NULL,
    "center_name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "contact" TEXT NOT NULL,

    CONSTRAINT "collection_center_pkey" PRIMARY KEY ("center_id")
);

-- CreateTable
CREATE TABLE "collector" (
    "collector_id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "center_id" INTEGER NOT NULL,

    CONSTRAINT "collector_pkey" PRIMARY KEY ("collector_id")
);

-- CreateTable
CREATE TABLE "waste_category" (
    "category_id" SERIAL NOT NULL,
    "category_name" TEXT NOT NULL,
    "description" TEXT NOT NULL,

    CONSTRAINT "waste_category_pkey" PRIMARY KEY ("category_id")
);

-- CreateTable
CREATE TABLE "collection_request" (
    "request_id" SERIAL NOT NULL,
    "request_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
    "customer_id" INTEGER NOT NULL,
    "center_id" INTEGER,
    "collector_id" INTEGER,

    CONSTRAINT "collection_request_pkey" PRIMARY KEY ("request_id")
);

-- CreateTable
CREATE TABLE "request_item" (
    "item_id" SERIAL NOT NULL,
    "quantity" INTEGER NOT NULL,
    "weight" DECIMAL(10,2) NOT NULL,
    "request_id" INTEGER NOT NULL,
    "category_id" INTEGER NOT NULL,

    CONSTRAINT "request_item_pkey" PRIMARY KEY ("item_id")
);

-- CreateTable
CREATE TABLE "recycling_facility" (
    "facility_id" SERIAL NOT NULL,
    "facility_name" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "contact" TEXT NOT NULL,

    CONSTRAINT "recycling_facility_pkey" PRIMARY KEY ("facility_id")
);

-- CreateTable
CREATE TABLE "recycling_record" (
    "record_id" SERIAL NOT NULL,
    "processing_date" TIMESTAMP(3) NOT NULL,
    "recovered_weight" DECIMAL(10,2) NOT NULL,
    "item_id" INTEGER NOT NULL,
    "facility_id" INTEGER NOT NULL,

    CONSTRAINT "recycling_record_pkey" PRIMARY KEY ("record_id")
);

-- CreateTable
CREATE TABLE "disposal_record" (
    "disposal_id" SERIAL NOT NULL,
    "disposal_method" TEXT NOT NULL,
    "disposal_date" TIMESTAMP(3) NOT NULL,
    "record_id" INTEGER NOT NULL,

    CONSTRAINT "disposal_record_pkey" PRIMARY KEY ("disposal_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "customer_email_key" ON "customer"("email");

-- CreateIndex
CREATE UNIQUE INDEX "collection_center_center_name_key" ON "collection_center"("center_name");

-- CreateIndex
CREATE INDEX "collector_center_id_idx" ON "collector"("center_id");

-- CreateIndex
CREATE UNIQUE INDEX "waste_category_category_name_key" ON "waste_category"("category_name");

-- CreateIndex
CREATE INDEX "collection_request_customer_id_idx" ON "collection_request"("customer_id");

-- CreateIndex
CREATE INDEX "collection_request_center_id_idx" ON "collection_request"("center_id");

-- CreateIndex
CREATE INDEX "collection_request_collector_id_idx" ON "collection_request"("collector_id");

-- CreateIndex
CREATE INDEX "collection_request_status_request_date_idx" ON "collection_request"("status", "request_date");

-- CreateIndex
CREATE INDEX "request_item_request_id_idx" ON "request_item"("request_id");

-- CreateIndex
CREATE INDEX "request_item_category_id_idx" ON "request_item"("category_id");

-- CreateIndex
CREATE UNIQUE INDEX "recycling_facility_facility_name_key" ON "recycling_facility"("facility_name");

-- CreateIndex
CREATE INDEX "recycling_record_item_id_idx" ON "recycling_record"("item_id");

-- CreateIndex
CREATE INDEX "recycling_record_facility_id_idx" ON "recycling_record"("facility_id");

-- CreateIndex
CREATE UNIQUE INDEX "disposal_record_record_id_key" ON "disposal_record"("record_id");

-- AddForeignKey
ALTER TABLE "collector" ADD CONSTRAINT "collector_center_id_fkey" FOREIGN KEY ("center_id") REFERENCES "collection_center"("center_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_request" ADD CONSTRAINT "collection_request_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "customer"("customer_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_request" ADD CONSTRAINT "collection_request_center_id_fkey" FOREIGN KEY ("center_id") REFERENCES "collection_center"("center_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "collection_request" ADD CONSTRAINT "collection_request_collector_id_fkey" FOREIGN KEY ("collector_id") REFERENCES "collector"("collector_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_request_id_fkey" FOREIGN KEY ("request_id") REFERENCES "collection_request"("request_id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "waste_category"("category_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recycling_record" ADD CONSTRAINT "recycling_record_item_id_fkey" FOREIGN KEY ("item_id") REFERENCES "request_item"("item_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "recycling_record" ADD CONSTRAINT "recycling_record_facility_id_fkey" FOREIGN KEY ("facility_id") REFERENCES "recycling_facility"("facility_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "disposal_record" ADD CONSTRAINT "disposal_record_record_id_fkey" FOREIGN KEY ("record_id") REFERENCES "recycling_record"("record_id") ON DELETE RESTRICT ON UPDATE CASCADE;


ALTER TABLE "request_item" ADD CONSTRAINT "request_item_quantity_nonnegative" CHECK ("quantity" >= 0);
ALTER TABLE "request_item" ADD CONSTRAINT "request_item_weight_nonnegative" CHECK ("weight" >= 0);
ALTER TABLE "recycling_record" ADD CONSTRAINT "recycling_record_recovered_weight_nonnegative" CHECK ("recovered_weight" >= 0);
