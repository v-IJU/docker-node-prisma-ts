/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `category_attribute_type_values` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[categoryTypeId,slug]` on the table `category_attribute_type_values` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "category_attribute_type_values_slug_key" ON "category_attribute_type_values"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "category_attribute_type_values_categoryTypeId_slug_key" ON "category_attribute_type_values"("categoryTypeId", "slug");
