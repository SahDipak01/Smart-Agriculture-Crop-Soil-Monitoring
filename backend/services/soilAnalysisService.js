const {
  classifyPh,
  classifyEc,
  classifyOrganicCarbon,
  classifyNitrogen,
  classifyPhosphorus,
  classifyPotassium,
  calculateSoilHealthScore
} = require('../utils/scientificCalculations');

class SoilAnalysisService {
  /**
   * Evaluates all parameters of a soil test, sets status tags, calculates health score,
   * and identifies any missing test parameters.
   */
  processSoilTest(soilData) {
    const ph = soilData.ph?.value != null ? soilData.ph.value : soilData.ph;
    const ec = soilData.electricalConductivity?.value != null ? soilData.electricalConductivity.value : soilData.electricalConductivity;
    const oc = soilData.organicCarbon?.value != null ? soilData.organicCarbon.value : soilData.organicCarbon;
    const n = soilData.nitrogen?.value != null ? soilData.nitrogen.value : soilData.nitrogen;
    const p = soilData.phosphorus?.value != null ? soilData.phosphorus.value : soilData.phosphorus;
    const k = soilData.potassium?.value != null ? soilData.potassium.value : soilData.potassium;

    const missingParameters = [];
    if (ph == null) missingParameters.push('Soil pH');
    if (ec == null) missingParameters.push('Electrical Conductivity (EC)');
    if (oc == null) missingParameters.push('Organic Carbon (OC)');
    if (n == null) missingParameters.push('Available Nitrogen (N)');
    if (p == null) missingParameters.push('Available Phosphorus (P)');
    if (k == null) missingParameters.push('Available Potassium (K)');
    if (soilData.zinc?.value == null && soilData.zinc == null) missingParameters.push('Zinc (Zn)');
    if (soilData.sulfur?.value == null && soilData.sulfur == null) missingParameters.push('Sulfur (S)');
    if (soilData.boron?.value == null && soilData.boron == null) missingParameters.push('Boron (B)');
    if (soilData.iron?.value == null && soilData.iron == null) missingParameters.push('Iron (Fe)');

    const phClass = classifyPh(ph);
    const ecClass = classifyEc(ec);
    const ocClass = classifyOrganicCarbon(oc);
    const nClass = classifyNitrogen(n);
    const pClass = classifyPhosphorus(p);
    const kClass = classifyPotassium(k);

    const overallHealthScore = calculateSoilHealthScore({
      ph,
      electricalConductivity: ec,
      organicCarbon: oc,
      nitrogen: n,
      phosphorus: p,
      potassium: k,
      zinc: soilData.zinc?.value ?? soilData.zinc,
      iron: soilData.iron?.value ?? soilData.iron,
      sulfur: soilData.sulfur?.value ?? soilData.sulfur,
      boron: soilData.boron?.value ?? soilData.boron
    });

    return {
      ph: { value: ph != null ? Number(ph) : undefined, unit: 'pH', status: phClass.status },
      electricalConductivity: { value: ec != null ? Number(ec) : undefined, unit: 'dS/m', status: ecClass.status },
      organicCarbon: { value: oc != null ? Number(oc) : undefined, unit: '%', status: ocClass.status },
      nitrogen: { value: n != null ? Number(n) : undefined, unit: 'kg/ha', status: nClass.status },
      phosphorus: { value: p != null ? Number(p) : undefined, unit: 'kg/ha', status: pClass.status },
      potassium: { value: k != null ? Number(k) : undefined, unit: 'kg/ha', status: kClass.status },
      soilMoisture: soilData.soilMoisture?.value != null ? { value: Number(soilData.soilMoisture.value), unit: '%' } : undefined,
      soilTemperature: soilData.soilTemperature?.value != null ? { value: Number(soilData.soilTemperature.value), unit: '°C' } : undefined,
      zinc: soilData.zinc?.value != null ? { value: Number(soilData.zinc.value), unit: 'ppm' } : undefined,
      iron: soilData.iron?.value != null ? { value: Number(soilData.iron.value), unit: 'ppm' } : undefined,
      sulfur: soilData.sulfur?.value != null ? { value: Number(soilData.sulfur.value), unit: 'ppm' } : undefined,
      boron: soilData.boron?.value != null ? { value: Number(soilData.boron.value), unit: 'ppm' } : undefined,
      overallHealthScore,
      missingParameters
    };
  }

  /**
   * Compares two soil tests to calculate parameter delta trends
   */
  compareTests(olderTest, newerTest) {
    if (!olderTest || !newerTest) return null;

    const computeDelta = (oldVal, newVal) => {
      if (oldVal == null || newVal == null) return null;
      const diff = newVal - oldVal;
      const percentChange = oldVal !== 0 ? ((diff / oldVal) * 100).toFixed(1) : 'N/A';
      return {
        previous: oldVal,
        current: newVal,
        difference: parseFloat(diff.toFixed(2)),
        percentChange: Number(percentChange),
        trend: diff > 0 ? 'INCREASED' : diff < 0 ? 'DECREASED' : 'STABLE'
      };
    };

    return {
      timeElapsedDays: Math.round((new Date(newerTest.testDate) - new Date(olderTest.testDate)) / (1000 * 60 * 60 * 24)),
      scoreComparison: {
        previousScore: olderTest.overallHealthScore,
        currentScore: newerTest.overallHealthScore,
        delta: newerTest.overallHealthScore - olderTest.overallHealthScore
      },
      parameters: {
        ph: computeDelta(olderTest.ph?.value, newerTest.ph?.value),
        organicCarbon: computeDelta(olderTest.organicCarbon?.value, newerTest.organicCarbon?.value),
        nitrogen: computeDelta(olderTest.nitrogen?.value, newerTest.nitrogen?.value),
        phosphorus: computeDelta(olderTest.phosphorus?.value, newerTest.phosphorus?.value),
        potassium: computeDelta(olderTest.potassium?.value, newerTest.potassium?.value),
        electricalConductivity: computeDelta(olderTest.electricalConductivity?.value, newerTest.electricalConductivity?.value)
      }
    };
  }
}

module.exports = new SoilAnalysisService();
