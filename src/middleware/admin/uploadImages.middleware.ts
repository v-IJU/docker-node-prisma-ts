import multer from 'multer';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import fs from 'fs';

const TEMP_UPLOAD_DIR = path.join(process.cwd(), 'temp', 'uploads', 'categoryImages');

function ensureDirExists(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export const uploadImages = (fieldName: string, maxCount: number = 10) => {
  ensureDirExists(TEMP_UPLOAD_DIR);

  const storage = multer.diskStorage({
    destination: (req: any, file: any, cb: any) => {
      cb(null, TEMP_UPLOAD_DIR);
    },
    filename: (req: any, file: any, cb: any) => {
      const ext = path.extname(file.originalname);
      const baseName = path.basename(file.originalname, ext).replace(/\s+/g, '_');
      const uniqueName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${baseName}${ext}`;
      cb(null, uniqueName);
    },
  });

  const uploader = multer({
    storage,
    limits: {
      fileSize: 2 * 1024 * 1024, // 2MB per file
    },
    fileFilter(req: any, file: any, cb: any) {
      if (!file.mimetype.startsWith('image/')) {
        return cb(new Error('Only image files are allowed'));
      }
      cb(null, true);
    },
  }).array(fieldName, maxCount); // Changed from .single() to .array()

  return (req: Request, res: Response, next: NextFunction) => {
    console.log('uploadImages middleware called', maxCount);
    uploader(req, res, (err: any) => {
      if (err) {
        // Optional: better error messages
        const message =
          err.code === 'LIMIT_FILE_SIZE'
            ? 'File size must be less than 2MB'
            : err.code === 'LIMIT_UNEXPECTED_FILE'
              ? `Too many files. Maximum ${maxCount} files allowed`
              : err.message || 'File upload failed';

        return res.status(400).json({
          success: false,
          message,
        });
      }
      next();
    });
  };
};
