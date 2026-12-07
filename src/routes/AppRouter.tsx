import { lazy, Suspense, useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { PublicLayout } from '../components/layout/PublicLayout';
import { AuthLayout } from '../components/layout/AuthLayout';
import { DashboardLayout } from '../components/layout/DashboardLayout';

// Route-based lazy loading for performance
const LandingPage = lazy(() => import('../pages/public/LandingPage').then((m) => ({ default: m.LandingPage })));
const PlatformPage = lazy(() => import('../pages/public/PlatformPage').then((m) => ({ default: m.PlatformPage })));
const SolutionsIndexPage = lazy(() => import('../pages/public/SolutionsPages').then((m) => ({ default: m.SolutionsIndexPage })));
const SolutionDetailPage = lazy(() => import('../pages/public/SolutionsPages').then((m) => ({ default: m.SolutionDetailPage })));
const IndustriesIndexPage = lazy(() => import('../pages/public/IndustriesPages').then((m) => ({ default: m.IndustriesIndexPage })));
const IndustryDetailPage = lazy(() => import('../pages/public/IndustriesPages').then((m) => ({ default: m.IndustryDetailPage })));
const PublicTrackPage = lazy(() => import('../pages/public/PublicTrackPage').then((m) => ({ default: m.PublicTrackPage })));
const PublicNetworkPage = lazy(() => import('../pages/public/PublicNetworkPage').then((m) => ({ default: m.PublicNetworkPage })));
const PricingPage = lazy(() => import('../pages/public/PricingPage').then((m) => ({ default: m.PricingPage })));
const AboutPage = lazy(() => import('../pages/public/AboutAndContactPages').then((m) => ({ default: m.AboutPage })));
const ContactPage = lazy(() => import('../pages/public/AboutAndContactPages').then((m) => ({ default: m.ContactPage })));
const RequestDemoPage = lazy(() => import('../pages/public/AboutAndContactPages').then((m) => ({ default: m.RequestDemoPage })));
const ResourcesIndexPage = lazy(() => import('../pages/public/ResourcesAndHelpPages').then((m) => ({ default: m.ResourcesIndexPage })));
const ResourceDetailPage = lazy(() => import('../pages/public/ResourcesAndHelpPages').then((m) => ({ default: m.ResourceDetailPage })));
const HelpCenterPage = lazy(() => import('../pages/public/ResourcesAndHelpPages').then((m) => ({ default: m.HelpCenterPage })));
const PrivacyPage = lazy(() => import('../pages/public/LegalAndSystemPages').then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import('../pages/public/LegalAndSystemPages').then((m) => ({ default: m.TermsPage })));
const AccessibilityPage = lazy(() => import('../pages/public/LegalAndSystemPages').then((m) => ({ default: m.AccessibilityPage })));
const SystemStatusPage = lazy(() => import('../pages/public/LegalAndSystemPages').then((m) => ({ default: m.SystemStatusPage })));
const MaintenancePage = lazy(() => import('../pages/public/LegalAndSystemPages').then((m) => ({ default: m.MaintenancePage })));
const NotFoundPage = lazy(() => import('../pages/public/LegalAndSystemPages').then((m) => ({ default: m.NotFoundPage })));

const LoginPage = lazy(() => import('../pages/auth/AuthPages').then((m) => ({ default: m.LoginPage })));
const RegisterPage = lazy(() => import('../pages/auth/AuthPages').then((m) => ({ default: m.RegisterPage })));
const ForgotPasswordPage = lazy(() => import('../pages/auth/AuthPages').then((m) => ({ default: m.ForgotPasswordPage })));
const ResetPasswordPage = lazy(() => import('../pages/auth/AuthPages').then((m) => ({ default: m.ResetPasswordPage })));
const VerifyEmailPage = lazy(() => import('../pages/auth/AuthPages').then((m) => ({ default: m.VerifyEmailPage })));

const CommandCenterPage = lazy(() => import('../features/dashboard/CommandCenterPage').then((m) => ({ default: m.CommandCenterPage })));
const GlobalTrackingPage = lazy(() => import('../features/shipments/GlobalTrackingPage').then((m) => ({ default: m.GlobalTrackingPage })));
const ShipmentManagementPage = lazy(() => import('../features/shipments/ShipmentManagementPage').then((m) => ({ default: m.ShipmentManagementPage })));
const FleetManagementPage = lazy(() => import('../features/fleet/FleetManagementPage').then((m) => ({ default: m.FleetManagementPage })));
const WarehouseManagementPage = lazy(() => import('../features/warehouses/WarehouseManagementPage').then((m) => ({ default: m.WarehouseManagementPage })));
const InventoryManagementPage = lazy(() => import('../features/inventory/InventoryManagementPage').then((m) => ({ default: m.InventoryManagementPage })));
const OrdersFulfillmentPage = lazy(() => import('../features/orders/OrdersFulfillmentPage').then((m) => ({ default: m.OrdersFulfillmentPage })));
const RouteOptimizationPage = lazy(() => import('../features/routes/RouteOptimizationPage').then((m) => ({ default: m.RouteOptimizationPage })));
const SupplyChainNetworkPage = lazy(() => import('../features/network/SupplyChainNetworkPage').then((m) => ({ default: m.SupplyChainNetworkPage })));
const SuppliersProcurementPage = lazy(() => import('../features/suppliers/SuppliersProcurementPage').then((m) => ({ default: m.SuppliersProcurementPage })));
const AnalyticsReportingPage = lazy(() => import('../features/analytics/AnalyticsReportingPage').then((m) => ({ default: m.AnalyticsReportingPage })));
const RiskMonitoringPage = lazy(() => import('../features/risks/RiskMonitoringPage').then((m) => ({ default: m.RiskMonitoringPage })));
const AtlasIntelligencePage = lazy(() => import('../features/intelligence/AtlasIntelligencePage').then((m) => ({ default: m.AtlasIntelligencePage })));
const NotificationsPage = lazy(() => import('../features/notifications/NotificationsPage').then((m) => ({ default: m.NotificationsPage })));
const SettingsProfilePage = lazy(() => import('../features/settings/SettingsProfilePage').then((m) => ({ default: m.SettingsProfilePage })));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function RouteFallback() {
  return (
    <div className="p-8 space-y-4 max-w-[1360px] mx-auto animate-pulse">
      <div className="h-6 w-48 rounded bg-[var(--bg-secondary)]" />
      <div className="h-44 w-full rounded bg-[var(--bg-secondary)]" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="h-32 rounded bg-[var(--bg-secondary)]" />
        <div className="h-32 rounded bg-[var(--bg-secondary)]" />
        <div className="h-32 rounded bg-[var(--bg-secondary)]" />
      </div>
    </div>
  );
}

export function AppRouter() {
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          {/* Complete Corporate Public Website */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
            <Route path="/platform" element={<PlatformPage />} />
            <Route path="/solutions" element={<SolutionsIndexPage />} />
            <Route path="/solutions/:slug" element={<SolutionDetailPage />} />
            <Route path="/industries" element={<IndustriesIndexPage />} />
            <Route path="/industries/:slug" element={<IndustryDetailPage />} />
            <Route path="/network" element={<PublicNetworkPage />} />
            <Route path="/track" element={<PublicTrackPage />} />
            <Route path="/pricing" element={<PricingPage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/resources" element={<ResourcesIndexPage />} />
            <Route path="/resources/:slug" element={<ResourceDetailPage />} />
            <Route path="/help" element={<HelpCenterPage />} />
            <Route path="/request-demo" element={<RequestDemoPage />} />
            <Route path="/privacy" element={<PrivacyPage />} />
            <Route path="/terms" element={<TermsPage />} />
            <Route path="/accessibility" element={<AccessibilityPage />} />
            <Route path="/status" element={<SystemStatusPage />} />
            <Route path="/maintenance" element={<MaintenancePage />} />
          </Route>

          {/* Authentication Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/verify-email" element={<VerifyEmailPage />} />
          </Route>

          {/* Authenticated Operations Workspace */}
          <Route path="/app" element={<DashboardLayout />}>
            <Route index element={<CommandCenterPage />} />
            <Route path="tracking" element={<GlobalTrackingPage />} />
            <Route path="shipments" element={<ShipmentManagementPage />} />
            <Route path="fleet" element={<FleetManagementPage />} />
            <Route path="warehouses" element={<WarehouseManagementPage />} />
            <Route path="inventory" element={<InventoryManagementPage />} />
            <Route path="orders" element={<OrdersFulfillmentPage />} />
            <Route path="routes" element={<RouteOptimizationPage />} />
            <Route path="network" element={<SupplyChainNetworkPage />} />
            <Route path="suppliers" element={<SuppliersProcurementPage />} />
            <Route path="analytics" element={<AnalyticsReportingPage />} />
            <Route path="risks" element={<RiskMonitoringPage />} />
            <Route path="intelligence" element={<AtlasIntelligencePage />} />
            <Route path="notifications" element={<NotificationsPage />} />
            <Route path="settings" element={<SettingsProfilePage />} />
          </Route>

          {/* Fallback 404 */}
          <Route element={<PublicLayout />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </>
  );
}
