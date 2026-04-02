const express = require('express');
const router = express.Router();
const {
  createRedeemCode,
  getRedeemCodes,
  updateRedeemCode,
  deleteRedeemCode,
  useRedeemCode,
  checkChapterAccess
} = require('../controllers/redeemCodeController');
const { protect, admin } = require('../middleware/auth');

// 管理员路由
router.post('/', protect, admin, createRedeemCode);
router.get('/', protect, admin, getRedeemCodes);
router.put('/:id', protect, admin, updateRedeemCode);
router.delete('/:id', protect, admin, deleteRedeemCode);

// 用户路由
router.post('/use', protect, useRedeemCode);
router.get('/check/:chapterId', protect, checkChapterAccess);

module.exports = router;
