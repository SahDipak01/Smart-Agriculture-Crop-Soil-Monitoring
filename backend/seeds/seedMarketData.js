/**
 * Seed APMC Mandi Prices and Initial Farm Expenses
 * Benchmark data compiled from Agmarknet (Directorate of Marketing & Inspection, MoA&FW)
 */

const MandiPrice = require('../models/MandiPrice');
const FarmExpense = require('../models/FarmExpense');
const HarvestBatch = require('../models/HarvestBatch');
const CommunityIncident = require('../models/CommunityIncident');
const Farm = require('../models/Farm');
const LandPlot = require('../models/LandPlot');
const User = require('../models/User');

const SEED_MANDI_PRICES = [
  // Wheat
  {
    commodity: 'Wheat',
    variety: 'Kalyan Sona / PBW-550',
    state: 'Punjab',
    district: 'Ludhiana',
    marketName: 'Khanna APMC Mandi',
    minPricePerQuintal: 2275,
    maxPricePerQuintal: 2480,
    modalPricePerQuintal: 2380,
    arrivalQuantityTonnes: 120,
    trend: 'RISING',
    priceChangePercent: 2.8,
    mspPricePerQuintal: 2275,
    dataSource: 'Agmarknet Punjab Mandi Board'
  },
  {
    commodity: 'Wheat',
    variety: 'Sharbati / Lokwan',
    state: 'Uttar Pradesh',
    district: 'Bareilly',
    marketName: 'Bareilly APMC Market',
    minPricePerQuintal: 2250,
    maxPricePerQuintal: 2360,
    modalPricePerQuintal: 2310,
    arrivalQuantityTonnes: 95,
    trend: 'STABLE',
    priceChangePercent: 0.5,
    mspPricePerQuintal: 2275,
    dataSource: 'Agmarknet UP Mandi Parishad'
  },
  {
    commodity: 'Wheat',
    variety: 'Desi Red',
    state: 'Karnataka',
    district: 'Dharwad',
    marketName: 'Dharwad APMC Yard',
    minPricePerQuintal: 2350,
    maxPricePerQuintal: 2560,
    modalPricePerQuintal: 2470,
    arrivalQuantityTonnes: 45,
    trend: 'RISING',
    priceChangePercent: 3.1,
    mspPricePerQuintal: 2275,
    dataSource: 'Karnataka State Agmarknet'
  },

  // Mustard
  {
    commodity: 'Mustard',
    variety: 'Pusa Bold / Yellow Sarson',
    state: 'Uttar Pradesh',
    district: 'Aligarh',
    marketName: 'Aligarh Mandi',
    minPricePerQuintal: 5400,
    maxPricePerQuintal: 5900,
    modalPricePerQuintal: 5720,
    arrivalQuantityTonnes: 60,
    trend: 'RISING',
    priceChangePercent: 4.2,
    mspPricePerQuintal: 5650,
    dataSource: 'Agmarknet UP Mandi Parishad'
  },
  {
    commodity: 'Mustard',
    variety: 'Black Mustard',
    state: 'Punjab',
    district: 'Bathinda',
    marketName: 'Bathinda APMC',
    minPricePerQuintal: 5350,
    maxPricePerQuintal: 5850,
    modalPricePerQuintal: 5680,
    arrivalQuantityTonnes: 35,
    trend: 'STABLE',
    priceChangePercent: 0.8,
    mspPricePerQuintal: 5650,
    dataSource: 'Punjab Mandi Board'
  },

  // Rice / Paddy
  {
    commodity: 'Rice (Paddy)',
    variety: 'PR-126 / Basmati Common',
    state: 'Punjab',
    district: 'Ludhiana',
    marketName: 'Ludhiana Grain Market',
    minPricePerQuintal: 2280,
    maxPricePerQuintal: 2550,
    modalPricePerQuintal: 2420,
    arrivalQuantityTonnes: 210,
    trend: 'STABLE',
    priceChangePercent: 0.2,
    mspPricePerQuintal: 2300,
    dataSource: 'Agmarknet Punjab Mandi Board'
  },
  {
    commodity: 'Rice (Paddy)',
    variety: 'Sona Masoori',
    state: 'Karnataka',
    district: 'Shivamogga',
    marketName: 'Shivamogga APMC',
    minPricePerQuintal: 2350,
    maxPricePerQuintal: 2680,
    modalPricePerQuintal: 2540,
    arrivalQuantityTonnes: 85,
    trend: 'RISING',
    priceChangePercent: 3.5,
    mspPricePerQuintal: 2300,
    dataSource: 'Karnataka APMC'
  },

  // Cotton
  {
    commodity: 'Cotton',
    variety: 'Medium Staple Bt Cotton',
    state: 'Maharashtra',
    district: 'Nagpur',
    marketName: 'Nagpur APMC Cotton Yard',
    minPricePerQuintal: 6900,
    maxPricePerQuintal: 7500,
    modalPricePerQuintal: 7280,
    arrivalQuantityTonnes: 140,
    trend: 'RISING',
    priceChangePercent: 2.1,
    mspPricePerQuintal: 7121,
    dataSource: 'Maharashtra Cotton Marketing Fed'
  },

  // Chickpea (Gram)
  {
    commodity: 'Chickpea (Gram)',
    variety: 'Desi Chana (Annigeri-1)',
    state: 'Karnataka',
    district: 'Dharwad',
    marketName: 'Dharwad APMC Yard',
    minPricePerQuintal: 5450,
    maxPricePerQuintal: 5950,
    modalPricePerQuintal: 5740,
    arrivalQuantityTonnes: 50,
    trend: 'RISING',
    priceChangePercent: 1.9,
    mspPricePerQuintal: 5440,
    dataSource: 'Karnataka State Agmarknet'
  },

  // Potato
  {
    commodity: 'Potato',
    variety: 'Kufri Jyoti',
    state: 'Punjab',
    district: 'Jalandhar',
    marketName: 'Jalandhar Sabzi Mandi',
    minPricePerQuintal: 1180,
    maxPricePerQuintal: 1450,
    modalPricePerQuintal: 1320,
    arrivalQuantityTonnes: 180,
    trend: 'FALLING',
    priceChangePercent: -4.5,
    mspPricePerQuintal: null,
    dataSource: 'Agmarknet Horticulture'
  },

  // Onion
  {
    commodity: 'Onion',
    variety: 'Nasik Red',
    state: 'Maharashtra',
    district: 'Nashik',
    marketName: 'Lasalgaon APMC',
    minPricePerQuintal: 1900,
    maxPricePerQuintal: 2650,
    modalPricePerQuintal: 2340,
    arrivalQuantityTonnes: 320,
    trend: 'RISING',
    priceChangePercent: 6.2,
    mspPricePerQuintal: null,
    dataSource: 'Lasalgaon Market Committee'
  },

  // Tomato
  {
    commodity: 'Tomato',
    variety: 'Hybrid Round',
    state: 'Karnataka',
    district: 'Kolar',
    marketName: 'Kolar Tomato Market',
    minPricePerQuintal: 1450,
    maxPricePerQuintal: 2100,
    modalPricePerQuintal: 1780,
    arrivalQuantityTonnes: 260,
    trend: 'STABLE',
    priceChangePercent: 1.1,
    mspPricePerQuintal: null,
    dataSource: 'Kolar APMC'
  }
];

async function seedMarketData() {
  try {
    const count = await MandiPrice.countDocuments();
    if (count === 0) {
      await MandiPrice.insertMany(SEED_MANDI_PRICES);
      console.log(`[SEED] Inserted ${SEED_MANDI_PRICES.length} Agmarknet benchmark APMC mandi prices.`);
    }

    // Seed realistic sample expenses for demo farmer Ramesh if empty
    const expenseCount = await FarmExpense.countDocuments();
    if (expenseCount === 0) {
      const ramesh = await User.findOne({ email: 'farmer.ramesh@smartagri.com' });
      if (ramesh) {
        const farm = await Farm.findOne({ farmer: ramesh._id });
        if (farm) {
          const sampleExpenses = [
            {
              farm: farm._id,
              farmer: ramesh._id,
              expenseCategory: 'SEEDS',
              amountInr: 4500,
              expenseDate: new Date(Date.now() - 35 * 24 * 60 * 60 * 1000),
              paymentMode: 'UPI',
              description: 'Certified PBW-550 Wheat Seeds (40 kg x 2 bags)',
              quantity: 80,
              quantityUnit: 'kg',
              vendorOrLaborName: 'Punjab Agro Seed Agency'
            },
            {
              farm: farm._id,
              farmer: ramesh._id,
              expenseCategory: 'FERTILIZER',
              amountInr: 3200,
              expenseDate: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
              paymentMode: 'CASH',
              description: 'DAP 50kg bag (2 bags) + Urea top dressing',
              quantity: 2,
              quantityUnit: 'bags',
              vendorOrLaborName: 'IFFCO Farmers Service Center'
            },
            {
              farm: farm._id,
              farmer: ramesh._id,
              expenseCategory: 'TRACTOR_MACHINERY',
              amountInr: 5000,
              expenseDate: new Date(Date.now() - 38 * 24 * 60 * 60 * 1000),
              paymentMode: 'CASH',
              description: 'Deep rotavator tillage & bed preparation',
              quantity: 4,
              quantityUnit: 'hours',
              vendorOrLaborName: 'Gurpreet Singh Tractor Hire'
            },
            {
              farm: farm._id,
              farmer: ramesh._id,
              expenseCategory: 'IRRIGATION_ELECTRICITY',
              amountInr: 2800,
              expenseDate: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000),
              paymentMode: 'UPI',
              description: 'Submersible tubewell electricity bill + diesel pump run',
              quantity: 1,
              quantityUnit: 'month',
              vendorOrLaborName: 'PSPCL Electricity Bill'
            },
            {
              farm: farm._id,
              farmer: ramesh._id,
              expenseCategory: 'LABOR',
              amountInr: 3600,
              expenseDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
              paymentMode: 'CASH',
              description: 'Manual weeding and field bund maintenance',
              quantity: 6,
              quantityUnit: 'man-days',
              vendorOrLaborName: 'Local Agricultural Labor'
            }
          ];

          await FarmExpense.insertMany(sampleExpenses);
          console.log(`[SEED] Inserted ${sampleExpenses.length} initial farm expenses for Ramesh.`);

          // Seed Sample Harvest Batch & QR Passport
          const batchCount = await HarvestBatch.countDocuments();
          if (batchCount === 0) {
            const plot = await LandPlot.findOne({ farm: farm._id });
            if (plot) {
              await HarvestBatch.create({
                batchIdentifier: 'BATCH-2026-WHT-042',
                farm: farm._id,
                plot: plot._id,
                farmer: ramesh._id,
                commodity: 'Wheat',
                variety: 'Certified PBW-550',
                harvestDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                totalQuantityQuintals: 48.5,
                produceGrade: 'GRADE_A_PREMIUM',
                moisturePercentage: 11.8,
                storageType: 'FARM_GODOWN',
                qrCodeSlug: 'passport-punjab-wheat-2026',
                soilHealthScoreAtHarvest: 88,
                fertilizerComplianceStatus: 'ICAR_STCR_COMPLIANT',
                chemicalResidueStatus: 'WITHIN_FSSAI_MRL_LIMITS'
              });
              console.log('[SEED] Inserted verifiable Harvest Batch & Produce Passport for Ramesh.');
            }
          }
        }
      }
    }

    // Seed Regional Community Incidents for Geospatial Heatmap
    const incidentCount = await CommunityIncident.countDocuments();
    if (incidentCount === 0) {
      const sampleIncidents = [
        {
          incidentType: 'PEST_OUTBREAK',
          title: 'Yellow Rust Early Warning on Wheat Foliage',
          affectedCrop: 'Wheat',
          district: 'Ludhiana',
          state: 'Punjab',
          approximateCoordinates: { lat: 30.90, lng: 75.85 },
          severity: 'MODERATE',
          verifiedByOfficer: true,
          officerAdvisory: 'Spray Propiconazole 25 EC @ 0.1% on foliage if yellow stripes appear on leaf blades.',
          affectedAreaHectares: 120,
          reportedCount: 4
        },
        {
          incidentType: 'DROUGHT_WATER_STRESS',
          title: 'Deep Groundwater Depletion & Water Stress Advisory',
          affectedCrop: 'Rice / Wheat',
          district: 'Bathinda',
          state: 'Punjab',
          approximateCoordinates: { lat: 30.21, lng: 74.95 },
          severity: 'SEVERE',
          verifiedByOfficer: true,
          officerAdvisory: 'Transition to Drip or Furrow micro-irrigation; avoid continuous surface flooding.',
          affectedAreaHectares: 350,
          reportedCount: 12
        },
        {
          incidentType: 'PEST_OUTBREAK',
          title: 'Fall Armyworm (Spodoptera frugiperda) on Maize Canopy',
          affectedCrop: 'Maize',
          district: 'Dharwad',
          state: 'Karnataka',
          approximateCoordinates: { lat: 15.45, lng: 75.01 },
          severity: 'SEVERE',
          verifiedByOfficer: true,
          officerAdvisory: 'Apply whorl application of Emamectin benzoate 5 SG @ 0.4 g/L during early vegetative stage.',
          affectedAreaHectares: 85,
          reportedCount: 7
        },
        {
          incidentType: 'SOIL_DEGRADATION',
          title: 'Subsoil Acidity & Boron Micronutrient Deficiency',
          affectedCrop: 'Groundnut / Pulses',
          district: 'Shivamogga',
          state: 'Karnataka',
          approximateCoordinates: { lat: 13.92, lng: 75.56 },
          severity: 'MODERATE',
          verifiedByOfficer: true,
          officerAdvisory: 'Apply Agricultural Lime @ 250 kg/acre + Borax @ 4 kg/acre during land preparation.',
          affectedAreaHectares: 210,
          reportedCount: 5
        },
        {
          incidentType: 'FUNGAL_BLIGHT',
          title: 'White Rust and Downy Mildew Alert on Mustard',
          affectedCrop: 'Mustard',
          district: 'Aligarh',
          state: 'Uttar Pradesh',
          approximateCoordinates: { lat: 27.89, lng: 78.08 },
          severity: 'MODERATE',
          verifiedByOfficer: true,
          officerAdvisory: 'Spray Metalaxyl 8% + Mancozeb 64% WP @ 2 g/L upon observing white pustules on leaf undersides.',
          affectedAreaHectares: 95,
          reportedCount: 3
        },
        {
          incidentType: 'SOIL_DEGRADATION',
          title: 'Sodic Soil Salinity Pocket (pH > 8.6)',
          affectedCrop: 'General',
          district: 'Bareilly',
          state: 'Uttar Pradesh',
          approximateCoordinates: { lat: 28.36, lng: 79.41 },
          severity: 'SEVERE',
          verifiedByOfficer: true,
          officerAdvisory: 'Broadcast Agricultural Mineral Gypsum @ 500 kg/acre followed by surface leaching.',
          affectedAreaHectares: 180,
          reportedCount: 6
        },
        {
          incidentType: 'PEST_OUTBREAK',
          title: 'Pink Bollworm (Pectinophora gossypiella) Attack on Bolls',
          affectedCrop: 'Cotton',
          district: 'Nagpur',
          state: 'Maharashtra',
          approximateCoordinates: { lat: 21.14, lng: 79.08 },
          severity: 'CRITICAL',
          verifiedByOfficer: true,
          officerAdvisory: 'Install Pheromone traps @ 5/acre and apply Chlorpyrifos 20 EC @ 2 mL/L.',
          affectedAreaHectares: 400,
          reportedCount: 15
        },
        {
          incidentType: 'FUNGAL_BLIGHT',
          title: 'Purple Blotch (Alternaria porri) Alert on Onion Bulbs',
          affectedCrop: 'Onion',
          district: 'Nashik',
          state: 'Maharashtra',
          approximateCoordinates: { lat: 20.01, lng: 73.79 },
          severity: 'MODERATE',
          verifiedByOfficer: true,
          officerAdvisory: 'Spray Mancozeb 75 WP @ 2.5 g/L with sticker during foggy or humid morning hours.',
          affectedAreaHectares: 150,
          reportedCount: 8
        }
      ];

      await CommunityIncident.insertMany(sampleIncidents);
      console.log(`[SEED] Inserted ${sampleIncidents.length} regional community incidents for geospatial heatmap.`);
    }
  } catch (err) {
    console.error('[SEED] Error seeding market data:', err.message);
  }
}

module.exports = { seedMarketData, SEED_MANDI_PRICES };
