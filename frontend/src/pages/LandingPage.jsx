import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sprout,
  ShieldCheck,
  FlaskConical,
  Wheat,
  Droplets,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Users,
  Compass,
  BarChart3
} from 'lucide-react';

export default function LandingPage() {
  const problems = [
    { title: 'Soil Fertility Blindness', desc: 'Farmers apply fertilizers without knowing existing pH, organic carbon, or nutrient reserves.' },
    { title: 'Over-Fertilization & Acidity', desc: 'Excess Nitrogen causes soil degradation, while micro-nutrients (Zinc, Sulfur) remain deficient.' },
    { title: 'Uncalibrated Irrigation', desc: 'Over-watering or water stress during critical growth stages reduces yield by up to 35%.' },
    { title: 'Unorganized Farm Records', desc: 'Lack of organized records makes tracking soil improvement and yield trends impossible over time.' }
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation */}
      <nav className="bg-white/80 backdrop-blur border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-700 flex items-center justify-center text-white shadow-md shadow-emerald-600/20">
              <Sprout className="w-6 h-6" />
            </div>
            <div>
              <span className="font-extrabold text-lg text-slate-900 tracking-tight block leading-none">
                Agri<span className="text-emerald-600">Smart</span>
              </span>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase block mt-0.5">
                Crop & Soil Monitoring Platform
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="text-xs lg:text-sm font-bold text-slate-700 hover:text-emerald-600 px-3 py-2 transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-xs lg:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl shadow-xs transition-all flex items-center gap-1.5"
            >
              Farmer Register <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 bg-gradient-to-b from-white to-slate-50 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold mb-6">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Calibrated with ICAR Soil Health & STCR Agronomic Standards
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            Scientific Agriculture for <span className="text-emerald-600">Healthier Soils</span> and Higher Yields
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            A centralized agricultural monitoring system empowering farmers, certified agricultural extension officers, and administrators with laboratory soil diagnostics, calibrated fertilizer schedules, and agrometeorological insights.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto px-6 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-sm rounded-xl shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
            >
              Register Your Farm <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-sm rounded-xl border border-slate-300 shadow-xs transition-all flex items-center justify-center gap-2"
            >
              Explore Portal (Demo Sign-in)
            </Link>
          </div>
        </div>
      </section>

      {/* Real-World Problems Solved */}
      <section className="py-16 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
            Solving Real-World Agricultural Bottlenecks
          </h2>
          <p className="mt-2 text-xs lg:text-sm text-slate-500">
            Engineered with agronomic precision to eliminate guess-work in farming operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {problems.map((p, idx) => (
            <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold text-sm mb-4 border border-emerald-100">
                0{idx + 1}
              </div>
              <h3 className="font-bold text-base text-slate-900 mb-2">{p.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{p.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Role Workflows */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl lg:text-3xl font-black text-slate-900 tracking-tight">
              Integrated Multi-Stakeholder Platform
            </h2>
            <p className="mt-2 text-xs lg:text-sm text-slate-500">
              Dedicated interfaces tailored for farmers, extension officers, and administrators.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <Sprout className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">Farmers</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Manage multiple plots & GIS coordinates</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Record laboratory soil tests & ratings</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Track STCR calibrated fertilizer schedules</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Real-time irrigation and agrometeorology</li>
              </ul>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">Agricultural Officers</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> Review & certify farmer soil tests</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> Diagnose reported crop symptoms</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> Provide actionable consultation advice</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" /> Monitor district-level agronomic health</li>
              </ul>
            </div>

            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200">
              <div className="w-12 h-12 rounded-xl bg-purple-600 text-white flex items-center justify-center mb-4 shadow-sm">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">Administrators</h3>
              <ul className="space-y-2 text-xs text-slate-600">
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" /> Approve officer credentials & assignments</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" /> Maintain ICAR crop & fertilizer standards</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" /> Platform-wide analytics & land monitored</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-purple-600 shrink-0" /> Immutable audit logging & compliance</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
          <div className="flex items-center justify-center gap-2 text-white font-extrabold text-lg">
            <Sprout className="w-5 h-5 text-emerald-400" /> AgriSmart Platform
          </div>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Production MERN Stack agricultural technology architecture for farmers, agronomists, and administrators.
          </p>
          <p className="text-xs text-slate-600">
            © 2026 Smart Agriculture Crop & Soil Monitoring System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
