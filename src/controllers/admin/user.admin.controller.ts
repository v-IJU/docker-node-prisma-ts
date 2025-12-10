import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/apiError.utils';
import { imageUploader } from '../../utils/imageUploader';
import path from 'path';
import fs from 'fs/promises';
import { File } from '../../lib/generated/prisma/client';

const finalDir = path.join(process.cwd(), 'public', 'uploads', 'profileImages');

export const getUsers = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      omit: {
        password: true,
      },
      include: {
        profileImage: true,
        roles: {
          include: {
            role: true,
          },
        },
      },
    });
    res.status(200).json({ success: true, message: 'Users fetched successfully', data: users });
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: any, res: Response, next: NextFunction) => {
  try {
    const file = req.file;
    const { id } = req.params;
    if (isNaN(Number(id))) {
      throw new ApiError(400, 'Invalid user id.');
    }

    const user = await prisma.user.findUnique({ where: { id: Number(id) } });
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }

    let existingFile: File | null = null;
    if (file && user.profileImageId) {
      existingFile = await prisma.file.findUnique({ where: { id: user.profileImageId } });
      if (!existingFile) {
        throw new ApiError(404, 'File not found.');
      }
    }
    // isActive => 0 false isActive => 1 true
    const { name, email, phone, isActive } = req.body || {};
    if (!name && !email && !phone && !file && !isActive) {
      throw new ApiError(400, 'Fields are empty.');
    }

    if (isActive && (isNaN(isActive) || Number(isActive) < 0 || Number(isActive) > 1)) {
      throw new ApiError(400, 'Invalid isActive value');
    }

    if (email) {
      const existingUser = await prisma.user.findUnique({ where: { email } });
      if (existingUser && existingUser.id !== Number(id)) {
        throw new ApiError(409, 'Email already registered.');
      }
    }

    let uploadedFileId: number | null = null;
    if (file) {
      const newFileName = await imageUploader(finalDir, file);
      const imageUrl = `public/uploads/profileImages/${newFileName}`;

      if (newFileName && imageUrl) {
        const imageFile = await prisma.file.create({
          data: {
            filename: file.originalname,
            mimeType: file.mimetype,
            storagePath: imageUrl,
          },
        });
        if (imageFile) {
          uploadedFileId = imageFile.id;
        }
      }
    }

    const updatedUser = await prisma.user.update({
      where: { id: Number(id) },
      data: {
        name,
        email,
        phone,
        profileImageId: uploadedFileId || user.profileImageId,
        isActive: !isActive ? user.isActive : isActive == 1 ? true : false,
      },
      omit: { password: true },
      include: { profileImage: true },
    });

    if (
      file &&
      existingFile &&
      updatedUser &&
      user &&
      user.profileImageId &&
      user.profileImageId !== updatedUser.profileImageId
    ) {
      await fs.unlink(existingFile.storagePath);
      await prisma.file.delete({ where: { id: user.profileImageId } });
    }

    res
      .status(200)
      .json({ success: true, message: 'User updated successfully', data: updatedUser });
  } catch (error) {
    if (req.file && req.file.path) {
      try {
        await fs.unlink(req.file.path);
      } catch (deleteErr) {
        console.error('Failed to delete temp file:', deleteErr);
      }
    }
    next(error);
  }
};

export const getUser = async (req: any, res: Response, next: NextFunction) => {
  try {
    if (!req.user.id) {
      throw new ApiError(401, 'Unauthorized');
    }
    const user = await prisma.user.findUnique({
      where: { id: Number(req.user.id) },
      omit: { password: true },
      include: { profileImage: true, roles: { include: { role: true } } },
    });
    if (!user) {
      throw new ApiError(404, 'User not found.');
    }
    res.status(200).json({ success: true, message: 'User fetched successfully', data: user });
  } catch (error) {
    next(error);
  }
};
