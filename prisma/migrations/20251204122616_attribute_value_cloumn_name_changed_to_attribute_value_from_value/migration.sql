/*
  Warnings:

  - You are about to drop the column `value` on the `AttributeValue` table. All the data in the column will be lost.
  - Added the required column `attribueValue` to the `AttributeValue` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "AttributeValue" DROP COLUMN "value",
ADD COLUMN     "attribueValue" TEXT NOT NULL;
