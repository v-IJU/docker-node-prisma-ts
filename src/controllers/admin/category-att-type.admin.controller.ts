import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.utils';
import { prisma } from '../../lib/prisma';
import slugify from 'slugify';
import { hasDuplicates, isNumberArray } from '../../utils/helper/arrHelper';

//category attribute Type
export const createCategoryAttributeType = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { name, values } = req.body || {};

    if (!Array.isArray(values)) {
      throw new ApiError(400, 'Missing required field values');
    }

    if (!name) {
      throw new ApiError(400, 'Missing required field name');
    }

    const existingCategoryAttributeType = await prisma.categoryAttributeType.findFirst({
      where: { slug: slugify(name, { lower: true, strict: true }) },
    });
    if (existingCategoryAttributeType) {
      throw new ApiError(409, 'Category attribute type already exists');
    }

    if (hasDuplicates(values)) {
      throw new ApiError(409, 'Category attribute type values must be unique');
    }

    //category attribute Type creation
    const categoryAttributeType = await prisma.categoryAttributeType.create({
      data: {
        name,
        slug: slugify(name, { lower: true, strict: true }),
      },
    });

    //category attribute Type value creation
    await prisma.categoryAttributeTypeValue.createMany({
      data: values.map((value: string) => ({
        name: value,
        slug: slugify(value, { lower: true, strict: true }),
        categoryTypeId: categoryAttributeType.id,
      })),
    });

    const createdCategoryAttributeType = await prisma.categoryAttributeType.findUnique({
      where: { id: categoryAttributeType.id },
      include: { categoryAttributeTypeValue: true },
    });

    if (!createdCategoryAttributeType) {
      throw new ApiError(404, 'Category attribute type not found');
    }

    res.status(201).json({
      success: true,
      message: 'Category attribute type created successfully',
      data: createdCategoryAttributeType,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCategoryAttributeType = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (id && isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid id');
    }

    const { name, newValues, removedValueIds } = req.body || {};

    if (!name && !newValues && !removedValueIds) {
      throw new ApiError(400, 'Missing required fields');
    }

    if (newValues && !Array.isArray(newValues) && hasDuplicates(newValues)) {
      throw new ApiError(400, 'Invalid values');
    }

    if (
      removedValueIds &&
      (!Array.isArray(removedValueIds) ||
        hasDuplicates(removedValueIds) ||
        !isNumberArray(removedValueIds))
    ) {
      throw new ApiError(400, 'Invalid removedValueIds');
    }

    const categoryAttributeType = await prisma.categoryAttributeType.findFirst({
      where: { id: Number(id) },
    });
    if (!categoryAttributeType) {
      throw new ApiError(404, 'Category attribute type not found');
    }

    if (newValues && newValues.length > 0) {
      const existing = await prisma.categoryAttributeTypeValue.findMany({
        where: {
          slug: {
            in: newValues.map((v: string) => slugify(v, { lower: true, strict: true })),
          },
          categoryTypeId: categoryAttributeType.id,
        },
      });

      const existingSlugs = new Set(existing.map((e) => e.slug));
      const valuesToInsert = newValues
        .map((value: string) => ({
          name: value,
          slug: slugify(value, { lower: true, strict: true }),
          categoryTypeId: categoryAttributeType.id,
        }))
        .filter((item: any) => !existingSlugs.has(item.slug));

      if (valuesToInsert.length > 0) {
        await prisma.categoryAttributeTypeValue.createMany({
          data: valuesToInsert,
        });
      }
    }

    if (removedValueIds && removedValueIds.length > 0) {
      await prisma.categoryAttributeTypeValue.deleteMany({
        where: {
          id: {
            in: removedValueIds,
          },
        },
      });
    }

    if (name) {
      await prisma.categoryAttributeType.update({
        where: { id: Number(id) },
        data: {
          name,
          slug: slugify(name, { lower: true, strict: true }),
        },
      });
    }

    const updatedCategoryAttributeType = await prisma.categoryAttributeType.findUnique({
      where: { id: Number(id) },
      include: { categoryAttributeTypeValue: true },
    });

    if (!updatedCategoryAttributeType) {
      throw new ApiError(404, 'Category attribute type not found');
    }

    res.status(200).json({
      success: true,
      message: 'Category attribute type updated successfully',
      data: updatedCategoryAttributeType,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryAttributeTypes = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const categoryAttributeTypes = await prisma.categoryAttributeType.findMany();
    res.status(200).json({
      success: true,
      message: 'Category attribute types fetched successfully',
      data: categoryAttributeTypes,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategoryAttributeTypeValues = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { id } = req.params;
    if (id && isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid id');
    }

    const categoryAttributeType = await prisma.categoryAttributeType.findFirst({
      where: { id: Number(id) },
    });
    if (!categoryAttributeType) {
      throw new ApiError(404, 'Category attribute type not found');
    }

    const categoryAttributeTypeValues = await prisma.categoryAttributeTypeValue.findMany({
      where: { categoryTypeId: Number(id) },
    });

    res.status(200).json({
      success: true,
      message: 'Category attribute type values fetched successfully',
      data: categoryAttributeTypeValues,
    });
  } catch (error) {
    next(error);
  }
};
