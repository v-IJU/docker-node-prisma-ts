import fs from 'fs/promises';
import path from 'path';

export const imageUploader = async (finalDir: string, file: any): Promise<string> => {
  try {
    await fs.mkdir(finalDir, { recursive: true });
    const ext = path.extname(file.originalname);
    const newFileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const finalPath = path.join(finalDir, newFileName);
    await fs.rename(file.path, finalPath);
    return newFileName;
  } catch (error) {
    throw error;
  }
};
