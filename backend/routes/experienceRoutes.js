const express = require('express');
const router = express.Router();
const {
  getExperiences,
  getExperiencesByCompany,
  getExperiencesByRole,
  getExperienceById,
  createExperience,
  updateExperience,
  deleteExperience,
} = require('../controllers/experienceController');
const authMiddleware = require('../middlewares/authMiddleware');

// Specific routes before parameterized ones
router.get('/', getExperiences);
router.get('/company/:company', getExperiencesByCompany);
router.get('/role/:role', getExperiencesByRole);
router.post('/', authMiddleware, createExperience);
router.get('/:id', getExperienceById);
router.put('/:id', authMiddleware, updateExperience);
router.delete('/:id', authMiddleware, deleteExperience);

module.exports = router;
