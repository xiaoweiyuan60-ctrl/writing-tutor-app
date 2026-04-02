import { Router } from 'express';
import {
  createRedeemCode,
  useRedeemCode,
  getAllRedeemCodes,
  deleteRedeemCode,
  updateRedeemCode,
} from '../controllers/redeemCodeController';
import { authenticate, requireAdmin } from '../middleware/auth';

const router = Router();

router.post('/', authenticate, requireAdmin, createRedeemCode);
router.post('/use', authenticate, useRedeemCode);
router.get('/', authenticate, requireAdmin, getAllRedeemCodes);
router.put('/:id', authenticate, requireAdmin, updateRedeemCode);
router.delete('/:id', authenticate, requireAdmin, deleteRedeemCode);

export default router;
