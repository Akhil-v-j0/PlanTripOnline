import { Navigate, useLocation } from 'react-router-dom';

const ProtectedRoute = ({ children, adminOnly = false, userOnly = false }) => {
  const location  = useLocation();
  const token     = localStorage.getItem('token');
  const userRole  = localStorage.getItem('userRole');  
  const userEmail = localStorage.getItem('userEmail');

  
  const isAdmin = userRole === 'admin' || userEmail === 'admin@plantriponline.com';

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (adminOnly && !isAdmin) {
    
    return <Navigate to="/user-dashboard" replace />;
  }

  if (userOnly && isAdmin) {
    
    return <Navigate to="/admin-dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
