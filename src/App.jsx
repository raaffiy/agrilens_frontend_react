import { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';

const Module = lazy(() => import('./pages/Module'));
const ModuleDetails = lazy(() => import('./pages/ModuleDetails'));
const News = lazy(() => import('./pages/News'));
const NewsDetails = lazy(() => import('./pages/NewsDetails'));
const Forum = lazy(() => import('./pages/Forum'));
const Auth = lazy(() => import('./pages/Auth'));
const LensAI = lazy(() => import('./pages/LensAI'));
const Marketplace = lazy(() => import('./pages/Marketplace'));
const CartCheckout = lazy(() => import('./pages/CartCheckout'));

const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard.jsx'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers.jsx'));
const ContentManagement = lazy(() => import('./pages/admin/ContentManagement.jsx'));
const Profile = lazy(() => import('./pages/admin/Profile.jsx'));

const SellerDashboard = lazy(() => import('./pages/seller/SellerDashboard.jsx'));
const GreenhouseWorkspace = lazy(() => import('./pages/seller/GreenhouseWorkspace.jsx'));
const SellerProducts = lazy(() => import('./pages/seller/SellerProducts.jsx'));
const SellerOrders = lazy(() => import('./pages/seller/SellerOrders.jsx'));
const SellerProfile = lazy(() => import('./pages/seller/SellerProfile.jsx'));
const SellerVerification = lazy(() => import('./pages/seller/SellerVerification.jsx'));

const BuyerOrders = lazy(() => import('./pages/buyer/BuyerOrders.jsx'));
const BuyerProfile = lazy(() => import('./pages/buyer/BuyerProfile.jsx'));

const RouteFallback = () => (
  <div className="min-h-[60vh] flex items-center justify-center p-6">
    <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-white/85 backdrop-blur-md border border-[#E7ECE7] shadow-sm text-sm font-semibold text-[#246B45]">
      <span className="w-4 h-4 rounded-full border-2 border-[#246B45] border-t-transparent animate-spin" />
      Memuat halaman...
    </div>
  </div>
);

const PublicLayout = () => (
  <div className="min-h-screen flex flex-col">
    <Navbar />
    <main className="flex-grow">
      <Suspense fallback={<RouteFallback />}>
        <Outlet />
      </Suspense>
    </main>
    <Footer />
  </div>
);

function App() {
  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/module" element={<Module />} />
          <Route path="/module/:id" element={<ModuleDetails />} />
          <Route path="/news" element={<News />} />
          <Route path="/news/:id" element={<NewsDetails />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/auth" element={<Auth />} />
          <Route path="/lens-ai" element={<LensAI />} />
          <Route path="/marketplace" element={<Marketplace />} />
          <Route path="/cart" element={<CartCheckout />} />
          <Route path="/checkout" element={<CartCheckout />} />
        </Route>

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

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

export default App;
