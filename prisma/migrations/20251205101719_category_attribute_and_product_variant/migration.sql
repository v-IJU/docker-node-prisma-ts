/*
  Warnings:

  - You are about to drop the column `productId` on the `AttributeValue` table. All the data in the column will be lost.
  - You are about to drop the column `currency` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `long_description` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `price` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `short_description` on the `products` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `products` table. All the data in the column will be lost.
  - You are about to drop the `ProuctVariant` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `categoryId` to the `AttributeValue` table without a default value. This is not possible if the table is not empty.
  - Added the required column `productVariantId` to the `AttributeValue` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "ProductUom" AS ENUM ('Nos');

-- DropForeignKey
ALTER TABLE "AttributeValue" DROP CONSTRAINT "AttributeValue_productId_fkey";

-- DropForeignKey
ALTER TABLE "wishlists" DROP CONSTRAINT "wishlists_product_id_fkey";

-- DropIndex
DROP INDEX "category_attribute_type_values_slug_key";

-- AlterTable
ALTER TABLE "AttributeValue" DROP COLUMN "productId",
ADD COLUMN     "categoryId" INTEGER NOT NULL,
ADD COLUMN     "productVariantId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "file_associations" ADD COLUMN     "product_varient_id" INTEGER;

-- AlterTable
ALTER TABLE "products" DROP COLUMN "currency",
DROP COLUMN "long_description",
DROP COLUMN "price",
DROP COLUMN "short_description",
DROP COLUMN "status";

-- DropTable
DROP TABLE "ProuctVariant";

-- CreateTable
CREATE TABLE "product_variants" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "is_base_varient" BOOLEAN NOT NULL,
    "short_description" JSONB,
    "long_description" JSONB,
    "price" DECIMAL(65,30) NOT NULL DEFAULT 0.00,
    "currency" TEXT NOT NULL DEFAULT 'AED',
    "status" "ProductStatus" NOT NULL DEFAULT 'DRAFT',
    "stock" INTEGER NOT NULL DEFAULT 0,
    "uom" "ProductUom" NOT NULL DEFAULT 'Nos',
    "category_id" INTEGER NOT NULL,
    "product_id" INTEGER NOT NULL,
    "dimension" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "product_variants_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "product_variants_slug_key" ON "product_variants"("slug");

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttributeValue" ADD CONSTRAINT "AttributeValue_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttributeValue" ADD CONSTRAINT "AttributeValue_productVariantId_fkey" FOREIGN KEY ("productVariantId") REFERENCES "product_variants"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "file_associations" ADD CONSTRAINT "file_associations_product_varient_id_fkey" FOREIGN KEY ("product_varient_id") REFERENCES "product_variants"("id") ON DELETE SET NULL ON UPDATE CASCADE;
