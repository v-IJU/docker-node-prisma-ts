import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.utils';
import { prisma } from '../../lib/prisma';

export const createTag = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, arabicName } = req.body || {};
    if (!name && !arabicName) {
      throw new ApiError(400, 'Missing required field name or arabicName');
    }
    const tag = await prisma.tag.create({
      data: {
        name: { en: name, ar: arabicName },
      },
    });
    res.status(201).json({ success: true, message: 'Tag created successfully', data: tag });
  } catch (error) {
    next(error);
  }
};

type JsonName = {
  en: string;
  ar: string;
};

export const updateTag = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    if (!id) {
      throw new ApiError(400, 'Missing required field id');
    }
    if (isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid id');
    }
    const { name, arabicName } = req.body || {};
    if (!name && !arabicName) {
      throw new ApiError(400, 'Missing required field name or arabicName');
    }
    const tag = await prisma.tag.findUnique({ where: { id: Number(id) } });
    if (!tag) {
      throw new ApiError(404, 'Tag not found');
    }

    const existingTagName = tag.name as JsonName;

    const updatedTag = await prisma.tag.update({
      where: { id: Number(id) },
      data: {
        name: { en: name || existingTagName.en, ar: arabicName || existingTagName.ar },
      },
    });
    res.status(200).json({ success: true, message: 'Tag updated successfully', data: updatedTag });
  } catch (error) {
    next(error);
  }
};

export const deleteTag = async (req: Request, res: Response, next: NextFunction) => {};

export const getTags = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const tags = await prisma.tag.findMany();
    res.status(200).json({ success: true, message: 'Tags fetched successfully', data: tags });
  } catch (error) {
    next(error);
  }
};
