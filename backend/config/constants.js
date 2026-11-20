/**
 * Smart Agriculture Crop & Soil Monitoring System
 * Standard Agricultural Scientific Constants and Thresholds
 * Reference: ICAR (Indian Council of Agricultural Research), Soil Health Card Scheme, FAO Guidelines
 */

const ROLES = {
  FARMER: 'FARMER',
  AGRICULTURAL_OFFICER: 'AGRICULTURAL_OFFICER',
  ADMIN: 'ADMIN'
};

const USER_STATUS = {
  ACTIVE: 'ACTIVE',
  PENDING_APPROVAL: 'PENDING_APPROVAL',
  SUSPENDED: 'SUSPENDED',
  DEACTIVATED: 'DEACTIVATED'
};

const AREA_UNITS = {
  ACRES: 'ACRES',
  HECTARES: 'HECTARES',
  GUNTHA: 'GUNTHA',
  BIGHA: 'BIGHA'
};

// Standard conversion factors to Hectares (the global scientific baseline)
const AREA_TO_HECTARES = {
  ACRES: 0.404686,
  HECTARES: 1.0,
  GUNTHA: 0.010117,
  BIGHA: 0.252929
};

const AREA_TO_ACRES = {
  ACRES: 1.0,
  HECTARES: 2.47105,
  GUNTHA: 0.025,
  BIGHA: 0.625
};

const SOIL_TYPES = [
  'ALLUVIAL',
  'BLACK',
  'RED',
  'LATERITE',
  'SANDY_LOAM',
  'CLAY_LOAM',
  'SILT_LOAM',
  'SALINE'
];

const IRRIGATION_METHODS = [
  'DRIP',
  'SPRINKLER',
  'FLOOD',
  'FURROW',
  'BASIN'
];

const WATER_SOURCES = [
  'BOREWELL',
  'CANAL',
  'OPEN_WELL',
  'RIVER',
  'FARM_POND',
  'RAIN_FED'
];

const CROP_CATEGORIES = [
  'CEREAL',
  'PULSE',
  'OILSEED',
  'CASH_CROP',
  'VEGETABLE',
  'HORTICULTURE'
];

const SEASONS = ['KHARIF', 'RABI', 'ZAID'];

const GROWTH_STAGES = [
  'LAND_PREP',
  'SOWING',
  'GERMINATION',
  'VEGETATIVE',
  'FLOWERING',
  'FRUIT_GRAIN_FORMATION',
  'MATURITY',
  'HARVESTED'
];

// ICAR Soil Parameter Scientific Rating Classifications
const SOIL_THRESHOLDS = {
  PH: {
    VERY_ACIDIC: { min: 0, max: 5.5, label: 'Very Acidic', rating: 'POOR' },
    ACIDIC: { min: 5.51, max: 6.49, label: 'Acidic', rating: 'MODERATE' },
    OPTIMAL: { min: 6.5, max: 7.5, label: 'Neutral / Optimal', rating: 'OPTIMAL' },
    ALKALINE: { min: 7.51, max: 8.4, label: 'Moderately Alkaline', rating: 'MODERATE' },
    HIGHLY_ALKALINE: { min: 8.41, max: 14.0, label: 'Strongly Alkaline / Sodic', rating: 'POOR' }
  },
  ELECTRICAL_CONDUCTIVITY: { // unit: dS/m
    NORMAL: { min: 0, max: 1.0, label: 'Normal (Non-saline)', rating: 'OPTIMAL' },
    CRITICAL_SEEDLING: { min: 1.01, max: 2.0, label: 'Slightly Saline', rating: 'MODERATE' },
    MODERATE_SALINE: { min: 2.01, max: 3.0, label: 'Moderately Saline', rating: 'POOR' },
    HIGHLY_SALINE: { min: 3.01, max: 20.0, label: 'Highly Saline / Toxic', rating: 'CRITICAL' }
  },
  ORGANIC_CARBON: { // unit: %
    LOW: { min: 0, max: 0.50, label: 'Low (< 0.50%)', rating: 'DEFICIENT' },
    MEDIUM: { min: 0.51, max: 0.75, label: 'Medium (0.50 - 0.75%)', rating: 'SUFFICIENT' },
    HIGH: { min: 0.76, max: 10.0, label: 'High (> 0.75%)', rating: 'OPTIMAL' }
  },
  AVAILABLE_NITROGEN: { // unit: kg/ha
    LOW: { min: 0, max: 280, label: 'Low (< 280 kg/ha)', rating: 'DEFICIENT' },
    MEDIUM: { min: 281, max: 560, label: 'Medium (280 - 560 kg/ha)', rating: 'SUFFICIENT' },
    HIGH: { min: 561, max: 2000, label: 'High (> 560 kg/ha)', rating: 'OPTIMAL' }
  },
  AVAILABLE_PHOSPHORUS: { // unit: kg/ha (P2O5 / Olsen P converted)
    LOW: { min: 0, max: 10.0, label: 'Low (< 10 kg/ha)', rating: 'DEFICIENT' },
    MEDIUM: { min: 10.01, max: 25.0, label: 'Medium (10 - 25 kg/ha)', rating: 'SUFFICIENT' },
    HIGH: { min: 25.01, max: 200.0, label: 'High (> 25 kg/ha)', rating: 'OPTIMAL' }
  },
  AVAILABLE_POTASSIUM: { // unit: kg/ha (K2O)
    LOW: { min: 0, max: 108.0, label: 'Low (< 108 kg/ha)', rating: 'DEFICIENT' },
    MEDIUM: { min: 108.01, max: 280.0, label: 'Medium (108 - 280 kg/ha)', rating: 'SUFFICIENT' },
    HIGH: { min: 280.01, max: 1000.0, label: 'High (> 280 kg/ha)', rating: 'OPTIMAL' }
  },
  MICRONUTRIENTS_CRITICAL_PPM: {
    ZINC: 0.6,
    IRON: 4.5,
    COPPER: 0.2,
    MANGANESE: 2.0,
    BORON: 0.5,
    SULFUR: 10.0
  }
};

// Standard Fertilizer Composition Reference (% by weight)
const FERTILIZER_DATABASE = {
  UREA: { name: 'Urea', n: 46.0, p: 0.0, k: 0.0, type: 'NITROGENOUS' },
  DAP: { name: 'DAP (Diammonium Phosphate)', n: 18.0, p: 46.0, k: 0.0, type: 'COMPLEX' },
  MOP: { name: 'MOP (Muriate of Potash / KCl)', n: 0.0, p: 0.0, k: 60.0, type: 'POTASSIC' },
  SSP: { name: 'SSP (Single Superphosphate)', n: 0.0, p: 16.0, k: 0.0, sulfur: 11.0, type: 'PHOSPHATIC' },
  NPK_19_19_19: { name: 'NPK 19-19-19 (Water Soluble)', n: 19.0, p: 19.0, k: 19.0, type: 'COMPLEX_WSF' },
  NPK_12_32_16: { name: 'NPK 12-32-16', n: 12.0, p: 32.0, k: 16.0, type: 'COMPLEX' },
  ZINC_SULPHATE: { name: 'Zinc Sulphate Heptahydrate (Zn 21%)', zn: 21.0, sulfur: 10.0, type: 'MICRONUTRIENT' },
  VERMICOMPOST: { name: 'Enriched Vermicompost', n: 1.6, p: 0.7, k: 1.2, type: 'ORGANIC' },
  FYM: { name: 'Farm Yard Manure (Well Decomposed)', n: 0.5, p: 0.25, k: 0.5, type: 'ORGANIC' }
};

module.exports = {
  ROLES,
  USER_STATUS,
  AREA_UNITS,
  AREA_TO_HECTARES,
  AREA_TO_ACRES,
  SOIL_TYPES,
  IRRIGATION_METHODS,
  WATER_SOURCES,
  CROP_CATEGORIES,
  SEASONS,
  GROWTH_STAGES,
  SOIL_THRESHOLDS,
  FERTILIZER_DATABASE
};
