const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  registerFarmer,
  registerOfficer,
  login,
  getMe,
  updateProfile
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

// Farmer registration validations
const farmerRegisterValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').trim().notEmpty().withMessage('Contact phone number is required'),
  body('state').trim().notEmpty().withMessage('State is required'),
  body('district').trim().notEmpty().withMessage('District is required')
];

// Officer registration validations
const officerRegisterValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').trim().notEmpty().withMessage('Phone is required'),
  body('employeeId').trim().notEmpty().withMessage('Employee ID is required'),
  body('assignedDistrict').trim().notEmpty().withMessage('Assigned District is required'),
  body('qualification').trim().notEmpty().withMessage('Qualification is required')
];

// Login validations
const loginValidation = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required')
];

router.post('/register/farmer', validate(farmerRegisterValidation), registerFarmer);
router.post('/register/officer', validate(officerRegisterValidation), registerOfficer);
router.post('/login', validate(loginValidation), login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);

module.exports = router;
