import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Common Layout & Nav
import Navbar from './components/common/Navbar';
import Sidebar from './components/common/Sidebar';
import BottomNav from './components/common/BottomNav';
import QuickAddFAB from './components/common/QuickAddFAB';
import VoiceFarmCopilot from './components/copilot/VoiceFarmCopilot';
import LoadingSpinner from './components/common/LoadingSpinner';

// Public Pages
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import OfficerRegisterPage from './pages/auth/OfficerRegisterPage';

// Farmer Pages
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import FarmsPage from './pages/farmer/FarmsPage';
import FarmDetailPage from './pages/farmer/FarmDetailPage';
import SoilTestsPage from './pages/farmer/SoilTestsPage';
import SoilTestDetailPage from './pages/farmer/SoilTestDetailPage';
import CropsPage from './pages/farmer/CropsPage';
import IrrigationPage from './pages/farmer/IrrigationPage';
import FertilizerPage from './pages/farmer/FertilizerPage';
import CropHealthPage from './pages/farmer/CropHealthPage';
import RecommendationsPage from './pages/farmer/RecommendationsPage';
import WeatherPage from './pages/farmer/WeatherPage';
import ReportsPage from './pages/farmer/ReportsPage';
import FarmerProfilePage from './pages/farmer/FarmerProfilePage';
import DigitalTwinPage from './pages/farmer/DigitalTwinPage';
import MarketEconomicsPage from './pages/farmer/MarketEconomicsPage';
import HarvestBatchesPage from './pages/farmer/HarvestBatchesPage';
import CropSuitabilityPage from './pages/farmer/CropSuitabilityPage';
import ProducePassportPage from './pages/public/ProducePassportPage';
import ServiceRequestsPage from './pages/farmer/ServiceRequestsPage';
import GovernmentSchemesPage from './pages/farmer/GovernmentSchemesPage';

// Officer Pages
import OfficerDashboard from './pages/officer/OfficerDashboard';
import AssignedFarmsPage from './pages/officer/AssignedFarmsPage';
import ReviewSoilTestsPage from './pages/officer/ReviewSoilTestsPage';
import ReviewCropHealthPage from './pages/officer/ReviewCropHealthPage';
import ConsultationHistoryPage from './pages/officer/ConsultationHistoryPage';
import RegionalHeatmapPage from './pages/officer/RegionalHeatmapPage';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagementPage from './pages/admin/UserManagementPage';
import OfficerApprovalPage from './pages/admin/OfficerApprovalPage';
import AgriculturalStandardsPage from './pages/admin/AgriculturalStandardsPage';
import AuditLogsPage from './pages/admin/AuditLogsPage';

// Authenticated Layout Wrapper
const DashboardLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const { isFarmer } = useAuth();

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Offline Alert Banner */}
      {!isOnline && (
        <div className="bg-amber-500 text-slate-950 font-bold px-4 py-2 text-center text-xs flex items-center justify-center gap-2 sticky top-0 z-50 shadow-md">
          <span>📶 Working Offline • Your local farming logs are saved and will sync automatically when reconnected.</span>
        </div>
      )}

      <Navbar onMenuToggle={() => setSidebarOpen(prev => !prev)} />
      <div className="flex flex-1">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        <div className="flex-1 lg:pl-64 flex flex-col min-w-0 transition-all duration-200">
          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full transition-all duration-200 pb-24 lg:pb-10 min-w-0">
            {children}
          </main>
        </div>
      </div>

      {/* Floating Action Button for Quick Activity Logging (Farmer Only) */}
      {isFarmer && <QuickAddFAB />}

      {/* Multilingual Vernacular Voice Farm Copilot (Available across all screens) */}
      <VoiceFarmCopilot />

      {/* Mobile Sticky Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

// Route Guard Component
const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <LoadingSpinner size="lg" text="Verifying session credentials..." />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Redirect according to user role
    if (user.role === 'ADMIN') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'AGRICULTURAL_OFFICER') return <Navigate to="/officer/dashboard" replace />;
    return <Navigate to="/farmer/dashboard" replace />;
  }

  return <DashboardLayout>{children}</DashboardLayout>;
};

function App() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/register/officer" element={<OfficerRegisterPage />} />
      <Route path="/passport/:slug" element={<ProducePassportPage />} />

      {/* Farmer Module */}
      <Route
        path="/farmer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <FarmerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/farms"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <FarmsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/farms/:id"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <FarmDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/soil-tests"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <SoilTestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/soil-tests/:id"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <SoilTestDetailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/crops"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <CropsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/irrigation"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <IrrigationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/fertilizer"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <FertilizerPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/health"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <CropHealthPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/recommendations"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <RecommendationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/weather"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <WeatherPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/reports"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <ReportsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/profile"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <FarmerProfilePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/digital-twin"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <DigitalTwinPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/market-economics"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <MarketEconomicsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/suitability"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <CropSuitabilityPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/harvest-batches"
        element={
          <ProtectedRoute allowedRoles={['FARMER']}>
            <HarvestBatchesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/service-requests"
        element={
          <ProtectedRoute allowedRoles={['FARMER', 'AGRICULTURAL_OFFICER', 'ADMIN']}>
            <ServiceRequestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/farmer/schemes"
        element={
          <ProtectedRoute allowedRoles={['FARMER', 'AGRICULTURAL_OFFICER', 'ADMIN']}>
            <GovernmentSchemesPage />
          </ProtectedRoute>
        }
      />

      {/* Agricultural Officer Module */}
      <Route
        path="/officer/dashboard"
        element={
          <ProtectedRoute allowedRoles={['AGRICULTURAL_OFFICER', 'ADMIN']}>
            <OfficerDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/farms"
        element={
          <ProtectedRoute allowedRoles={['AGRICULTURAL_OFFICER', 'ADMIN']}>
            <AssignedFarmsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/soil-reviews"
        element={
          <ProtectedRoute allowedRoles={['AGRICULTURAL_OFFICER', 'ADMIN']}>
            <ReviewSoilTestsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/health-reviews"
        element={
          <ProtectedRoute allowedRoles={['AGRICULTURAL_OFFICER', 'ADMIN']}>
            <ReviewCropHealthPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/consultations"
        element={
          <ProtectedRoute allowedRoles={['AGRICULTURAL_OFFICER', 'FARMER', 'ADMIN']}>
            <ConsultationHistoryPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/officer/regional-heatmap"
        element={
          <ProtectedRoute allowedRoles={['AGRICULTURAL_OFFICER', 'FARMER', 'ADMIN']}>
            <RegionalHeatmapPage />
          </ProtectedRoute>
        }
      />

      {/* Administrator Module */}
      <Route
        path="/admin/dashboard"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <UserManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/officers"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <OfficerApprovalPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/officer-approvals"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <OfficerApprovalPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/standards"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AgriculturalStandardsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/admin/audit-logs"
        element={
          <ProtectedRoute allowedRoles={['ADMIN']}>
            <AuditLogsPage />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;