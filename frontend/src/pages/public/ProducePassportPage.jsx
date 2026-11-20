import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  ShieldCheck,
  CheckCircle,
  Wheat,
  MapPin,
  Calendar,
  Award,
  Layers,
  FlaskConical,
  Scale,
  Download,
  Share2,
  ExternalLink,
  QrCode,
  Sparkles
} from 'lucide-react';

export default function ProducePassportPage() {
  const { slug } = useParams();
  const [passport, setPassport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchPassport = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/harvest/passport/${slug}`);
        setPassport(res.data.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Produce passport not found or invalid QR code.');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPassport();
    }
  }, [slug]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <LoadingSpinner size="lg" text="Verifying digital agricultural credentials..." />
      </div>
    );
  }

  if (error || !passport) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 text-center shadow-lg border border-slate-200 space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <ShieldCheck className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-slate-900">Certificate Verification Failed</h2>
          <p className="text-xs text-slate-600">{error || 'This produce QR code could not be verified in the national registry.'}</p>
          <Link
            to="/"
            className="inline-block mt-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-xl shadow-xs"
          >
            Return to Smart Agriculture Home
          </Link>
        </div>
      </div>
    );
  }

  // QR Code URL using public QR code API
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.href)}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-100 to-emerald-50/40 py-8 px-4 sm:px-6 lg:px-8 font-sans selection:bg-emerald-500 selection:text-white">
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Certificate Header Banner */}
        <div className="bg-gradient-to-r from-emerald-900 via-teal-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden border border-emerald-700/50">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  Authentic Verified Passport
                </span>
                <span className="text-emerald-300 text-xs font-mono font-bold">
                  {passport.batchIdentifier}
                </span>
              </div>
              <h1 className="text-3xl font-black text-white mt-2 tracking-tight">
                Digital Produce Passport
              </h1>
              <p className="text-xs text-emerald-200/90 mt-1">
                {passport.issuer} • FSSAI & ICAR-GAP Traceability Standard
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleShare}
                className="bg-white/10 hover:bg-white/20 text-white text-xs font-bold px-3.5 py-2 rounded-xl border border-white/20 flex items-center gap-1.5 transition-colors"
              >
                <Share2 className="w-3.5 h-3.5" />
                {copied ? 'Link Copied!' : 'Share'}
              </button>
            </div>
          </div>
        </div>

        {/* Primary Produce Specification Card */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center font-black">
                <Wheat className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                  Commodity & Variety
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                  {passport.commodity}
                </h2>
                <span className="text-xs text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-md inline-block mt-0.5">
                  {passport.variety}
                </span>
              </div>
            </div>

            <div className="sm:text-right">
              <Badge variant="success" size="lg" className="font-extrabold shadow-2xs">
                ⭐ {passport.produceGrade?.replace(/_/g, ' ')}
              </Badge>
              <span className="text-[11px] text-slate-400 block mt-1">
                Moisture: <strong>{passport.moisturePercentage}%</strong> (Optimal Storage)
              </span>
            </div>
          </div>

          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Harvest Batch Size</span>
              <strong className="text-slate-900 text-base font-black mt-0.5 block">
                {passport.totalQuantityQuintals} Q
              </strong>
              <span className="text-[10px] text-slate-500">{(passport.totalQuantityQuintals * 100).toLocaleString('en-IN')} kg total</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Harvest Date</span>
              <strong className="text-slate-900 text-sm font-black mt-0.5 block">
                {new Date(passport.harvestDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </strong>
              <span className="text-[10px] text-slate-500">Timely harvested</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Soil Health Score</span>
              <strong className="text-emerald-700 text-base font-black mt-0.5 block">
                {passport.soilHealthScoreAtHarvest} / 100
              </strong>
              <span className="text-[10px] text-emerald-600 font-semibold">ICAR Optimal</span>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <span className="text-slate-400 font-bold uppercase block text-[10px]">Storage Condition</span>
              <strong className="text-slate-900 text-xs font-black mt-0.5 block capitalize">
                {passport.storageType?.toLowerCase().replace(/_/g, ' ')}
              </strong>
              <span className="text-[10px] text-slate-500">Pest Protected</span>
            </div>
          </div>

          {/* Farm Geolocation & Origin */}
          <div className="bg-emerald-50/50 border border-emerald-200 rounded-2xl p-4 space-y-2">
            <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs uppercase tracking-wider">
              <MapPin className="w-4 h-4 text-emerald-600" />
              Verified Agricultural Origin
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-bold block">Farm Name</span>
                <strong className="text-slate-900 text-sm">{passport.farm?.name || 'Registered Agri-Holding'}</strong>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-bold block">District & State</span>
                <strong className="text-slate-900 text-sm">{passport.farm?.district}, {passport.farm?.state}</strong>
              </div>
              <div>
                <span className="text-slate-500 text-[10px] uppercase font-bold block">Soil Classification</span>
                <strong className="text-slate-900 text-sm">{passport.farm?.soilType || 'Alluvial Clay Loam'}</strong>
              </div>
            </div>
          </div>

          {/* Compliance & Food Safety Badges */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600" />
              Food Safety & Chemical Residue Standard
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 font-bold block">
                    {passport.chemicalResidueStatus?.replace(/_/g, ' ')}
                  </strong>
                  <span className="text-[11px] text-slate-500">
                    Compliant with Food Safety and Standards Authority of India (FSSAI) Maximum Residue Limits.
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl border border-slate-200 bg-white flex items-start gap-2.5">
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <strong className="text-slate-900 font-bold block">
                    {passport.fertilizerCompliance?.replace(/_/g, ' ')}
                  </strong>
                  <span className="text-[11px] text-slate-500">
                    Cultivated under scientific Soil Test Crop Response (STCR) targeted fertilizer dosing.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* QR Code Verification Section */}
          <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-1.5 text-center sm:text-left">
              <div className="flex items-center justify-center sm:justify-start gap-2 text-slate-900 font-black text-sm">
                <QrCode className="w-4 h-4 text-emerald-600" />
                Scannable Produce Verification QR
              </div>
              <p className="text-xs text-slate-600 max-w-sm">
                Traders, retail consumers, and procurement officers can scan this credential to independently verify farm origin and soil health.
              </p>
              <span className="text-[10px] text-slate-400 font-mono block">
                Hash: {passport.batchIdentifier}
              </span>
            </div>

            <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-xs shrink-0 text-center">
              <img
                src={qrImageUrl}
                alt="Produce Passport QR Code"
                className="w-32 h-32 mx-auto rounded-lg"
              />
              <span className="text-[10px] text-slate-400 font-bold mt-1 block">Scan to Verify</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center text-xs text-slate-400 py-4">
          Verified on {new Date(passport.verifiedAt).toLocaleString('en-IN')} • KrishiSetu AgriTech Ecosystem
        </div>
      </div>
    </div>
  );
}
