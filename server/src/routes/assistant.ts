import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
  chatWithTeacher,
  recognizeSpeech,
  synthesizeSpeech,
} from '../controllers/assistantController';

const router = Router();

router.post('/chat', authenticate, chatWithTeacher);
router.post('/stt', authenticate, recognizeSpeech);
router.post('/tts', authenticate, synthesizeSpeech);

export default router;
