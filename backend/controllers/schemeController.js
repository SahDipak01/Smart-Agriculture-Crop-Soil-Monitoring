const Farm = require('../models/Farm');
const { successResponse, errorResponse } = require('../utils/apiResponse');

// Verified Central and State Government Agricultural Schemes Data (ICAR / MoA&FW cited)
const GOVT_SCHEMES = [
  {
    id: 'pmksy-pdmc',
    name: 'Pradhan Mantri Krishi Sinchayee Yojana (PMKSY) — Per Drop More Crop',
    hindiName: 'प्रधानमंत्री कृषि सिंचाई योजना (प्रति बूंद अधिक फसल)',
    category: 'IRRIGATION_SUBSIDY',
    sponsoringBody: 'Department of Agriculture & Farmers Welfare, Govt. of India',
    benefitSummary: '55% subsidy on Drip and Sprinkler irrigation systems for small/marginal farmers (45% for other farmers).',
    maxBenefitAmountInr: 55000,
    subsidyPercentageSmallMarginal: 55,
    subsidyPercentageOthers: 45,
    eligibilityCriteria: [
      'Farmer must own cultivable agricultural land with clear land title.',
      'Must possess an operational water source (tubewell, farm pond, or canal connection).',
      'Small and marginal farmers holding <= 2 hectares (5.0 acres) receive prioritized 55% subsidy.',
      'Directly compatible with AgriSmart Farm Digital Twin water-saving simulation.'
    ],
    requiredDocuments: [
      'Aadhaar Card (UIDAI)',
      'Land Ownership Record (7/12, Khasra, or Jamabandi)',
      'Bank Account Passbook (DBT enabled)',
      'Passport size photograph',
      'Water source proof or electricity bill (if tubewell)'
    ],
    officialPortalUrl: 'https://pmksy.gov.in',
    extensionServiceCode: 'GOVT_SCHEME_ASSISTANCE',
    badge: 'Popular',
    icon: 'Droplets'
  },
  {
    id: 'pm-kisan',
    name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    hindiName: 'प्रधानमंत्री किसान सम्मान निधि',
    category: 'DIRECT_INCOME',
    sponsoringBody: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    benefitSummary: 'Direct cash transfer of ₹6,000 per year delivered in 3 four-monthly installments of ₹2,000 each.',
    maxBenefitAmountInr: 6000,
    subsidyPercentageSmallMarginal: 100,
    subsidyPercentageOthers: 100,
    eligibilityCriteria: [
      'All landholding farmer families having cultivable landholding in their names.',
      'Aadhaar-seeded bank account with e-KYC completed.',
      'Institutional landholders and serving government officials are excluded.'
    ],
    requiredDocuments: [
      'Aadhaar Card linked to registered mobile number',
      'Land Registration Certificate / RoR Document',
      'Aadhaar-seeded Bank Account details (IFSC code)'
    ],
    officialPortalUrl: 'https://pmkisan.gov.in',
    extensionServiceCode: 'GOVT_SCHEME_ASSISTANCE',
    badge: 'Direct Cash Transfer',
    icon: 'IndianRupee'
  },
  {
    id: 'soil-health-card',
    name: 'National Soil Health Card Scheme (SHC)',
    hindiName: 'राष्ट्रीय मृदा स्वास्थ्य कार्ड योजना',
    category: 'SOIL_HEALTH',
    sponsoringBody: 'Indian Council of Agricultural Research (ICAR) & Ministry of Agriculture',
    benefitSummary: 'Free 12-parameter laboratory soil test, micronutrient profiling, and dosage prescription.',
    maxBenefitAmountInr: 2500,
    subsidyPercentageSmallMarginal: 100,
    subsidyPercentageOthers: 100,
    eligibilityCriteria: [
      'All farmers cultivating agricultural land in India.',
      'Soil samples collected by district extension officers or KVK laboratories every 2 years.',
      'Full integration with AgriSmart STCR fertilizer optimization engine.'
    ],
    requiredDocuments: [
      'Land Survey Number / Khasra details',
      'Farmer contact number and Aadhaar',
      'Previous crop cycle history'
    ],
    officialPortalUrl: 'https://soilhealth.dac.gov.in',
    extensionServiceCode: 'SOIL_COLLECTION',
    badge: 'Free Soil Lab Testing',
    icon: 'FlaskConical'
  },
  {
    id: 'pmfby',
    name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    hindiName: 'प्रधानमंत्री फसल बीमा योजना',
    category: 'CROP_INSURANCE',
    sponsoringBody: 'Ministry of Agriculture & Farmers Welfare, Govt. of India',
    benefitSummary: 'Comprehensive crop insurance against drought, unseasonal rainfall, and pest infestation with only 1.5% to 2% farmer premium.',
    maxBenefitAmountInr: 150000,
    subsidyPercentageSmallMarginal: 90,
    subsidyPercentageOthers: 85,
    eligibilityCriteria: [
      'All farmers including sharecroppers and tenant farmers growing notified crops in notified areas.',
      'Premium rate: 2% for Kharif crops, 1.5% for Rabi crops, and 5% for Annual Commercial & Horticultural crops.',
      'Loss assessment enabled via digital survey tickets.'
    ],
    requiredDocuments: [
      'Land Revenue Record / Tenancy Agreement',
      'Sowing Certificate / Crop Girdawari issued by Patwari / Extension Officer',
      'Bank Account Passbook / Kisan Credit Card'
    ],
    officialPortalUrl: 'https://pmfby.gov.in',
    extensionServiceCode: 'DISASTER_ASSESSMENT',
    badge: 'Risk Protection',
    icon: 'ShieldCheck'
  },
  {
    id: 'smam-mechanization',
    name: 'Sub-Mission on Agricultural Mechanization (SMAM)',
    hindiName: 'कृषि यंत्रीकरण पर उप-मिशन (SMAM)',
    category: 'MECHANIZATION',
    sponsoringBody: 'Department of Agriculture & Farmers Welfare',
    benefitSummary: '40% to 50% capital subsidy on purchasing modern farm equipment, laser land levelers, rotavators, and seed drills.',
    maxBenefitAmountInr: 125000,
    subsidyPercentageSmallMarginal: 50,
    subsidyPercentageOthers: 40,
    eligibilityCriteria: [
      'Open to all Indian farmers. Priority subsidy of 50% for SC, ST, Small/Marginal, and Women farmers.',
      'Beneficiary must not have received subsidy for the same equipment category in the previous 5 years.'
    ],
    requiredDocuments: [
      'Aadhaar Card',
      'Land Registry Document',
      'Bank Account details',
      'Quotation / Proforma Invoice from authorized farm machinery dealer'
    ],
    officialPortalUrl: 'https://agrimachinery.nic.in',
    extensionServiceCode: 'GOVT_SCHEME_ASSISTANCE',
    badge: 'Equipment Subsidy',
    icon: 'Tractor'
  },
  {
    id: 'kcc-credit',
    name: 'Kisan Credit Card (KCC) Concessional Loan Scheme',
    hindiName: 'किसान क्रेडिट कार्ड योजना (रियायती ब्याज ऋण)',
    category: 'CREDIT_FINANCE',
    sponsoringBody: 'Reserve Bank of India (RBI) & NABARD',
    benefitSummary: 'Subsidized institutional short-term crop loans up to ₹3,00,000 at 4% effective annual interest rate (with prompt repayment incentive).',
    maxBenefitAmountInr: 300000,
    subsidyPercentageSmallMarginal: 100,
    subsidyPercentageOthers: 100,
    eligibilityCriteria: [
      'All farmers, individual/joint cultivators, tenant farmers, and Self Help Groups (SHGs).',
      'Credit limit determined by cultivated crop type, cropping scale, and district scale of finance.'
    ],
    requiredDocuments: [
      'Duly filled KCC application form',
      'Identity & Address Proof (Aadhaar / Voter ID)',
      'Land Record certified by Revenue Department',
      'No-dues certificate from nearby financial branches'
    ],
    officialPortalUrl: 'https://www.nabard.org',
    extensionServiceCode: 'GOVT_SCHEME_ASSISTANCE',
    badge: '4% Interest Credit',
    icon: 'CreditCard'
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM (Component B: Standalone Solar Agricultural Pumps)',
    hindiName: 'पीएम-कुसुम (सौर ऊर्जा कृषि पंप योजना)',
    category: 'SOLAR_ENERGY',
    sponsoringBody: 'Ministry of New and Renewable Energy (MNRE), Govt. of India',
    benefitSummary: 'Up to 60% financial subsidy (30% Central + 30% State Govt) for installing off-grid solar water pumps up to 7.5 HP.',
    maxBenefitAmountInr: 180000,
    subsidyPercentageSmallMarginal: 60,
    subsidyPercentageOthers: 60,
    eligibilityCriteria: [
      'Individual farmers, Water User Associations, and Farmer Producer Organizations (FPOs).',
      'Existing diesel pump owners in non-electrified or grid-stressed agricultural areas.'
    ],
    requiredDocuments: [
      'Land revenue document',
      'Aadhaar Card & Bank Details',
      'Micro-irrigation installation certificate (preferred in water-stressed blocks)'
    ],
    officialPortalUrl: 'https://pmkusum.mnre.gov.in',
    extensionServiceCode: 'GOVT_SCHEME_ASSISTANCE',
    badge: 'Clean Energy',
    icon: 'Sun'
  },
  {
    id: 'pkvy-organic',
    name: 'Paramparagat Krishi Vikas Yojana (PKVY Organic Clusters)',
    hindiName: 'परम्परागत कृषि विकास योजना (जैविक खेती)',
    category: 'ORGANIC_FARMING',
    sponsoringBody: 'Ministry of Agriculture & Farmers Welfare',
    benefitSummary: '₹50,000 per hectare financial support for 3 years, including ₹31,000/ha for organic inputs, seeds, and bio-fertilizers.',
    maxBenefitAmountInr: 50000,
    subsidyPercentageSmallMarginal: 100,
    subsidyPercentageOthers: 100,
    eligibilityCriteria: [
      'Farmers willing to adopt organic farming in clusters of 20 or more farmers holding >= 20 hectares total.',
      'Compliant with PGS-India Organic Certification protocol.'
    ],
    requiredDocuments: [
      'Cluster formation agreement',
      'Aadhaar Card',
      'Land Record (Khatauni / Khasra)'
    ],
    officialPortalUrl: 'https://pgsindia-ncof.gov.in',
    extensionServiceCode: 'GOVT_SCHEME_ASSISTANCE',
    badge: 'Bio-Fertilizer Subsidy',
    icon: 'Sprout'
  }
];

/**
 * @desc    Get all Government Schemes with search & category filter
 * @route   GET /api/v1/schemes
 * @access  Public / Authenticated
 */
exports.getSchemes = async (req, res, next) => {
  try {
    const { category, search } = req.query;
    let list = [...GOVT_SCHEMES];

    if (category && category !== 'ALL') {
      list = list.filter(s => s.category === category);
    }

    if (search) {
      const q = search.toLowerCase();
      list = list.filter(s => 
        s.name.toLowerCase().includes(q) ||
        s.hindiName.includes(q) ||
        s.sponsoringBody.toLowerCase().includes(q) ||
        s.benefitSummary.toLowerCase().includes(q)
      );
    }

    return successResponse(res, list, 'Government agricultural schemes retrieved successfully');
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Calculate Farmer's Subsidy & Eligibility based on farm land
 * @route   POST /api/v1/schemes/calculate-subsidy
 * @access  Private (Farmer / Officer)
 */
exports.calculateSubsidy = async (req, res, next) => {
  try {
    const { farmId, schemeId, totalAcres } = req.body;
    let acres = Number(totalAcres);

    if (farmId) {
      const farm = await Farm.findById(farmId);
      if (farm) {
        acres = farm.totalArea || acres;
      }
    }

    if (!acres || acres <= 0) {
      acres = 2.5;
    }

    // Convert acres to hectares (1 hectare = 2.47105 acres)
    const hectares = acres / 2.47105;
    const isSmallOrMarginal = hectares <= 2.0; // Standard Government of India benchmark: <= 2 ha is Small/Marginal

    // Estimate micro-irrigation cost (~₹65,000 per acre for quality drip setup)
    const estimatedDripCost = Math.round(acres * 65000);
    const dripSubsidyRate = isSmallOrMarginal ? 0.55 : 0.45;
    const estimatedDripSubsidySavings = Math.round(estimatedDripCost * dripSubsidyRate);

    return successResponse(res, {
      totalAcres: parseFloat(acres.toFixed(1)),
      totalHectares: parseFloat(hectares.toFixed(2)),
      farmerCategory: isSmallOrMarginal ? 'SMALL_AND_MARGINAL_FARMER' : 'OTHER_FARMER',
      categoryDescription: isSmallOrMarginal 
        ? 'Small & Marginal Farmer (<= 2.0 Hectares / 5.0 Acres) — Eligible for maximum 55% Government Subsidy'
        : 'Medium / Large Farmer (> 2.0 Hectares) — Eligible for standard 45% Government Subsidy',
      eligibleSchemesCount: GOVT_SCHEMES.length,
      dripIrrigationProjection: {
        estimatedGrossCostInr: estimatedDripCost,
        subsidyPercentage: dripSubsidyRate * 100,
        estimatedGovtSubsidyInr: estimatedDripSubsidySavings,
        farmerNetContributionInr: estimatedDripCost - estimatedDripSubsidySavings
      },
      directCashTransferYearlyInr: 6000, // PM-KISAN
      soilHealthTestingCost: 0 // Free under SHC
    }, 'Subsidy calculation computed successfully');
  } catch (err) {
    next(err);
  }
};
