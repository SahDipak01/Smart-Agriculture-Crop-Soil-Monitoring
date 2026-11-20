import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import SoilHealthScorecard from '../../components/agricultural/SoilHealthScorecard';
import SoilRadarChart from '../../components/charts/SoilRadarChart';
import RecommendationCard from '../../components/agricultural/RecommendationCard';
import {
  ArrowLeft,
  FlaskConical,
  Printer,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  FileCheck2
} from 'lucide-react';

export default function SoilTestDetailPage() {
  const { id } = useParams();
  const [soilTest, setSoilTest] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const [testRes, recsRes] = await Promise.all([
          api.get(`/soil-tests/${id}`),
          api.get(`/recommendations`)
        ]);

        const testData = testRes.data.data;
        setSoilTest(testData);

        // Filter recommendations relevant to this plot
        const relatedRecs = (recsRes.data.data || []).filter(
          (r) => r.plot?._id?.toString() === testData.plot?._id?.toString()
        );
        setRecommendations(relatedRecs);
      } catch (err) {
        console.error('Failed to load soil test details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDetails();
  }, [id]);

  if (loading) return <LoadingSpinner message="Generating Soil Health Card diagnostics..." />;
  if (!soilTest) return <div className="p-8 text-center text-slate-500">Soil test record not found</div>;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <Link
          to="/farmer/soil-tests"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-emerald-600 mb-2 transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Soil Tests List
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Soil Health Diagnostic Card
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Plot: <strong>{soilTest.plot?.plotName}</strong> ({soilTest.plot?.plotIdentifier}) • Farm: {soilTest.farm?.name}
            </p>
          </div>

          <Button
            size="sm"
            variant="secondary"
            onClick={() => window.print()}
            icon={Printer}
          >
            Print Soil Card
          </Button>
        </div>
      </div>

      {/* Primary Soil Health Scorecard */}
      <SoilHealthScorecard soilTest={soilTest} />

      {/* Visual Radar & Chemical Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="Nutrient Balance Multi-Axis Radar" subtitle="Normalized against ICAR soil fertility optimums">
          <SoilRadarChart soilTest={soilTest} />
        </Card>

        <Card title="Laboratory Test Metadata" subtitle="Official certificate details & sample depth">
          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Testing Facility / Lab:</span>
              <strong className="text-slate-800">{soilTest.labName || 'Field Testing Kit'}</strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Report Reference Number:</span>
              <strong className="text-slate-800 font-mono">{soilTest.reportNumber || 'N/A'}</strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Data Source Mode:</span>
              <Badge variant="blue" size="xs">{soilTest.dataSource?.replace(/_/g, ' ')}</Badge>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Sample Depth:</span>
              <strong className="text-slate-800">{soilTest.sampleDepthCm} cm (Topsoil Root Zone)</strong>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Soil Texture Classification:</span>
              <strong className="text-slate-800">{soilTest.soilTexture || 'Loamy'}</strong>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Officer Certification:</span>
              <strong className={soilTest.verifiedByOfficer?.isVerified ? 'text-emerald-700' : 'text-slate-400'}>
                {soilTest.verifiedByOfficer?.isVerified ? 'Officially Certified' : 'Pending Extension Review'}
              </strong>
            </div>
          </div>
        </Card>
      </div>

      {/* Tailored Agronomic Recommendations */}
      <div className="space-y-3 pt-2">
        <h3 className="font-extrabold text-sm lg:text-base text-slate-900 tracking-tight flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-emerald-600" /> Recommendations Derived from this Soil Test
        </h3>

        {recommendations.length === 0 ? (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 text-center text-xs text-slate-500">
            No specific nutrient amendments required. Soil parameters align with optimal production benchmarks.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recommendations.map((rec) => (
              <RecommendationCard key={rec._id} recommendation={rec} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
