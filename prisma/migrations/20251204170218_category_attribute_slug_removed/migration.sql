/*
  Warnings:

  - You are about to drop the column `slug` on the `CategoryAttribute` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "CategoryAttribute_slug_key";

-- AlterTable
ALTER TABLE "CategoryAttribute" DROP COLUMN "slug";
