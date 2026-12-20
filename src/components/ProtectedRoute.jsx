import { Navigate } from 'react-router-dom';
import { useApp } from '../context/useApp';

const ProtectedRoute = ({ allowedRoles = [], requireVerifiedSeller = true, children }) => {
  const { user, token } = useApp();

  if (!user || !token) {
    return <Navigate to="/auth" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    const fallback =
      user.role === 'admin'
        ? '/admin/dashboard'
        : user.role === 'seller'
          ? user.seller_profile?.verification_status === 'approved'
            ? '/seller/dashboard'
            : '/seller/verification'
          : '/buyer/orders';
    return <Navigate to={fallback} replace />;
  }

  if (
    user.role === 'seller' &&
    requireVerifiedSeller &&
    user.seller_profile?.verification_status !== 'approved'
  ) {
    return <Navigate to="/seller/verification" replace />;
  }

  return children;
};

export default ProtectedRoute;
