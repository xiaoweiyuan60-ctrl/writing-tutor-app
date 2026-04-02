const express = require('express');
const router = express.Router();
const { chat, getFeedback, transcribe } = require('../controllers/aiController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.post('/chat', protect, chat);
router.post('/feedback', protect, getFeedback);
router.post('/transcribe', protect, upload.single('audio'), transcribe);

module.exports = router;
