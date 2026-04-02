const express = require('express');
const router = express.Router();
const {
  getChapters,
  getChapterById,
  createChapter,
  updateChapter,
  deleteChapter,
  uploadLearningVideo,
  addTimestampEvent,
  updateTimestampEvent,
  deleteTimestampEvent
} = require('../controllers/chapterController');
const { protect, admin } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', protect, getChapters);
router.get('/:id', protect, getChapterById);
router.post('/', protect, admin, createChapter);
router.put('/:id', protect, admin, updateChapter);
router.delete('/:id', protect, admin, deleteChapter);

// 视频上传
router.post('/:id/video', protect, admin, upload.single('video'), uploadLearningVideo);

// 时间戳事件管理
router.post('/:id/events', protect, admin, addTimestampEvent);
router.put('/:id/events/:eventId', protect, admin, updateTimestampEvent);
router.delete('/:id/events/:eventId', protect, admin, deleteTimestampEvent);

module.exports = router;
