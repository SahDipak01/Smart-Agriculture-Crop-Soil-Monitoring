/**
 * Agricultural Report & Dossier Generation Service
 * Supports CSV structured export and comprehensive JSON dossiers for client-side PDF rendering
 */

class ReportService {
  /**
   * Generates CSV string from tabular array of objects
   */
  generateCsv(data, fields) {
    if (!data || data.length === 0) {
      return fields.join(',') + '\n';
    }

    const header = fields.join(',');
    const rows = data.map((item) => {
      return fields
        .map((field) => {
          let val = item[field];
          if (val === undefined || val === null) val = '';
          val = String(val).replace(/"/g, '""');
          if (val.includes(',') || val.includes('\n') || val.includes('"')) {
            val = `"${val}"`;
          }
          return val;
        })
        .join(',');
    });

    return [header, ...rows].join('\n');
  }

  /**
   * Builds an aggregated farm comprehensive dossier
   */
  compileFarmDossier({ farm, plots, soilTests, cropCycles, irrigations, fertilizers, healthRecords, recommendations }) {
    return {
      generatedAt: new Date().toISOString(),
      platform: 'Smart Agriculture Crop & Soil Monitoring System',
      farm: {
        name: farm.name,
        identifier: farm.farmIdentifier,
        totalArea: `${farm.totalArea} ${farm.areaUnit}`,
        location: `${farm.location?.village}, ${farm.location?.district}, ${farm.location?.state}`,
        coordinates: farm.location?.coordinates,
        soilType: farm.primarySoilType,
        irrigationSources: farm.irrigationSources,
        status: farm.status
      },
      plotsCount: plots.length,
      plotsSummary: plots.map((p) => ({
        identifier: p.plotIdentifier,
        name: p.plotName,
        area: `${p.area} ${p.areaUnit}`,
        soilType: p.soilType || farm.primarySoilType,
        status: p.status
      })),
      soilHealthSummary: {
        totalTestsConducted: soilTests.length,
        latestScore: soilTests.length > 0 ? soilTests[0].overallHealthScore : 'N/A',
        tests: soilTests.map((t) => ({
          date: t.testDate,
          source: t.dataSource,
          score: t.overallHealthScore,
          ph: t.ph?.value != null ? `${t.ph.value} (${t.ph.status})` : 'N/A',
          ec: t.electricalConductivity?.value != null ? `${t.electricalConductivity.value} dS/m` : 'N/A',
          oc: t.organicCarbon?.value != null ? `${t.organicCarbon.value}%` : 'N/A',
          n: t.nitrogen?.value != null ? `${t.nitrogen.value} kg/ha` : 'N/A',
          p: t.phosphorus?.value != null ? `${t.phosphorus.value} kg/ha` : 'N/A',
          k: t.potassium?.value != null ? `${t.potassium.value} kg/ha` : 'N/A'
        }))
      },
      cropCyclesSummary: cropCycles.map((c) => ({
        crop: c.cropName,
        variety: c.variety,
        season: c.season,
        sownOn: c.sowingDate,
        stage: c.currentGrowthStage,
        expectedYield: `${c.expectedYieldQuintals} Quintals`,
        actualYield: `${c.actualYieldQuintals} Quintals`,
        status: c.status
      })),
      irrigationEventsCount: irrigations.length,
      fertilizerApplicationsCount: fertilizers.length,
      healthIncidentsCount: healthRecords.length,
      recommendationsCount: recommendations.length,
      activeRecommendations: recommendations
        .filter((r) => !r.isDismissed && !r.isApplied)
        .map((r) => ({
          category: r.category,
          title: r.title,
          priority: r.priority,
          dosage: r.dosageOrQuantity,
          suggestedAction: r.suggestedAction
        }))
    };
  }
}

module.exports = new ReportService();
