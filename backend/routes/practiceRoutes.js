const express = require('express');
const router = express.Router();
const {
  getQuestionsByTopic,
  saveProgress,
  getUserProgress,
} = require('../controllers/practiceController');
const authMiddleware = require('../middlewares/authMiddleware');

router.get('/progress/:userId', authMiddleware, getUserProgress);
router.get('/:topic', getQuestionsByTopic);
router.post('/progress', authMiddleware, saveProgress);

module.exports = router;
