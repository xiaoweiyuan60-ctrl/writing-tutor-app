import { Router, Request, Response } from 'express';
import { upload } from '../middleware/upload';
import { authenticate, requireAdmin } from '../middleware/auth';
import path from 'path';
import fs from 'fs';
import { uploadToOss } from '../utils/oss';

const router = Router();

router.post(
  '/file',
  authenticate,
  requireAdmin,
  upload.single('file'),
  async (req: Request, res: Response) => {
    if (!req.file) {
      return res.status(400).json({ error: '没有文件上传' });
    }

    const ext = path.extname(req.file.originalname || '').toLowerCase();
    const isVideo = req.file.mimetype.startsWith('video/');
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    const objectKey = `${isVideo ? 'videos' : 'images'}/${fileName}`;

    try {
      const url = await uploadToOss(objectKey, req.file.buffer, req.file.mimetype);
      return res.json({
        message: '文件上传成功(OSS)',
        url,
        filename: fileName,
        size: req.file.size,
        provider: 'oss',
      });
    } catch (error) {
      const uploadDir = process.env.UPLOAD_DIR || './uploads';
      const localDir = path.join(uploadDir, isVideo ? 'videos' : 'images');
      fs.mkdirSync(localDir, { recursive: true });
      const localPath = path.join(localDir, fileName);
      fs.writeFileSync(localPath, req.file.buffer);

      return res.json({
        message: '文件上传成功(本地回退)',
        url: `/uploads/${isVideo ? 'videos' : 'images'}/${fileName}`,
        filename: fileName,
        size: req.file.size,
        provider: 'local',
      });
    }
  }
);

export default router;
