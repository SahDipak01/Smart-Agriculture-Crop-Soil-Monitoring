import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  MapPin,
  FlaskConical,
  Wheat,
  Droplets,
  Sparkles,
  HeartPulse,
  Lightbulb,
  CloudSun,
  FileSpreadsheet,
  UserCheck,
  BookOpen,
  ClipboardList,
  Users,
  ShieldCheck,
  MessageSquare,
  Layers,
  TrendingUp,
  QrCode,
  ShieldAlert,
  FileText,
  Landmark,
  X
} from 'lucide-react';

export default function Sidebar({ isOpen, onClose }) {
  const { isFarmer, isOfficer, isAdmin } = useAuth();

  const farmerNav = [
    { to: '/farmer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/farmer/digital-twin', label: 'Farm Digital Twin', icon: Layers },
    { to: '/farmer/market-economics', label: 'Mandi & Economics', icon: TrendingUp },
    { to: '/farmer/farms', label: 'Farms & Plots', icon: MapPin },
    { to: '/farmer/soil-tests', label: 'Soil Health Tests', icon: FlaskConical },
    { to: '/farmer/crops', label: 'Crops & Cycles', icon: Wheat },
    { to: '/farmer/suitability', label: 'Crop Suitability Matrix', icon: Sparkles },
    { to: '/farmer/harvest-batches', label: 'Produce Passports & QR', icon: QrCode },
    { to: '/farmer/irrigation', label: 'Irrigation Tracker', icon: Droplets },
    { to: '/farmer/fertilizer', label: 'Fertilizers & Nutrients', icon: Sparkles },
    { to: '/farmer/health', label: 'Crop Health Logs', icon: HeartPulse },
    { to: '/farmer/recommendations', label: 'Advisories & Rules', icon: Lightbulb },
    { to: '/farmer/weather', label: 'Weather Forecast', icon: CloudSun },
    { to: '/farmer/reports', label: 'Reports & Export', icon: FileSpreadsheet },
    { to: '/farmer/schemes', label: 'Government Schemes', icon: Landmark },
    { to: '/officer/regional-heatmap', label: 'Regional Heatmap', icon: ShieldAlert },
    { to: '/farmer/service-requests', label: 'Service Requests', icon: FileText },
    { to: '/officer/consultations', label: 'Officer Advisory', icon: MessageSquare }
  ];

  const officerNav = [
    { to: '/officer/dashboard', label: 'Officer Dashboard', icon: LayoutDashboard },
    { to: '/officer/regional-heatmap', label: 'Regional Problem Heatmap', icon: ShieldAlert },
    { to: '/farmer/service-requests', label: 'Service Tickets', icon: FileText },
    { to: '/officer/farms', label: 'Assigned Farms', icon: MapPin },
    { to: '/officer/soil-reviews', label: 'Review Soil Tests', icon: FlaskConical },
    { to: '/officer/health-reviews', label: 'Diagnose Crop Issues', icon: HeartPulse },
    { to: '/officer/consultations', label: 'Farmer Consultations', icon: MessageSquare }
  ];

  const adminNav = [
    { to: '/admin/dashboard', label: 'Admin Command Center', icon: LayoutDashboard },
    { to: '/admin/users', label: 'User Directory', icon: Users },
    { to: '/admin/officers', label: 'Officer Approvals', icon: UserCheck },
    { to: '/admin/standards', label: 'Agricultural Standards', icon: BookOpen },
    { to: '/admin/audit-logs', label: 'System Audit Logs', icon: ClipboardList }
  ];

  let activeNav = farmerNav;
  if (isAdmin) activeNav = adminNav;
  else if (isOfficer) activeNav = officerNav;

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm lg:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } flex flex-col justify-between overflow-y-auto`}
      >
        <div className="p-4 space-y-1">
          <div className="flex items-center justify-between px-3 py-1 lg:hidden">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {isAdmin ? 'Administration' : isOfficer ? 'Extension Workspace' : 'Farming Navigation'}
            </span>
            <button
              onClick={onClose}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="hidden lg:block px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
            {isAdmin ? 'Administration' : isOfficer ? 'Extension Workspace' : 'Farming Navigation'}
          </p>

          {activeNav.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 font-bold shadow-xs border border-emerald-100'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Footer info badge */}
        <div className="p-4 m-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-[11px]">
          <div className="flex items-center gap-1.5 font-bold text-slate-700">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>ICAR Calibrated Engine</span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
            Soil Health Card Scheme & STCR Fertilizer Guidelines 2026.
          </p>
        </div>
      </aside>
    </>
  );
}
