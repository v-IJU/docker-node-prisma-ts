-- CreateTable
CREATE TABLE "category_attribute_type_values" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "categoryTypeId" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "category_attribute_type_values_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "category_attribute_type_values" ADD CONSTRAINT "category_attribute_type_values_categoryTypeId_fkey" FOREIGN KEY ("categoryTypeId") REFERENCES "category_attribute_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
