import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { 
  LayoutDashboard, MapPin, Wheat, CloudSun, 
  Lightbulb, ShieldCheck, Users, MessageSquare 
} from 'lucide-react';

export default function BottomNav() {
  const { isFarmer, isOfficer, isAdmin } = useAuth();

  const farmerNav = [
    { to: '/farmer/dashboard', label: 'Home', icon: LayoutDashboard },
    { to: '/farmer/farms', label: 'Farms', icon: MapPin },
    { to: '/farmer/crops', label: 'Crops', icon: Wheat },
    { to: '/farmer/weather', label: 'Weather', icon: CloudSun },
    { to: '/farmer/recommendations', label: 'Advisories', icon: Lightbulb }
  ];

  const officerNav = [
    { to: '/officer/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/officer/farms', label: 'Holdings', icon: MapPin },
    { to: '/officer/soil-reviews', label: 'Soil Cards', icon: ShieldCheck },
    { to: '/officer/consultations', label: 'Consults', icon: MessageSquare }
  ];

  const adminNav = [
    { to: '/admin/dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/officers', label: 'Approvals', icon: ShieldCheck },
    { to: '/admin/audit-logs', label: 'Audit', icon: Lightbulb }
  ];

  let activeNav = farmerNav;
  if (isAdmin) activeNav = adminNav;
  else if (isOfficer) activeNav = officerNav;

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur border-t border-slate-200 shadow-lg safe-bottom">
      <div className="flex items-center justify-around h-16 px-1">
        {activeNav.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center flex-1 h-full min-h-[48px] py-1 transition-all select-none ${
                  isActive
                    ? 'text-emerald-700 font-extrabold'
                    : 'text-slate-500 hover:text-slate-900 font-medium'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-emerald-100 text-emerald-800 scale-105' : ''}`}>
                    <Icon className="w-5 h-5 shrink-0" />
                  </div>
                  <span className="text-[10px] mt-0.5 tracking-tight">{item.label}</span>
                </>
              )}
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}