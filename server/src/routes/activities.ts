import { Router } from 'express';
import {
  startSession,
  endSession,
  recordInteraction,
  getUserLogs,
} from '../controllers/activityController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/session', authenticate, startSession);
router.put('/session/:id/end', authenticate, endSession);
router.post('/session/:sessionId/interaction', authenticate, recordInteraction);
router.get('/logs', authenticate, requireAdmin, getUserLogs);

export default router;
