import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  IndianRupee,
  Receipt,
  PlusCircle,
  Truck,
  Scale,
  Sparkles,
  Wheat,
  Search,
  Filter,
  Trash2,
  Calendar,
  CreditCard,
  Building2,
  Calculator,
  ShieldCheck,
  PieChart as PieChartIcon
} from 'lucide-react';

export default function MarketEconomicsPage() {
  const [farms, setFarms] = useState([]);
  const [selectedFarmId, setSelectedFarmId] = useState('');
  const [economicSummary, setEconomicSummary] = useState(null);
  const [expenses, setExpenses] = useState([]);

  // Mandi prices
  const [mandiPrices, setMandiPrices] = useState([]);
  const [marketMeta, setMarketMeta] = useState({ commodities: [], states: [], districts: [] });
  const [selectedCommodity, setSelectedCommodity] = useState('ALL');
  const [selectedState, setSelectedState] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Freight & Net Realization Calculator
  const [calcQuintals, setCalcQuintals] = useState(45);
  const [calcFreightPerQ, setCalcFreightPerQ] = useState(85);
  const [selectedMandiId, setSelectedMandiId] = useState('');

  // Log Expense Modal
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [newExpense, setNewExpense] = useState({
    expenseCategory: 'FERTILIZER',
    amountInr: '',
    expenseDate: new Date().toISOString().split('T')[0],
    paymentMode: 'UPI',
    description: '',
    quantity: '',
    quantityUnit: 'bags',
    vendorOrLaborName: ''
  });

  // UI state
  const [loading, setLoading] = useState(true);
  const [submittingExpense, setSubmittingExpense] = useState(false);
  const [alert, setAlert] = useState(null);

  // 1. Initial Load: Farms, Mandi Meta, Mandi Prices
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        setLoading(true);
        const [farmsRes, metaRes, pricesRes] = await Promise.all([
          api.get('/farms'),
          api.get('/market/meta'),
          api.get('/market/prices')
        ]);

        const farmList = farmsRes.data.data || [];
        setFarms(farmList);
        setMarketMeta(metaRes.data?.data || {});
        setMandiPrices(pricesRes.data?.data || []);

        if (pricesRes.data?.data?.length > 0) {
          setSelectedMandiId(pricesRes.data.data[0]._id);
        }

        if (farmList.length > 0) {
          const firstFarm = farmList[0];
          setSelectedFarmId(firstFarm._id);
          fetchFarmEconomics(firstFarm._id);
        }
      } catch (err) {
        setAlert({
          type: 'danger',
          message: 'Failed to load market and economic records: ' + (err.response?.data?.message || err.message)
        });
      } finally {
        setLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // 2. Fetch Farm Economics & Expenses
  const fetchFarmEconomics = async (farmId) => {
    try {
      const [econRes, expRes] = await Promise.all([
        api.get(`/market/economics/summary/${farmId}`),
        api.get(`/market/expenses/farm/${farmId}`)
      ]);
      setEconomicSummary(econRes.data?.data || null);
      setExpenses(expRes.data?.data || []);
    } catch (err) {
      console.error('Error fetching farm economics:', err);
    }
  };

  const handleFarmChange = (e) => {
    const farmId = e.target.value;
    setSelectedFarmId(farmId);
    fetchFarmEconomics(farmId);
  };

  // 3. Filter Mandi Prices
  const fetchFilteredPrices = async () => {
    try {
      const params = {};
      if (selectedCommodity !== 'ALL') params.commodity = selectedCommodity;
      if (selectedState !== 'ALL') params.state = selectedState;
      if (searchQuery) params.search = searchQuery;

      const res = await api.get('/market/prices', { params });
      setMandiPrices(res.data.data || []);
      if (res.data.data?.length > 0 && !selectedMandiId) {
        setSelectedMandiId(res.data.data[0]._id);
      }
    } catch (err) {
      console.error('Error filtering prices:', err);
    }
  };

  useEffect(() => {
    fetchFilteredPrices();
  }, [selectedCommodity, selectedState, searchQuery]);

  // 4. Log Expense Submit
  const handleCreateExpense = async (e) => {
    e.preventDefault();
    if (!newExpense.amountInr || Number(newExpense.amountInr) <= 0) {
      setAlert({ type: 'warning', message: 'Please enter a valid expense amount in INR' });
      return;
    }

    try {
      setSubmittingExpense(true);
      await api.post('/market/expenses', {
        farmId: selectedFarmId,
        ...newExpense,
        amountInr: Number(newExpense.amountInr),
        quantity: newExpense.quantity ? Number(newExpense.quantity) : null
      });

      setShowExpenseModal(false);
      setNewExpense({
        expenseCategory: 'FERTILIZER',
        amountInr: '',
        expenseDate: new Date().toISOString().split('T')[0],
        paymentMode: 'UPI',
        description: '',
        quantity: '',
        quantityUnit: 'bags',
        vendorOrLaborName: ''
      });

      setAlert({ type: 'success', message: 'Farm expense recorded successfully!' });
      fetchFarmEconomics(selectedFarmId);
    } catch (err) {
      setAlert({
        type: 'danger',
        message: 'Failed to record expense: ' + (err.response?.data?.message || err.message)
      });
    } finally {
      setSubmittingExpense(false);
    }
  };

  // 5. Delete Expense
  const handleDeleteExpense = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense record?')) return;
    try {
      await api.delete(`/market/expenses/${id}`);
      setExpenses(prev => prev.filter(e => e._id !== id));
      fetchFarmEconomics(selectedFarmId);
      setAlert({ type: 'info', message: 'Expense record deleted.' });
    } catch (err) {
      setAlert({ type: 'danger', message: 'Failed to delete expense: ' + err.message });
    }
  };

  // Selected mandi for freight calculator
  const activeCalcMandi = mandiPrices.find(p => p._id === selectedMandiId) || mandiPrices[0];
  const grossCalcRevenue = activeCalcMandi ? calcQuintals * activeCalcMandi.modalPricePerQuintal : 0;
  const totalFreightInr = calcQuintals * calcFreightPerQ;
  const netInHandMandiRevenue = grossCalcRevenue - totalFreightInr;

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading APMC Mandi feeds & farm economics..." />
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
              <TrendingUp className="w-7 h-7 text-emerald-600" />
              Farm-to-Market Economics & Mandi Intelligence
            </h1>
            <Badge variant="success" className="shadow-xs">
              📊 Agmarknet APMC Live Feed
            </Badge>
          </div>
          <p className="text-sm text-slate-600 mt-1">
            Track cultivation expenses, monitor real-time APMC Mandi modal prices, and calculate break-even margins.
          </p>
        </div>

        {/* Farm Selector */}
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
            onClick={() => setShowExpenseModal(true)}
            variant="primary"
            size="sm"
            className="font-bold shadow-xs whitespace-nowrap"
          >
            <PlusCircle className="w-4 h-4 mr-1.5" />
            Log Expense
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

      {/* Top Level Financial KPI Cards */}
      {economicSummary && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* 1. Total Cultivation Cost */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-rose-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
              <Receipt className="w-6 h-6 text-rose-600" />
            </div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Total Expenses Logged
            </span>
            <div className="text-2xl font-black text-rose-900 mt-1">
              ₹{economicSummary.economics?.totalExpenseInr?.toLocaleString('en-IN') || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <Badge variant="neutral" size="sm">
                📝 {economicSummary.economics?.expenseCount || 0} Expense Entries
              </Badge>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Farm Cost of Cultivation (A2+FL)</p>
          </div>

          {/* 2. Projected Harvest Revenue */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-amber-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
              <Wheat className="w-6 h-6 text-amber-600" />
            </div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Est. Harvest Revenue
            </span>
            <div className="text-2xl font-black text-amber-900 mt-1">
              ₹{economicSummary.economics?.totalProjectedRevenueInr?.toLocaleString('en-IN') || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <Badge variant="warning" size="sm">
                🌾 {economicSummary.economics?.totalProjectedYieldQuintals || 0} q Expected
              </Badge>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">At Current Mandi Modal Rates</p>
          </div>

          {/* 3. Net Projected Farm Margin */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Projected Net Margin
            </span>
            <div className="text-2xl font-black text-emerald-700 mt-1">
              ₹{economicSummary.economics?.netProfitInr?.toLocaleString('en-IN') || 0}
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <Badge variant="success" size="sm">
                {economicSummary.economics?.profitMarginPercent || 0}% Profit Margin
              </Badge>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Gross Revenue minus Expenses</p>
          </div>

          {/* 4. Break-Even Price */}
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs relative overflow-hidden">
            <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-100/40 rounded-bl-3xl -mr-3 -mt-3 flex items-center justify-center">
              <Scale className="w-6 h-6 text-indigo-600" />
            </div>
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Break-Even Selling Rate
            </span>
            <div className="text-2xl font-black text-indigo-900 mt-1">
              ₹{economicSummary.economics?.breakEvenCostPerQuintal || 0}
              <span className="text-xs font-semibold text-slate-500 ml-1">/ Quintal</span>
            </div>
            <div className="flex items-center gap-1.5 mt-2">
              <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                Safe Margin: Below Mandi
              </span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Min price to recover all costs</p>
          </div>
        </div>
      )}

      {/* Main 2-Column Split: Expenses Ledger (Left) vs Mandi Intelligence (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Cost Breakdown & Expenses (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Category Distribution Card */}
          <Card
            title="Cost Distribution by Category"
            subtitle="Breakdown of inputs and operational investments"
            className="shadow-sm"
          >
            {economicSummary?.categoryBreakdown?.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">
                No expenses logged yet. Click "Log Expense" to begin tracking.
              </p>
            ) : (
              <div className="space-y-3">
                {economicSummary?.categoryBreakdown?.map((cat) => (
                  <div key={cat.category} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-slate-700 capitalize">
                        {cat.category.toLowerCase().replace('_', ' ')}
                      </span>
                      <span className="font-semibold text-slate-900">
                        ₹{cat.amount.toLocaleString('en-IN')} ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          cat.category === 'SEEDS' ? 'bg-amber-500' :
                          cat.category === 'FERTILIZER' ? 'bg-emerald-500' :
                          cat.category === 'IRRIGATION_ELECTRICITY' ? 'bg-cyan-500' :
                          cat.category === 'LABOR' ? 'bg-indigo-500' :
                          cat.category === 'TRACTOR_MACHINERY' ? 'bg-violet-500' : 'bg-slate-400'
                        }`}
                        style={{ width: `${Math.max(5, cat.percentage)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recent Expense Entries Ledger */}
          <Card
            title={`Expense Ledger (${expenses.length})`}
            subtitle="Documented input purchases and farm labor costs"
            action={
              <button
                onClick={() => setShowExpenseModal(true)}
                className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
              >
                + Add Entry
              </button>
            }
            className="shadow-sm"
          >
            {expenses.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center">No expenses recorded.</p>
            ) : (
              <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto">
                {expenses.map((exp) => (
                  <div key={exp._id} className="py-2.5 flex items-start justify-between gap-2 text-xs">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <strong className="text-slate-900 capitalize font-bold">
                          {exp.expenseCategory.toLowerCase().replace('_', ' ')}
                        </strong>
                        <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.2 rounded font-mono">
                          {new Date(exp.expenseDate).toLocaleDateString('en-IN')}
                        </span>
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 rounded font-bold">
                          {exp.paymentMode}
                        </span>
                      </div>
                      <p className="text-slate-600 text-[11px] mt-0.5 line-clamp-1">
                        {exp.description || 'General cultivation input'}
                      </p>
                      {exp.vendorOrLaborName && (
                        <span className="text-[10px] text-slate-400 block">
                          Vendor/Worker: {exp.vendorOrLaborName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-black text-slate-900 text-sm">
                        ₹{exp.amountInr.toLocaleString('en-IN')}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteExpense(exp._id)}
                        className="p-1 text-slate-300 hover:text-rose-600 rounded transition-colors"
                        title="Delete expense"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: APMC Mandi Intelligence & Freight Calculator (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Live APMC Mandi Rate Board */}
          <Card
            title="Real-Time APMC Mandi Rates"
            subtitle="Official Agmarknet benchmark prices across key trading hubs"
            className="shadow-sm"
          >
            {/* Filter Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pb-3 border-b border-slate-200">
              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  Commodity:
                </label>
                <select
                  value={selectedCommodity}
                  onChange={(e) => setSelectedCommodity(e.target.value)}
                  className="w-full text-xs font-semibold rounded-lg border-slate-300 py-1.5"
                >
                  <option value="ALL">All Commodities</option>
                  {marketMeta.commodities?.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  State:
                </label>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full text-xs font-semibold rounded-lg border-slate-300 py-1.5"
                >
                  <option value="ALL">All States</option>
                  {marketMeta.states?.map(s => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] font-bold text-slate-400 uppercase block mb-1">
                  Search Mandi / District:
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="e.g. Khanna, Ludhiana"
                    className="w-full text-xs rounded-lg border-slate-300 pl-7 py-1.5"
                  />
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2 top-2" />
                </div>
              </div>
            </div>

            {/* Mandi Cards Grid */}
            <div className="mt-3 space-y-2.5 max-h-[460px] overflow-y-auto">
              {mandiPrices.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">
                  No Mandi records matching the selected filters.
                </p>
              ) : (
                mandiPrices.map((item) => {
                  const isSelected = item._id === selectedMandiId;
                  const isRising = item.trend === 'RISING';
                  const isFalling = item.trend === 'FALLING';

                  return (
                    <div
                      key={item._id}
                      onClick={() => setSelectedMandiId(item._id)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500'
                          : 'border-slate-200 hover:border-emerald-300 bg-white'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-black text-slate-900 text-sm">{item.commodity}</span>
                            <span className="text-[11px] font-medium text-slate-500">({item.variety})</span>
                            <Badge
                              variant={isRising ? 'success' : isFalling ? 'danger' : 'neutral'}
                              size="sm"
                              className="text-[10px]"
                            >
                              {isRising ? <TrendingUp className="w-3 h-3 mr-0.5 inline" /> :
                               isFalling ? <TrendingDown className="w-3 h-3 mr-0.5 inline" /> :
                               <Minus className="w-3 h-3 mr-0.5 inline" />}
                              {item.trend} {item.priceChangePercent ? `(${item.priceChangePercent > 0 ? '+' : ''}${item.priceChangePercent}%)` : ''}
                            </Badge>
                          </div>
                          <div className="text-slate-600 text-xs mt-0.5 flex items-center gap-2">
                            <Building2 className="w-3.5 h-3.5 text-slate-400" />
                            <strong>{item.marketName}</strong> • {item.district}, {item.state}
                          </div>
                        </div>

                        {/* Price Details */}
                        <div className="text-right sm:border-l sm:border-slate-200 sm:pl-4">
                          <span className="text-[10px] text-slate-400 uppercase font-bold block">
                            Modal Benchmark
                          </span>
                          <div className="text-lg font-black text-emerald-800">
                            ₹{item.modalPricePerQuintal}
                            <span className="text-xs font-normal text-slate-500">/q</span>
                          </div>
                          <div className="text-[10px] text-slate-500">
                            Range: ₹{item.minPricePerQuintal} - ₹{item.maxPricePerQuintal}
                          </div>
                        </div>
                      </div>

                      {/* Footer Info */}
                      <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                        <span>Arrivals: <strong>{item.arrivalQuantityTonnes} Tonnes</strong></span>
                        {item.mspPricePerQuintal && (
                          <span className="font-bold text-slate-600">
                            Govt MSP: ₹{item.mspPricePerQuintal} ({item.modalPricePerQuintal >= item.mspPricePerQuintal ? `+₹${item.modalPricePerQuintal - item.mspPricePerQuintal} above MSP` : 'Below MSP'})
                          </span>
                        )}
                        <span>{item.dataSource}</span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </Card>

          {/* Interactive Freight & Net In-Hand Realization Calculator */}
          {activeCalcMandi && (
            <Card
              title="Mandi Freight & Net In-Hand Calculator"
              subtitle="Calculate actual profit after transportation and packaging deductions"
              className="bg-gradient-to-br from-slate-900 to-emerald-950 text-white shadow-sm border-0"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="text-[10px] font-bold text-emerald-300 uppercase block mb-1">
                    Target Mandi Benchmark:
                  </label>
                  <div className="bg-white/10 p-2.5 rounded-xl border border-white/15">
                    <strong className="text-white text-sm block">{activeCalcMandi.marketName}</strong>
                    <span className="text-emerald-300 text-xs">
                      Modal: ₹{activeCalcMandi.modalPricePerQuintal}/q • {activeCalcMandi.commodity}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-emerald-300 uppercase block mb-1">
                    Expected Harvest (Quintals):
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={calcQuintals}
                    onChange={(e) => setCalcQuintals(Number(e.target.value))}
                    className="w-full text-sm font-bold bg-white/10 text-white rounded-xl border-white/20 p-2 focus:ring-emerald-400"
                  />
                </div>

                <div>
                  <label className="text-[10px] font-bold text-emerald-300 uppercase block mb-1">
                    Transport & Packaging (₹/q):
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={calcFreightPerQ}
                    onChange={(e) => setCalcFreightPerQ(Number(e.target.value))}
                    className="w-full text-sm font-bold bg-white/10 text-white rounded-xl border-white/20 p-2 focus:ring-emerald-400"
                  />
                </div>
              </div>

              {/* Calculator Output KPI Banner */}
              <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Gross Market Value</span>
                    <strong className="text-base text-white">₹{grossCalcRevenue.toLocaleString('en-IN')}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-rose-300 uppercase font-bold block">Total Freight Cost</span>
                    <strong className="text-base text-rose-300">-₹{totalFreightInr.toLocaleString('en-IN')}</strong>
                  </div>
                </div>

                <div className="bg-emerald-500/20 px-4 py-2 rounded-xl border border-emerald-400/30 text-right">
                  <span className="text-[10px] text-emerald-300 uppercase font-bold block">Net Realized In-Hand</span>
                  <div className="text-xl font-black text-emerald-200">
                    ₹{netInHandMandiRevenue.toLocaleString('en-IN')}
                  </div>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Log Expense Modal */}
      {showExpenseModal && (
        <Modal
          isOpen={showExpenseModal}
          onClose={() => setShowExpenseModal(false)}
          title="Log Cultivation Expense"
        >
          <form onSubmit={handleCreateExpense} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Expense Category *
              </label>
              <select
                value={newExpense.expenseCategory}
                onChange={(e) => setNewExpense({ ...newExpense, expenseCategory: e.target.value })}
                className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                required
              >
                <option value="SEEDS">Seeds & Seedling Material</option>
                <option value="FERTILIZER">Fertilizers & Organic Manures</option>
                <option value="IRRIGATION_ELECTRICITY">Irrigation Electricity & Diesel Pumping</option>
                <option value="LABOR">Manual Field Labor & Weeding</option>
                <option value="TRACTOR_MACHINERY">Tractor & Machinery Hire</option>
                <option value="PESTICIDE">Plant Protection & Pesticides</option>
                <option value="TRANSPORT">Post-Harvest Transport</option>
                <option value="PACKAGING">Bags & Packaging</option>
                <option value="OTHER">Other Contingency</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Amount in INR (₹) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={newExpense.amountInr}
                  onChange={(e) => setNewExpense({ ...newExpense, amountInr: e.target.value })}
                  placeholder="e.g. 3500"
                  className="w-full rounded-xl border-slate-300 text-sm font-bold"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Payment Mode
                </label>
                <select
                  value={newExpense.paymentMode}
                  onChange={(e) => setNewExpense({ ...newExpense, paymentMode: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm font-semibold"
                >
                  <option value="UPI">UPI / PhonePe / GPay</option>
                  <option value="CASH">Cash</option>
                  <option value="BANK_TRANSFER">Bank NEFT/RTGS</option>
                  <option value="KCC_CREDIT">Kisan Credit Card (KCC)</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Expense Date
                </label>
                <input
                  type="date"
                  value={newExpense.expenseDate}
                  onChange={(e) => setNewExpense({ ...newExpense, expenseDate: e.target.value })}
                  className="w-full rounded-xl border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">
                  Quantity & Unit (Optional)
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="number"
                    value={newExpense.quantity}
                    onChange={(e) => setNewExpense({ ...newExpense, quantity: e.target.value })}
                    placeholder="e.g. 2"
                    className="w-20 rounded-xl border-slate-300 text-sm"
                  />
                  <input
                    type="text"
                    value={newExpense.quantityUnit}
                    onChange={(e) => setNewExpense({ ...newExpense, quantityUnit: e.target.value })}
                    placeholder="bags/kg/hrs"
                    className="flex-1 rounded-xl border-slate-300 text-sm"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Vendor Agency / Worker Name
              </label>
              <input
                type="text"
                value={newExpense.vendorOrLaborName}
                onChange={(e) => setNewExpense({ ...newExpense, vendorOrLaborName: e.target.value })}
                placeholder="e.g. IFFCO Farmers Center, Punjab Agro"
                className="w-full rounded-xl border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Item Description / Notes
              </label>
              <input
                type="text"
                value={newExpense.description}
                onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                placeholder="e.g. 2 bags of Urea 46% for top dressing"
                className="w-full rounded-xl border-slate-300 text-sm"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowExpenseModal(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                loading={submittingExpense}
                className="font-bold"
              >
                Save Expense
              </Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
