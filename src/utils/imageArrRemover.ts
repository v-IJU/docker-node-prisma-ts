import path from 'path';
import fs from 'fs/promises';

export const imageArrRemover = async (files: Express.Multer.File[], tempDir: string) => {
  try {
    const deletePromises = files.map(async (file) => {
      const finalPath = path.join(tempDir, file.filename);
      await fs.unlink(finalPath);
    });
    await Promise.all(deletePromises);
  } catch (err) {
    throw err;
  }
};
