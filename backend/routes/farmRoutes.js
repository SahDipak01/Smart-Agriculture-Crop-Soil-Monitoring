const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const {
  getFarms,
  getFarmById,
  createFarm,
  updateFarm,
  deleteFarm
} = require('../controllers/farmController');
const { protect } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const farmValidation = [
  body('name').trim().notEmpty().withMessage('Farm name is required'),
  body('totalArea').isFloat({ min: 0.01 }).withMessage('Total area must be greater than zero'),
  body('location.village').trim().notEmpty().withMessage('Village is required'),
  body('location.district').trim().notEmpty().withMessage('District is required'),
  body('location.state').trim().notEmpty().withMessage('State is required'),
  body('location.coordinates.lat').isFloat().withMessage('Latitude is required'),
  body('location.coordinates.lng').isFloat().withMessage('Longitude is required'),
  body('primarySoilType').notEmpty().withMessage('Primary soil type is required')
];

router.route('/')
  .get(protect, getFarms)
  .post(protect, validate(farmValidation), createFarm);

router.route('/:id')
  .get(protect, getFarmById)
  .put(protect, updateFarm)
  .delete(protect, deleteFarm);

module.exports = router;
