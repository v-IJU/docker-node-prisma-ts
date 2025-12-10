import path from 'path';
import fs from 'fs/promises';
import fsSync from 'fs';

export const imageArrUploader = async (finalDir: string, files: any[]) => {
    try{
          if (!fsSync.existsSync(finalDir)) {
            await fs.mkdir(finalDir, { recursive: true });
          }
    
          const movePromises = files.map(async (file) => {
            const tempPath = file.path;
            const finalPath = path.join(finalDir, file.filename);
    
            await fs.rename(tempPath, finalPath);
    
            return {
              path: finalPath,
              name: file.filename,
              mimeType: file.mimetype,
              fileSize: file.size,
            };
          });
    
          const movedFiles = await Promise.all(movePromises);
          const uploadedFiles = movedFiles.map((file) => ({
            storagePath: `public/uploads/categoryImages/${file.name}`,
            filename: file.name,
            mimeType: file.mimeType,
            fileSize: file.fileSize,
          }));

          return uploadedFiles;
    }
    catch(error){
        throw error;
    }
};