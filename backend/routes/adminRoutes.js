const express = require('express');
const router = express.Router();
const { getAllUsers, deactivateUser } = require('../controllers/adminController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');

router.get('/users', authMiddleware, adminMiddleware, getAllUsers);
router.patch('/users/:id/deactivate', authMiddleware, adminMiddleware, deactivateUser);

module.exports = router;
