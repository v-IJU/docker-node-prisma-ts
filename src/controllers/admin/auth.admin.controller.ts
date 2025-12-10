import { NextFunction, Request, Response } from 'express';
import { prisma } from '../../lib/prisma';
import { ApiError } from '../../utils/apiError.utils';
import bcrypt from 'bcrypt';
import { generateToken } from '../../utils/auth.utils';
import { Role, UserRole } from '../../lib/generated/prisma/client';
import path from 'path';
import fs from 'fs/promises';
import { imageUploader } from '../../utils/imageUploader';

const finalDir = path.join(process.cwd(), 'public', 'uploads', 'profileImages');

export const register = async (req: any, res: Response, next: NextFunction) => {
  try {
    // if valid roleId exists add user with role. Else add user without role
    const { name, email, password, phone, roleId } = req.body || {};
    const file = req.file;

    if (!email || !password || !name) {
      throw new ApiError(400, 'Required fields missing: name, email, or password.');
    }
    const existingAdmin = await prisma.user.findUnique({ where: { email } });
    if (existingAdmin) {
      throw new ApiError(409, 'Email already registered.');
    }
    let existingRole: Role | null = null;
    if (roleId) {
      if (isNaN(roleId)) throw new ApiError(400, 'Invalid role id.');
      existingRole = await prisma.role.findUnique({ where: { id: Number(roleId) } });
      if (!existingRole) {
        throw new ApiError(404, 'Role not found.');
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    //uploaded to files table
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

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        phone: phone || null,
        isActive: true,
        profileImageId: uploadedFileId,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
        profileImage: {
          select: {
            id: true,
            storagePath: true,
            filename: true,
            fileSize: true,
          },
        },
      },
    });

    const token = generateToken(newUser.id, newUser.email);

    let userRole: UserRole | null = null;
    if (roleId && existingRole) {
      userRole = await prisma.userRole.create({
        data: {
          userId: newUser.id,
          roleId: existingRole.id,
        },
        include: { role: true },
      });
    }

    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      data: {...newUser, roles: userRole ? [userRole] : []},
    });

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

export const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      throw new ApiError(400, 'Missing required fields: email or password.');
    }
    const user = await prisma.user.findUnique({
      where: { email },
      include: { profileImage: true, roles: { include: { role: true } } },
    });

    if (!user || !user.isActive) {
      throw new ApiError(401, 'Invalid credentials or inactive account.');
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      throw new ApiError(401, 'Invalid credentials.');
    }
    const token = generateToken(user.id, user.email);
    const userWithoutPassword = { ...user, password: undefined };
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      data: userWithoutPassword,
    });
  } catch (error) {
    next(error);
  }
};
