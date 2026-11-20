import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import WeatherWidget from '../../components/agricultural/WeatherWidget';
import SoilHealthScorecard from '../../components/agricultural/SoilHealthScorecard';
import CropStageTimeline from '../../components/agricultural/CropStageTimeline';
import RecommendationCard from '../../components/agricultural/RecommendationCard';
import OnboardingChecklist from '../../components/agricultural/OnboardingChecklist';
import {
  MapPin,
  FlaskConical,
  Wheat,
  Droplets,
  Sparkles,
  Lightbulb,
  HeartPulse,
  Plus,
  ArrowRight,
  Layers,
  TrendingUp
} from 'lucide-react';

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [farms, setFarms] = useState([]);
  const [activeCrops, setActiveCrops] = useState([]);
  const [latestSoilTest, setLatestSoilTest] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [irrigationStats, setIrrigationStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [farmsRes, cropsRes, soilRes, recsRes, irrigRes] = await Promise.all([
        api.get('/farms'),
        api.get('/crops/cycles?status=ACTIVE'),
        api.get('/soil-tests'),
        api.get('/recommendations?isApplied=false&isDismissed=false'),
        api.get('/irrigation/analytics')
      ]);

      setFarms(farmsRes.data.data || []);
      setActiveCrops(cropsRes.data.data || []);
      const tests = soilRes.data.data || [];
      setLatestSoilTest(tests.length > 0 ? tests[0] : null);
      setRecommendations((recsRes.data.data || []).slice(0, 3));
      setIrrigationStats(irrigRes.data.data || null);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleApplyRec = async (id) => {
    try {
      await api.put(`/recommendations/${id}/apply`);
      setRecommendations((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error('Failed to apply recommendation:', err);
    }
  };

  const handleDismissRec = async (id) => {
    try {
      await api.put(`/recommendations/${id}/dismiss`);
      setRecommendations((prev) => prev.filter((r) => r._id !== id));
    } catch (err) {
      console.error('Failed to dismiss recommendation:', err);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading agricultural intelligence center..." size="lg" />;
  }

  const primaryFarm = farms.length > 0 ? farms[0] : null;
  const currentCrop = activeCrops.length > 0 ? activeCrops[0] : null;

  return (
    <div className="space-y-6">
      {/* Welcome & Quick Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-emerald-800 to-green-900 rounded-3xl p-6 lg:p-8 text-white shadow-lg shadow-emerald-950/10">
        <div>
          <span className="text-xs font-bold text-emerald-300 uppercase tracking-widest block">
            Farm Operations Dashboard
          </span>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black mt-1 tracking-tight">
            Welcome back, {user?.name}
          </h1>
          <p className="text-xs lg:text-sm text-emerald-100/90 mt-1 max-w-xl leading-relaxed">
            {primaryFarm
              ? `Monitoring ${primaryFarm.name} (${primaryFarm.totalArea} ${primaryFarm.areaUnit}) in ${primaryFarm.location?.district || ''}, ${primaryFarm.location?.state || 'India'}.`
              : 'Register your first farm and land plots to activate ICAR soil intelligence.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link to="/farmer/soil-tests">
            <Button size="sm" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur">
              <FlaskConical className="w-4 h-4 mr-1 text-emerald-300" /> New Soil Test
            </Button>
          </Link>
          <Link to="/farmer/irrigation">
            <Button size="sm" variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-white/20 backdrop-blur">
              <Droplets className="w-4 h-4 mr-1 text-sky-300" /> Log Irrigation
            </Button>
          </Link>
          <Link to="/farmer/farms">
            <Button size="sm" className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold shadow-md">
              <Plus className="w-4 h-4 mr-1" /> Add Farm / Plot
            </Button>
          </Link>
        </div>
      </div>

      {/* Guided Onboarding Checklist for Farmers */}
      <OnboardingChecklist
        farmsCount={farms.length}
        plotsCount={farms.reduce((acc, f) => acc + (f.plots?.length || 0), 0)}
        soilTestsCount={latestSoilTest ? 1 : 0}
        cropsCount={activeCrops.length}
      />

      {/* Primary KPI StatCards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Registered Land"
          value={farms.reduce((acc, f) => acc + (f.totalArea || 0), 0)}
          unit="Acres"
          subtitle={`${farms.length} Farm(s)`}
          icon={MapPin}
          color="emerald"
        />
        <StatCard
          title="Active Crops"
          value={activeCrops.length}
          unit="Cycles"
          subtitle={currentCrop ? `${currentCrop.cropName} (${currentCrop.currentGrowthStage?.replace(/_/g, ' ')})` : 'No active cycle'}
          icon={Wheat}
          color="blue"
        />
        <StatCard
          title="Latest Soil Health"
          value={latestSoilTest ? (latestSoilTest.overallHealthScore || latestSoilTest.soilHealthIndex || '85') : 'N/A'}
          unit={latestSoilTest ? '/ 100' : ''}
          subtitle={latestSoilTest ? `Tested ${new Date(latestSoilTest.testDate).toLocaleDateString()}` : 'No test recorded'}
          icon={FlaskConical}
          color="amber"
        />
        <StatCard
          title="Pending Advisories"
          value={recommendations.length}
          unit="Actions"
          subtitle="ICAR calibrated rules"
          icon={Lightbulb}
          color="purple"
        />
      </div>

      {/* Advanced Agricultural Intelligence Spotlight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          to="/farmer/digital-twin"
          className="group bg-gradient-to-br from-emerald-900 to-teal-950 text-white rounded-2xl p-5 shadow-sm border border-emerald-800/40 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-emerald-500/20 text-emerald-300 rounded-xl border border-emerald-400/30">
                <Layers className="w-5 h-5" />
              </span>
              <h3 className="font-bold text-base text-white group-hover:text-emerald-200 transition-colors">
                Farm Digital Twin & Simulator
              </h3>
            </div>
            <p className="text-xs text-emerald-100/80 max-w-sm">
              Simulate switching crops (Wheat vs Mustard), calculate Drip irrigation water savings, and model profit margins before planting.
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-white/10 group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all shrink-0">
            <ArrowRight className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/farmer/market-economics"
          className="group bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-5 shadow-sm border border-indigo-900/40 hover:shadow-md transition-all flex items-center justify-between"
        >
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="p-2 bg-indigo-500/20 text-indigo-300 rounded-xl border border-indigo-400/30">
                <TrendingUp className="w-5 h-5" />
              </span>
              <h3 className="font-bold text-base text-white group-hover:text-indigo-200 transition-colors">
                Mandi Rates & Cost Economics
              </h3>
            </div>
            <p className="text-xs text-indigo-100/80 max-w-sm">
              Live Agmarknet APMC Mandi benchmark prices, farm cultivation expense accounting, and break-even selling price calculator.
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-white/10 group-hover:bg-indigo-400 group-hover:text-slate-950 transition-all shrink-0">
            <ArrowRight className="w-5 h-5" />
          </div>
        </Link>
      </div>

      {/* Real-Time Agrometeorological Weather Widget */}
      <WeatherWidget
        coordinates={primaryFarm?.location?.coordinates}
        farmId={primaryFarm?._id}
      />

      {/* Active Crop Lifecycle Timeline */}
      {currentCrop ? (
        <CropStageTimeline
          currentStage={currentCrop.currentGrowthStage}
          cropStages={currentCrop.crop?.growthStages || []}
        />
      ) : (
        <Card title="Active Crop Lifecycle" subtitle="Track phenological growth stages from sowing to harvest">
          <div className="text-center py-6">
            <Wheat className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No active crop cultivation cycle tracked on your land. Start a crop cycle to unlock stage-specific water and nutrient advice.
            </p>
            <Link to="/farmer/crops" className="inline-block mt-3">
              <Button size="sm" icon={Plus}>Start Tracking a Crop Cycle</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* Latest Soil Health Scorecard */}
      {latestSoilTest ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight">
              Latest Soil Health Diagnosis
            </h3>
            <Link to={`/farmer/soil-tests/${latestSoilTest._id}`} className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
              View Full Report <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <SoilHealthScorecard soilTest={latestSoilTest} />
        </div>
      ) : (
        <Card title="Soil Health Baseline" subtitle="No laboratory soil tests recorded yet">
          <div className="text-center py-8">
            <FlaskConical className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Enter laboratory test results or field kit observations to unlock calibrated ICAR STCR fertilizer recommendations.
            </p>
            <Link to="/farmer/soil-tests" className="inline-block mt-4">
              <Button size="sm" icon={Plus}>Enter First Soil Test</Button>
            </Link>
          </div>
        </Card>
      )}

      {/* High-Priority Agronomic Recommendations */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight">
            Actionable Agricultural Recommendations
          </h3>
          <Link to="/farmer/recommendations" className="text-xs font-bold text-emerald-600 hover:text-emerald-700 flex items-center gap-1">
            View All ({recommendations.length}) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {recommendations.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            All current agronomic recommendations applied. Your fields are adhering to recommended ICAR practices.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => (
              <RecommendationCard
                key={rec._id}
                recommendation={rec}
                onApply={handleApplyRec}
                onDismiss={handleDismissRec}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}