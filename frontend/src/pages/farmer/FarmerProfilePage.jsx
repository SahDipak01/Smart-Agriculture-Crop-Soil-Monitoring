import React, { useState, useEffect } from 'react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import AlertBanner from '../../components/common/AlertBanner';
import { User, Phone, MapPin, Award, CheckCircle2 } from 'lucide-react';

export default function FarmerProfilePage() {
  const { user, profile, setUser, setProfile } = useAuth();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    state: profile?.state || 'Punjab',
    district: profile?.district || '',
    village: profile?.village || '',
    pincode: profile?.pincode || '',
    experienceYears: profile?.experienceYears || 5,
    primaryFarmingType: profile?.primaryFarmingType || 'CONVENTIONAL',
    preferredAreaUnit: profile?.preferredAreaUnit || 'ACRES'
  });
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null);

  useEffect(() => {
    if (user && profile) {
      setFormData({
        name: user.name || '',
        phone: user.phone || '',
        state: profile.state || 'Punjab',
        district: profile.district || '',
        village: profile.village || '',
        pincode: profile.pincode || '',
        experienceYears: profile.experienceYears || 5,
        primaryFarmingType: profile.primaryFarmingType || 'CONVENTIONAL',
        preferredAreaUnit: profile.preferredAreaUnit || 'ACRES'
      });
    }
  }, [user, profile]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatusMessage(null);
    try {
      const res = await api.put('/auth/profile', formData);
      setUser(res.data.data.user);
      setProfile(res.data.data.profile);
      setStatusMessage({ type: 'success', text: 'Farmer profile updated successfully.' });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update profile.'
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          Farmer Agricultural Profile
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Manage your contact credentials, regional location, and preferred measurement units
        </p>
      </div>

      {statusMessage && (
        <AlertBanner
          type={statusMessage.type}
          message={statusMessage.text}
          onDismiss={() => setStatusMessage(null)}
        />
      )}

      <Card title="Personal & Farming Profile Details">
        <form onSubmit={handleUpdate} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Full Name
              </label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Phone Number
              </label>
              <input
                type="tel"
                name="phone"
                required
                value={formData.phone}
                onChange={handleChange}
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                State
              </label>
              <input
                type="text"
                name="state"
                required
                value={formData.state}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                District
              </label>
              <input
                type="text"
                name="district"
                required
                value={formData.district}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Village / Town
              </label>
              <input
                type="text"
                name="village"
                value={formData.village}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Farming Experience (Years)
              </label>
              <input
                type="number"
                name="experienceYears"
                min={0}
                value={formData.experienceYears}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Primary Farming Type
              </label>
              <select
                name="primaryFarmingType"
                value={formData.primaryFarmingType}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              >
                <option value="CONVENTIONAL">Conventional</option>
                <option value="ORGANIC">Certified Organic</option>
                <option value="MIXED">Mixed Agriculture</option>
                <option value="HORTICULTURE">Horticulture</option>
                <option value="CASH_CROPS">Cash Crops</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wide mb-1">
                Preferred Area Unit
              </label>
              <select
                name="preferredAreaUnit"
                value={formData.preferredAreaUnit}
                onChange={handleChange}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
              >
                <option value="ACRES">Acres (Standard)</option>
                <option value="HECTARES">Hectares (SI Unit)</option>
                <option value="BIGHA">Bigha</option>
                <option value="GUNTHA">Guntha</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end border-t border-slate-100">
            <Button type="submit" loading={loading}>
              Save Profile Changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
