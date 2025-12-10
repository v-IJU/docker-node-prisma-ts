import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/apiError.utils';
import slugify from 'slugify';
import path from 'path';
import { imageArrUploader } from '../../utils/imageArrUploader';
import { imageArrRemover } from '../../utils/imageArrRemover';
import { hasDuplicates } from '../../utils/helper/arrHelper';

const FINAL_UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads', 'categoryImages');
//category
export const createCategory = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { name, arabicName, parentId } = req.body || {};

    const parsedAttributes = JSON.parse(req.body.attributes);
    const parsedAttributeTypeIds = JSON.parse(req.body.attributeTypeIds);

    if (!name || !arabicName) {
      throw new ApiError(400, 'Missing required field name or arabicName');
    }
    const slug = slugify(name, { lower: true, strict: true });
    const existingCategory = await prisma.category.findUnique({ where: { slug } });
    if (existingCategory) {
      throw new ApiError(409, `Category already exists`);
    }

    if (parentId) {
      const parentCategory = await prisma.category.findUnique({ where: { id: Number(parentId) } });
      if (!parentCategory) {
        throw new ApiError(404, 'Parent category not found');
      }
    }

    if (!Array.isArray(parsedAttributes) || !Array.isArray(parsedAttributeTypeIds)) {
      throw new ApiError(400, 'attributeValues and attributeTypeIds must be arrays');
    }

    if (parsedAttributes.length !== parsedAttributeTypeIds.length) {
      throw new ApiError(400, 'attributeValues and attributeTypeIds must have the same length');
    }

    //check if attribute values are unique
    if (hasDuplicates(parsedAttributes) || hasDuplicates(parsedAttributeTypeIds)) {
      throw new ApiError(400, 'attributeValues and attributeTypeIds must be unique');
    }

    //check category attribute types exist
    const categoryAttributeTypes = await prisma.categoryAttributeType.findMany({
      where: { id: { in: parsedAttributeTypeIds } },
    });

    if (categoryAttributeTypes.length !== parsedAttributeTypeIds.length) {
      throw new ApiError(404, 'Category attribute type not found');
    }

    //category creation
    const categoryName = { en: name, ar: arabicName };
    const category = await prisma.category.create({
      data: {
        name: categoryName,
        slug,
        parentId: Number(parentId) || null,
      },
    });

    //category image upload
    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const uploadedFiles = await imageArrUploader(FINAL_UPLOAD_DIR, files);

      const createdFiles = await prisma.file.createManyAndReturn({ data: uploadedFiles });

      const fileAssociations = createdFiles.map((file: any, i: number) => ({
        fileId: file.id,
        categoryId: category.id,
        isPrimary: i === 0 ? true : false,
        sortOrder: i,
      }));

      await prisma.fileAssociation.createMany({ data: fileAssociations });
    }

    // category attribute creation
    const attributeData = [];
    for (let i = 0; i < parsedAttributes.length; i++) {
      attributeData.push({
        name: parsedAttributes[i],
        categoryId: category.id,
        typeId: parsedAttributeTypeIds[i],
      });
    }

    await prisma.categoryAttribute.createMany({
      data: attributeData,
    });

    const createdCategory = await prisma.category.findUnique({
      where: { id: category.id },
      include: {
        files: {
          include: { file: true },
        },
        categoryFilter: {
          include: {
            categoryAttributeType: {
              include: { categoryAttributeTypeValue: true },
            },
          },
        },
      },
    });

    res
      .status(201)
      .json({ success: true, message: 'Category created successfully', data: createdCategory });
  } catch (error) {
    console.log(error);
    try {
      if (req.files && req.files.length > 0) {
        const TEMP_UPLOAD_DIR = path.join(process.cwd(), 'temp', 'uploads', 'categoryImages');
        await imageArrRemover(req.files, TEMP_UPLOAD_DIR);
      }
    } catch (err) {
      console.log(err);
    }
    next(error);
  }
};

export const updateCategory = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid category id.');
    }

    const category = await prisma.category.findUnique({ where: { id: Number(id) } });
    if (!category) {
      throw new ApiError(404, 'Category not found.');
    }

    const { name, arabicName, parentId, removedImageIds } = req.body || {};
    if (!name && !arabicName && !parentId) {
      throw new ApiError(400, 'Missing required field name or arabicName or parentId');
    }

    if (parentId && isNaN(Number(parentId))) {
      throw new ApiError(400, 'Invalid parentId');
    }
    if (parentId && !isNaN(Number(parentId))) {
      if (Number(id) === Number(parentId)) {
        throw new ApiError(400, 'Category cannot be its own parent.');
      }
      const parentCategory = await prisma.category.findUnique({ where: { id: parentId } });
      if (!parentCategory) {
        throw new ApiError(404, 'Parent category not found');
      }
    }

    //remove images
    if (removedImageIds && Array.isArray(removedImageIds) && removedImageIds.length > 0) {
    }

    const files = req.files as Express.Multer.File[];
    if (files && files.length > 0) {
      const uploadedFiles = await imageArrUploader(FINAL_UPLOAD_DIR, files);

      const createdFiles = await prisma.file.createManyAndReturn({ data: uploadedFiles });

      const fileAssociations = createdFiles.map((file: any, i: number) => ({
        fileId: file.id,
        categoryId: category.id,
        isPrimary: i === 0 ? true : false,
        sortOrder: i,
      }));

      await prisma.fileAssociation.createMany({ data: fileAssociations });
    }

    const updatedCategory = await prisma.category.update({
      where: { id: Number(id) },
      data: {
        name: name ? name : category.name,
        slug: name ? slugify(name, { lower: true, strict: true }) : category.slug,
        parentId: parentId ? parentId : category.parentId,
      },
    });

    res
      .status(200)
      .json({ success: true, message: 'Category updated successfully', data: updatedCategory });
  } catch (error) {
    try {
      if (req.files && req.files.length > 0) {
        const TEMP_UPLOAD_DIR = path.join(process.cwd(), 'temp', 'uploads', 'categoryImages');
        await imageArrRemover(req.files, TEMP_UPLOAD_DIR);
      }
    } catch (err) {
      console.log(err);
    }
    next(error);
  }
};

export const getCategories = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const parentId = Number(req.query.parentId);
    const file = Number(req.query.file);

    if (isNaN(parentId) || isNaN(file)) {
      throw new ApiError(400, 'parentId and file must be valid numbers');
    }

    if (parentId !== 0 && parentId !== -1) {
      const parentExists = await prisma.category.findUnique({
        where: { id: parentId },
      });
      if (!parentExists) throw new ApiError(404, 'Parent category not found');
    }

    const where: any = {};
    if (parentId === -1) where.parentId = null;
    else if (parentId >= 1) where.parentId = parentId;

    const include: any = {
      parent: true,
    };
    if (file === 1) {
      include.files = {
        include: { file: true },
      };
    }

    const categories = await prisma.category.findMany({
      where: parentId === 0 ? undefined : where,
      include,
    });

    res.status(200).json({
      success: true,
      message: 'Categories fetched successfully',
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};

export const getCategory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id || isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid category id.');
    }

    const category = await prisma.category.findUnique({
      where: { id: Number(id) },
      include: {
        files: {
          include: { file: true },
        },
        categoryFilter: {
          include: {
            categoryAttributeType: {
              include: {
                categoryAttributeTypeValue: true,
              },
            },
          },
        },
      },
    });
    if (!category) {
      throw new ApiError(404, 'Category not found.');
    }

    res
      .status(200)
      .json({ success: true, message: 'Category fetched successfully', data: category });
  } catch (error) {
    next(error);
  }
};

export const deleteCategory = async (req: Request, res: Response, next: NextFunction) => {};
