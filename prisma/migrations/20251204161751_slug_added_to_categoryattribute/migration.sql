/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `CategoryAttribute` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `slug` to the `CategoryAttribute` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CategoryAttribute" ADD COLUMN     "slug" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "CategoryAttribute_slug_key" ON "CategoryAttribute"("slug");
