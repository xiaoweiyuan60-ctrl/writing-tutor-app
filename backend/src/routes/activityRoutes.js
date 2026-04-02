const express = require('express');
const router = express.Router();
const {
  startSession,
  endSession,
  recordContactTeacher,
  getUserLogs,
  getUserActivityDetail
} = require('../controllers/activityController');
const { protect, admin } = require('../middleware/auth');

router.post('/session/start', protect, startSession);
router.put('/session/:sessionId/end', protect, endSession);
router.post('/contact-teacher', protect, recordContactTeacher);

// 管理员路由
router.get('/logs', protect, admin, getUserLogs);
router.get('/logs/:userId', protect, admin, getUserActivityDetail);

module.exports = router;
