import bcrypt from 'bcrypt';
import { prisma } from '../../lib/prisma';
import { generateToken } from '../../utils/auth.utils';
import { Customer } from '../../lib/generated/prisma/client';
import { NextFunction, Request, Response } from 'express';
import { ApiError } from '../../utils/apiError.utils';
import { imageUploader } from '../../utils/imageUploader';
import path from 'path';
import fs from 'fs/promises';

const finalDir = path.join(process.cwd(), 'public', 'uploads', 'profileImages');

interface AuthRequest extends Request {
  customer?: Customer;
}

export const register = async (req: any, res: Response, next: NextFunction) => {
  try {
    const { name, email, password } = req.body || {};
    const file = req.file;
    if (!email || !password || !name) {
      throw new ApiError(400, 'Missing required fields: name, email, and password.');
    }
    const existingCustomer = await prisma.customer.findUnique({ where: { email } });
    if (existingCustomer) {
      throw new ApiError(409, 'Email already registered.');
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

    const newCustomer = await prisma.customer.create({
      data: {
        name,
        email,
        password: hashedPassword,
        isActive: true,
        profileImageId: uploadedFileId,
      },
    });
    const token = generateToken(newCustomer.id, newCustomer.email);
    res.status(201).json({
      success: true,
      message: 'Registration successful.',
      token,
      customer: { id: newCustomer.id, name: newCustomer.name, email: newCustomer.email },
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
    const customer = await prisma.customer.findUnique({ where: { email } });

    if (!customer || !customer.isActive) {
      throw new ApiError(401, 'Invalid credentials or inactive account.');
    }

    const isValidPassword = await bcrypt.compare(password, customer.password);
    if (!isValidPassword) {
      throw new ApiError(401, 'Invalid credentials.');
    }
    const token = generateToken(customer.id, customer.email);
    res.json({
      success: true,
      message: 'Login successful.',
      token,
      customer: { id: customer.id, name: customer.name, email: customer.email },
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
  // req.customer is populated by the authenticateCustomer middleware

  // Retrieve customer data including profile image details
  try {
    const customer = req.customer;
    const profile = await prisma.customer.findUnique({
      where: { id: customer!.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        preferredLanguage: true,
        profileImage: {
          select: {
            storagePath: true,
            filename: true,
          },
        },
      },
    });

    if (!profile) {
      throw new ApiError(404, 'Customer profile not found.');
    }

    res.status(200).json({
      success: true,
      message: 'Customer profile retrieved successfully.',
      customer: profile,
    });
  } catch (error) {
    next(error);
  }
};
