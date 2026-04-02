import { Router } from 'express';
import {
  getAllChapters,
  getChapterById,
  createChapter,
  updateChapter,
  deleteChapter,
} from '../controllers/chapterController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.get('/', authenticate, getAllChapters);
router.get('/:id', authenticate, getChapterById);
router.post('/', authenticate, requireAdmin, createChapter);
router.put('/:id', authenticate, requireAdmin, updateChapter);
router.delete('/:id', authenticate, requireAdmin, deleteChapter);

export default router;
