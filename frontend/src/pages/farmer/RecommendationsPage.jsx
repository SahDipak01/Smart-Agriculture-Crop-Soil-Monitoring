import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import RecommendationCard from '../../components/agricultural/RecommendationCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { Lightbulb, Filter, ShieldCheck } from 'lucide-react';

export default function RecommendationsPage() {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [showApplied, setShowApplied] = useState(false);

  const fetchRecommendations = async () => {
    try {
      setLoading(true);
      let url = `/recommendations?isDismissed=false`;
      if (!showApplied) {
        url += `&isApplied=false`;
      }
      if (categoryFilter !== 'ALL') {
        url += `&category=${categoryFilter}`;
      }
      if (priorityFilter !== 'ALL') {
        url += `&priority=${priorityFilter}`;
      }

      const res = await api.get(url);
      setRecommendations(res.data.data || []);
    } catch (err) {
      console.error('Failed to load recommendations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  }, [categoryFilter, priorityFilter, showApplied]);

  const handleApply = async (id) => {
    try {
      await api.put(`/recommendations/${id}/apply`);
      fetchRecommendations();
    } catch (err) {
      console.error('Failed to apply recommendation:', err);
    }
  };

  const handleDismiss = async (id) => {
    try {
      await api.put(`/recommendations/${id}/dismiss`);
      fetchRecommendations();
    } catch (err) {
      console.error('Failed to dismiss recommendation:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            Agricultural Recommendation Engine
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Rule-based agronomic guidance calibrated with ICAR Soil Health Card, STCR, and FAO guidelines
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3 py-2 rounded-xl border border-slate-200 cursor-pointer shadow-2xs">
            <input
              type="checkbox"
              checked={showApplied}
              onChange={(e) => setShowApplied(e.target.checked)}
              className="rounded text-emerald-600 focus:ring-emerald-500"
            />
            <span>Show Applied History</span>
          </label>
        </div>
      </div>

      {/* Filter Tabs Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-slate-200 text-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <span className="font-bold text-slate-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" /> Category:
          </span>
          {['ALL', 'SOIL_IMPROVEMENT', 'NUTRIENT_MANAGEMENT', 'IRRIGATION_PLANNING'].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-colors ${
                categoryFilter === cat
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat === 'ALL' ? 'All Categories' : cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-400">Priority:</span>
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold text-slate-700"
          >
            <option value="ALL">All Priorities</option>
            <option value="URGENT">Urgent</option>
            <option value="HIGH">High</option>
            <option value="MEDIUM">Medium</option>
          </select>
        </div>
      </div>

      {/* Recommendations Feed */}
      {loading ? (
        <LoadingSpinner message="Evaluating agronomic rules against soil chemistry..." />
      ) : recommendations.length === 0 ? (
        <EmptyState
          icon={Lightbulb}
          title="No Pending Recommendations"
          description="Your plots are currently aligned with ICAR standard practices or all outstanding advisories have been applied."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {recommendations.map((rec) => (
            <RecommendationCard
              key={rec._id}
              recommendation={rec}
              onApply={handleApply}
              onDismiss={handleDismiss}
            />
          ))}
        </div>
      )}
    </div>
  );
}
