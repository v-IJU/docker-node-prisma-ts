import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.utils';
import { prisma } from '../../lib/prisma';
import slugify from 'slugify';

export const createProduct = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, arabicName, primaryCategoryId, productVariants } = req.body || {};

    //validations
    if (!name && !arabicName && !primaryCategoryId) {
      throw new ApiError(
        400,
        'Missing required field name or arabicName or primaryCategoryId of product',
      );
    }

    if (isNaN(Number(primaryCategoryId))) {
      throw new ApiError(400, 'Invalid primaryCategoryId of product');
    }

    const primaryCategory = await prisma.category.findUnique({
      where: { id: Number(primaryCategoryId) },
    });

    if (!primaryCategory) {
      throw new ApiError(404, 'Primary category not found');
    }

    const existingProduct = await prisma.product.findFirst({
      where: { slug: slugify(name, { lower: true, strict: true }) },
    });

    if (existingProduct) {
      throw new ApiError(409, 'Product already exists with same name');
    }

    if (!productVariants || !Array.isArray(productVariants) || productVariants.length === 0) {
      throw new ApiError(400, 'Missing required field productVariants');
    }

    //product creation
    const product = await prisma.product.create({
      data: {
        name: { en: name, ar: arabicName },
        slug: slugify(name, { lower: true, strict: true }),
        primaryCategoryId: Number(primaryCategoryId),
      },
    });

    //prduct varient creation
  } catch (error) {
    next(error);
  }
};
