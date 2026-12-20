import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './index.css';
import { AppProvider } from './context/AppContext.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import App from './App.jsx';

import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import AdminUsers from './pages/admin/AdminUsers.jsx';
import ContentManagement from './pages/admin/ContentManagement.jsx';
import Profile from './pages/admin/Profile.jsx';

import SellerDashboard from './pages/seller/SellerDashboard.jsx';
import GreenhouseWorkspace from './pages/seller/GreenhouseWorkspace.jsx';
import SellerProducts from './pages/seller/SellerProducts.jsx';
import SellerOrders from './pages/seller/SellerOrders.jsx';
import SellerProfile from './pages/seller/SellerProfile.jsx';
import SellerVerification from './pages/seller/SellerVerification.jsx';

import BuyerOrders from './pages/buyer/BuyerOrders.jsx';
import BuyerProfile from './pages/buyer/BuyerProfile.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/*" element={<App />} />

          {/* Admin Routes */}
          <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="/admin/dashboard" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminUsers /></ProtectedRoute>} />
          <Route path="/admin/konten" element={<ProtectedRoute allowedRoles={['admin']}><ContentManagement /></ProtectedRoute>} />
          <Route path="/admin/profile" element={<ProtectedRoute allowedRoles={['admin']}><Profile /></ProtectedRoute>} />

          {/* Seller Verification & Dashboard Routes */}
          <Route path="/seller" element={<Navigate to="/seller/dashboard" replace />} />
          <Route
            path="/seller/verification"
            element={
              <ProtectedRoute allowedRoles={['seller']} requireVerifiedSeller={false}>
                <SellerVerification />
              </ProtectedRoute>
            }
          />
          <Route path="/seller/dashboard" element={<ProtectedRoute allowedRoles={['seller']}><SellerDashboard /></ProtectedRoute>} />
          <Route path="/seller/greenhouse" element={<ProtectedRoute allowedRoles={['seller']}><GreenhouseWorkspace /></ProtectedRoute>} />
          <Route path="/seller/store" element={<Navigate to="/seller/profile" replace />} />
          <Route path="/seller/products" element={<ProtectedRoute allowedRoles={['seller']}><SellerProducts /></ProtectedRoute>} />
          <Route path="/seller/orders" element={<ProtectedRoute allowedRoles={['seller']}><SellerOrders /></ProtectedRoute>} />
          <Route path="/seller/profile" element={<ProtectedRoute allowedRoles={['seller']}><SellerProfile /></ProtectedRoute>} />

          {/* Buyer Routes */}
          <Route path="/buyer" element={<Navigate to="/buyer/orders" replace />} />
          <Route path="/buyer/orders" element={<ProtectedRoute allowedRoles={['buyer']}><BuyerOrders /></ProtectedRoute>} />
          <Route path="/buyer/profile" element={<ProtectedRoute allowedRoles={['buyer']}><BuyerProfile /></ProtectedRoute>} />
        </Routes>
      </Router>
    </AppProvider>
  </StrictMode>,
);
