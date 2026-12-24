import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { WebsiteLayout } from './website/WebsiteLayout';
import { HomePage } from './website/HomePage';
import { ProductsPage } from './website/ProductsPage';
import { ProductDetailPage } from './website/ProductDetailPage';
import { BookingPage } from './website/BookingPage';
import { ContactPage } from './website/ContactPage';
import { FaqPage } from './website/FaqPage';
import { WarrantyInfoPage } from './website/WarrantyInfoPage';
import { ServiceInfoPage } from './website/ServiceInfoPage';
import { PolicyPage } from './website/PolicyPage';

import { AdminLoginPage } from './admin/AdminLoginPage';
import { AdminLayout } from './admin/AdminLayout';
import { DashboardPage } from './admin/DashboardPage';
import { ProductsAdminPage } from './admin/ProductsAdminPage';
import { EnquiriesAdminPage } from './admin/EnquiriesAdminPage';
import { BookingsAdminPage } from './admin/BookingsAdminPage';
import { CustomersAdminPage } from './admin/CustomersAdminPage';
import { WarrantyAdminPage } from './admin/WarrantyAdminPage';
import { StockAdminPage } from './admin/StockAdminPage';
import { ServiceAdminPage } from './admin/ServiceAdminPage';
import { PaymentsAdminPage } from './admin/PaymentsAdminPage';
import { CmsAdminPage } from './admin/CmsAdminPage';
import { ReportsAdminPage } from './admin/ReportsAdminPage';
import { SettingsAdminPage } from './admin/SettingsAdminPage';

import { CustomerAppShell } from './app/CustomerAppShell';
import { DemoHelpers } from './components/DemoHelpers';
import { ToastContainer } from './components/Toast';

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [pathname]);
  return null;
};

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        {/* Public Website */}
        <Route element={<WebsiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage defaultCategory="all" />} />
          <Route path="/scooters" element={<ProductsPage defaultCategory="scooter" />} />
          <Route path="/batteries" element={<ProductsPage defaultCategory="battery" />} />
          <Route path="/products/:slug" element={<ProductDetailPage />} />
          <Route path="/book/:slug" element={<BookingPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/warranty" element={<WarrantyInfoPage />} />
          <Route path="/service" element={<ServiceInfoPage />} />
          <Route path="/privacy" element={<PolicyPage slug="privacy" />} />
          <Route path="/terms" element={<PolicyPage slug="terms" />} />
          <Route path="/refund" element={<PolicyPage slug="refund" />} />
        </Route>

        {/* Admin Panel */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductsAdminPage />} />
          <Route path="enquiries" element={<EnquiriesAdminPage />} />
          <Route path="bookings" element={<BookingsAdminPage />} />
          <Route path="customers" element={<CustomersAdminPage />} />
          <Route path="warranty" element={<WarrantyAdminPage />} />
          <Route path="stock" element={<StockAdminPage />} />
          <Route path="service" element={<ServiceAdminPage />} />
          <Route path="payments" element={<PaymentsAdminPage />} />
          <Route path="cms" element={<CmsAdminPage />} />
          <Route path="reports" element={<ReportsAdminPage />} />
          <Route path="settings" element={<SettingsAdminPage />} />
        </Route>

        {/* Customer Mobile App Preview */}
        <Route path="/app" element={<CustomerAppShell />} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Persistent Demo Helpers & Toasts */}
      <DemoHelpers />
      <ToastContainer />
    </BrowserRouter>
  );
}
