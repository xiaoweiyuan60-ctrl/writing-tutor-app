import multer from 'multer';
import path from 'path';

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedVideoTypes = /mp4|avi|mov|wmv|flv|webm/;
  const allowedImageTypes = /jpg|jpeg|png|gif|webp/;
  
  const extname = path.extname(file.originalname).toLowerCase().slice(1);
  const isVideo = allowedVideoTypes.test(extname);
  const isImage = allowedImageTypes.test(extname);
  
  if (isVideo || isImage) {
    cb(null, true);
  } else {
    cb(new Error('不支持的文件类型'));
  }
};

export const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 200 * 1024 * 1024,
  },
});
