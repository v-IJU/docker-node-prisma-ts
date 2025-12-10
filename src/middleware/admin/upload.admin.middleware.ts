// src/middleware/admin/upload.admin.middleware.ts
import multer from 'multer';
import path from 'path';
import { Request, Response, NextFunction } from 'express';
import fs from 'fs';

// Always use project root as base
const TEMP_UPLOAD_DIR = path.join(process.cwd(), 'temp', 'uploads', 'profileImages');

function ensureDirExists(dir: string) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

export const upload = (fieldName: string) => {
  ensureDirExists(TEMP_UPLOAD_DIR);

  const storage = multer.diskStorage({
    destination: (req: any, file: any, cb: any) => {
      cb(null, TEMP_UPLOAD_DIR);
    },
    filename: (req: any, file: any, cb: any) => {
      const ext = path.extname(file.originalname);
      const baseName = path.basename(file.originalname, ext).replace(/\s+/g, '_');
      const uniqueName = `${Date.now()}-${baseName}${ext}`;
      cb(null, uniqueName);
    },
  });

  const uploader = multer({
    storage,
    limits: { fileSize: 2 * 1024 * 1024 }, // 2MB
    fileFilter(req: any, file: any, cb: any) {
      if (!file.mimetype.startsWith('image/')) {
        return cb(new Error('Only image files are allowed'));
      }
      cb(null, true);
    },
  }).single(fieldName);

  return (req: Request, res: Response, next: NextFunction) => {
    uploader(req, res, (err: any) => {
      if (err) {
        // Optional: better error messages
        const message =
          err.code === 'LIMIT_FILE_SIZE'
            ? 'File size must be less than 2MB'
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
