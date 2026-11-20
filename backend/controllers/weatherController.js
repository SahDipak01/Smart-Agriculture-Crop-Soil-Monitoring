const weatherService = require('../services/weatherService');
const Farm = require('../models/Farm');
const { successResponse, errorResponse } = require('../utils/apiResponse');

/**
 * Get live weather & agricultural advisories
 * Accepts either lat & lng query parameters or farmId
 */
const getWeather = async (req, res, next) => {
  try {
    let { lat, lng, farmId } = req.query;

    if (farmId) {
      const farm = await Farm.findById(farmId);
      if (farm && farm.location?.coordinates) {
        lat = farm.location.coordinates.lat ?? farm.location.coordinates.latitude;
        lng = farm.location.coordinates.lng ?? farm.location.coordinates.longitude;
      }
    }

    if (!lat || !lng) {
      return errorResponse(res, 'Latitude and Longitude (or a valid farmId with coordinates) are required.', 400);
    }

    const weatherData = await weatherService.getAgriculturalWeather(Number(lat), Number(lng));
    return successResponse(res, weatherData, 'Weather and agrometeorological data retrieved successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getWeather
};
