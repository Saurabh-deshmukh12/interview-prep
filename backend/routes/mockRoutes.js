const express = require('express');
const router = express.Router();
const {
  startMockSession,
  submitMockSession,
  getUserSessions,
  getSessionDetails,
} = require('../controllers/mockController');
const authMiddleware = require('../middlewares/authMiddleware');

router.post('/start', authMiddleware, startMockSession);
router.post('/submit', authMiddleware, submitMockSession);
router.get('/sessions/:userId', authMiddleware, getUserSessions);
router.get('/session/:sessionId/details', authMiddleware, getSessionDetails);

module.exports = router;
