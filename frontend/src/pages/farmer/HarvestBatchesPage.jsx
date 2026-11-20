import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import {
  Wheat,
  PlusCircle,
  QrCode,
  ShieldCheck,
  CheckCircle,
  ExternalLink,
  Layers,
  Calendar,
  Sparkles,
  MapPin,
  Scale,
  Award,
  Share2
} from 'lucide-react';

export default function HarvestBatchesPage() {
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [plots, setPlots] = useState([]);
  const [batches, setBatches] = useState([]);

  // Log Batch Modal
  const [showModal, setShowModal] = useState(false);
  const [newBatch, setNewBatch] = useState({
    plotId: '',
    commodity: 'Wheat',
    variety: 'Certified PBW-550',
    harvestDate: new Date().toISOString().split('T')[0],
    totalQuantityQuintals: '',
    produceGrade: 'GRADE_A_PREMIUM',
    moisturePercentage: '12.0',
    storageType: 'FARM_GODOWN',
    fertilizerComplianceStatus: 'ICAR_STCR_COMPLIANT',
    chemicalResidueStatus: 'WITHIN_FSSAI_MRL_LIMITS'
  });

  // Selected QR Preview Modal
  const [previewPassport, setPreviewPassport] = useState(null);

  // UI state
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const farmsRes = await api.get('/farms');
      const farmList = farmsRes.data.data || [];
      setFarms(farmList);

      if (farmList.length > 0) {
        const firstFarm = farmList[0];
        setSelectedFarmId(firstFarm._id);
        fetchFarmBatchesAndPlots(firstFarm._id);
      }
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to load harvest records: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchFarmBatchesAndPlots = async (farmId) => {
    try {
      const [batchesRes, plotsRes] = await Promise.all([
        api.get(`/harvest/batches/farm/${farmId}`),
        api.get(`/plots/farm/${farmId}`)
      ]);
      setBatches(batchesRes.data.data || []);
      const plotList = plotsRes.data.data || [];
      setPlots(plotList);
      if (plotList.length > 0) {
        setNewBatch(prev => ({ ...prev, plotId: plotList[0]._id }));
      }
    } catch (err) {
      console.error('Error fetching farm batches:', err);
    }
  };

  const handleFarmChange = (e) => {
    const farmId = e.target.value;
    setSelectedFarmId(farmId);
    fetchFarmBatchesAndPlots(farmId);
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    if (!newBatch.plotId || !newBatch.totalQuantityQuintals || Number(newBatch.totalQuantityQuintals) <= 0) {
      setAlert({ type: 'warning', message: 'Please select a plot and enter a valid harvest quantity in quintals.' });
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        farmId: selectedFarmId,
        ...newBatch,
        totalQuantityQuintals: Number(newBatch.totalQuantityQuintals),
        moisturePercentage: Number(newBatch.moisturePercentage) || 12.0
      };

      await api.post('/harvest/batches', payload);
      setShowModal(false);
      setAlert({
        type: 'success',
        message: 'Harvest batch documented! Verifiable QR Produce Passport has been generated.'
      });
      fetchFarmBatchesAndPlots(selectedFarmId);
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to create harvest batch: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setSubmitting(false);
    }
  };

  const totalQuintals = batches.reduce((acc, b) => acc + (b.totalQuantityQuintals || 0), 0);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading harvest records & QR passports..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Provenance */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
              <Wheat className="w-7 h-7 text-amber-600" />
              Harvest Batches & QR Produce Passport
            </h1>
            <Badge variant="purple" className="shadow-xs">
              🛡️ ICAR-GAP Traceability Standard
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Generate verifiable post-harvest QR passports for direct marketing to mandis, retail buyers, and consumers.
          </p>
        </div>

        {/* Farm Selector & New Batch Button */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-white border border-slate-300 rounded-xl px-3 py-1.5 shadow-2xs">
            <span className="text-xs font-bold text-slate-500 uppercase">Farm:</span>
            <select
              value={selectedFarmId}
              onChange={handleFarmChange}
              className="text-xs font-semibold text-slate-800 bg-transparent border-0 focus:ring-0 cursor-pointer"
            >
              {farms.map(f => (
                <option key={f._id} value={f._id}>
                  {f.name} ({f.location?.district || 'India'})
                </option>
              ))}
            </select>
          </div>

          <Button
            onClick={() => setShowModal(true)}
            variant="primary"
            size="sm"
            className="font-bold shadow-xs whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Log Harvest Batch
          </Button>
        </div>
      </div>

      {alert && (
        <AlertBanner
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-amber-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <Wheat className="w-6 h-6 text-amber-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Total Harvested
          </span>
          <div className="text-2xl font-black text-amber-900 mt-1">
            {totalQuintals.toFixed(1)} Q
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            {(totalQuintals * 100).toLocaleString('en-IN')} kg across {batches.length} registered batch(es)
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Quality Certification
          </span>
          <div className="text-2xl font-black text-emerald-800 mt-1">
            Grade A
          </div>
          <p className="text-[10px] text-emerald-600 mt-2 font-semibold">
            100% ICAR-STCR Compliant
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <QrCode className="w-6 h-6 text-indigo-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            QR Digital Passports
          </span>
          <div className="text-2xl font-black text-indigo-900 mt-1">
            {batches.length} Active
          </div>
          <p className="text-[10px] text-slate-500 mt-2">
            Publicly verifiable credentials
          </p>
        </div>

        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
          <div className="absolute top-0 right-0 w-16 h-16 bg-purple-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
            <Award className="w-6 h-6 text-purple-600" />
          </div>
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
            Food Safety Standard
          </span>
          <div className="text-sm font-black text-purple-950 mt-1">
            FSSAI MRL Compliant
          </div>
          <p className="text-[10px] text-purple-700 mt-2 font-semibold">
            Zero harmful chemical residue
          </p>
        </div>
      </div>

      {/* Batches Table Card */}
      <Card
        title={`Registered Harvest Batches (${batches.length})`}
        subtitle="Verifiable agricultural produce credentials"
        className="shadow-sm"
      >
        {batches.length === 0 ? (
          <div className="text-center py-10 space-y-2">
            <Wheat className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-bold text-slate-700">No Harvest Batches Recorded</h4>
            <p className="text-xs text-slate-500">
              Click "Log Harvest Batch" to generate your first digital QR produce passport.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {batches.map((batch) => {
              const passportUrl = `/passport/${batch.qrCodeSlug}`;
              const qrImg = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(window.location.origin + passportUrl)}`;

              return (
                <div key={batch._id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                  <div className="flex items-start gap-3.5">
                    {/* Small QR Thumbnail */}
                    <div
                      onClick={() => setPreviewPassport(batch)}
                      className="w-14 h-14 bg-white p-1 rounded-xl border border-slate-200 shadow-2xs shrink-0 cursor-pointer hover:border-emerald-500 transition-colors"
                      title="Click to view QR Code"
                    >
                      <img src={qrImg} alt="QR Thumbnail" className="w-full h-full object-contain" />
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <strong className="text-slate-900 font-bold text-sm">
                          {batch.commodity}
                        </strong>
                        <span className="text-slate-500 font-medium">({batch.variety})</span>
                        <Badge variant="success" size="sm" className="font-bold text-[10px]">
                          ⭐ {batch.produceGrade?.replace(/_/g, ' ')}
                        </Badge>
                      </div>

                      <div className="text-slate-500 text-[11px] mt-1 flex flex-wrap items-center gap-3">
                        <span className="font-mono text-emerald-800 font-bold">{batch.batchIdentifier}</span>
                        <span>Plot: <strong>{batch.plot?.plotName || 'Plot'}</strong></span>
                        <span>Quantity: <strong className="text-slate-900">{batch.totalQuantityQuintals} Q</strong></span>
                        <span>Harvested: <strong>{new Date(batch.harvestDate).toLocaleDateString('en-IN')}</strong></span>
                        <span>Moisture: <strong>{batch.moisturePercentage}%</strong></span>
                      </div>

                      <div className="text-[10px] text-slate-400 mt-1 flex items-center gap-3">
                        <span>Soil Health at Harvest: <strong className="text-emerald-700">{batch.soilHealthScoreAtHarvest}/100</strong></span>
                        <span>Storage: <strong className="capitalize">{batch.storageType?.toLowerCase().replace(/_/g, ' ')}</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0 self-end md:self-center">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setPreviewPassport(batch)}
                      className="font-bold text-xs"
                    >
                      <QrCode className="w-3.5 h-3.5 mr-1" />
                      Show QR
                    </Button>

                    <Link
                      to={passportUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Button
                        size="sm"
                        variant="primary"
                        className="font-bold text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5 mr-1" />
                        View Passport
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>

      {/* QR Passport Preview Modal */}
      {previewPassport && (
        <Modal
          isOpen={!!previewPassport}
          onClose={() => setPreviewPassport(null)}
          title="Verifiable Digital Produce Passport QR"
        >
          <div className="text-center space-y-4 p-2 text-xs">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 inline-block">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(window.location.origin + `/passport/${previewPassport.qrCodeSlug}`)}`}
                alt="QR Passport"
                className="w-44 h-44 mx-auto rounded-xl shadow-xs"
              />
            </div>

            <div>
              <h3 className="text-base font-black text-slate-900">
                {previewPassport.commodity} • {previewPassport.variety}
              </h3>
              <span className="font-mono text-emerald-700 font-bold block text-xs mt-0.5">
                {previewPassport.batchIdentifier}
              </span>
              <p className="text-slate-500 text-[11px] mt-1">
                Scan with any smartphone camera to verify soil health score ({previewPassport.soilHealthScoreAtHarvest}/100) and FSSAI residue safety.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-center gap-2">
              <Link
                to={`/passport/${previewPassport.qrCodeSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl flex items-center gap-1.5 shadow-xs"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Open Public Passport Page
              </Link>
            </div>
          </div>
        </Modal>
      )}

      {/* Create Batch Modal */}
      {showModal && (
        <Modal
          isOpen={showModal}
          onClose={() => setShowModal(false)}
          title="Log Harvest Batch & Generate QR Passport"
        >
          <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Land Plot *
              </label>
              <select
                value={newBatch.plotId}
                onChange={(e) => setNewBatch({ ...newBatch, plotId: e.target.value })}
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                required
              >
                {plots.map(p => (
                  <option key={p._id} value={p._id}>
                    {p.plotName} ({p.plotIdentifier} • {p.area} Acres)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Commodity Name *
                </label>
                <input
                  type="text"
                  value={newBatch.commodity}
                  onChange={(e) => setNewBatch({ ...newBatch, commodity: e.target.value })}
                  placeholder="e.g. Wheat, Mustard, Paddy"
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Crop Variety
                </label>
                <input
                  type="text"
                  value={newBatch.variety}
                  onChange={(e) => setNewBatch({ ...newBatch, variety: e.target.value })}
                  placeholder="e.g. PBW-550, Kalyan Sona"
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Harvest Quantity (Quintals) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={newBatch.totalQuantityQuintals}
                  onChange={(e) => setNewBatch({ ...newBatch, totalQuantityQuintals: e.target.value })}
                  placeholder="e.g. 48.5"
                  className="w-full rounded-xl border-slate-300 text-sm font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Harvest Date
                </label>
                <input
                  type="date"
                  value={newBatch.harvestDate}
                  onChange={(e) => setNewBatch({ ...newBatch, harvestDate: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Produce Quality Grade
                </label>
                <select
                  value={newBatch.produceGrade}
                  onChange={(e) => setNewBatch({ ...newBatch, produceGrade: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                >
                  <option value="GRADE_A_PREMIUM">Grade A Premium (Clean, Uniform, High Weight)</option>
                  <option value="GRADE_B_FAIR">Grade B Fair Average Quality (FAQ)</option>
                  <option value="GRADE_C_STANDARD">Grade C Standard</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Moisture Content (%)
                </label>
                <input
                  type="number"
                  step="0.1"
                  value={newBatch.moisturePercentage}
                  onChange={(e) => setNewBatch({ ...newBatch, moisturePercentage: e.target.value })}
                  placeholder="e.g. 11.8"
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Post-Harvest Storage Facility
              </label>
              <select
                value={newBatch.storageType}
                onChange={(e) => setNewBatch({ ...newBatch, storageType: e.target.value })}
                className="w-full rounded-xl border-slate-300 text-sm"
              >
                <option value="FARM_GODOWN">Farm Covered Godown</option>
                <option value="COLD_STORAGE">Controlled Cold Storage</option>
                <option value="OPEN_SILO">Open Silo / Yard</option>
                <option value="DIRECT_MANDI_SALE">Direct APMC Mandi Despatch</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submitting}
                className="font-bold"
              >
                Generate QR Passport
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
