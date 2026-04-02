const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { protect, admin } = require('../middleware/auth');

// 通用文件上传
router.post('/image', protect, admin, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: '请选择文件' });
  }
  res.json({
    url: `/uploads/images/${req.file.filename}`,
    filename: req.file.filename
  });
});

router.post('/video', protect, admin, upload.single('video'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: '请选择文件' });
  }
  res.json({
    url: `/uploads/videos/${req.file.filename}`,
    filename: req.file.filename
  });
});

router.post('/audio', protect, admin, upload.single('audio'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: '请选择文件' });
  }
  res.json({
    url: `/uploads/audios/${req.file.filename}`,
    filename: req.file.filename
  });
});

module.exports = router;
