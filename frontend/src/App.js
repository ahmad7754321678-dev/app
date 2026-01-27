import { useEffect, useState } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";

// Pages
import HomePage from "@/pages/HomePage";
import CategoryPage from "@/pages/CategoryPage";
import ProductPage from "@/pages/ProductPage";
import LoginPage from "@/pages/LoginPage";
import DashboardPage from "@/pages/DashboardPage";
import ProductsManagement from "@/pages/ProductsManagement";
import UsersManagement from "@/pages/UsersManagement";
import CategoriesManagement from "@/pages/CategoriesManagement";

// Components
import WelcomeModal from "@/components/WelcomeModal";

// Context
import { AuthProvider, useAuth } from "@/context/AuthContext";

// Protected Route Component
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();
  
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  
  return children;
};

function AppContent() {
  const [showWelcome, setShowWelcome] = useState(false);
  const location = useLocation();
  
  useEffect(() => {
    // Only show welcome on homepage
    if (location.pathname === '/') {
      const hasSeenWelcome = localStorage.getItem('alfotyan_welcome_seen');
      if (!hasSeenWelcome) {
        setShowWelcome(true);
      }
    } else {
      setShowWelcome(false);
    }
  }, [location.pathname]);
  
  const handleCloseWelcome = () => {
    localStorage.setItem('alfotyan_welcome_seen', 'true');
    setShowWelcome(false);
  };
  
  return (
    <div className="app-container">
      {showWelcome && <WelcomeModal onClose={handleCloseWelcome} />}
      <Toaster position="top-center" richColors />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/category/:categoryId" element={<CategoryPage />} />
        <Route path="/product/:productId" element={<ProductPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute allowedRoles={['admin', 'employee', 'viewer']}>
              <DashboardPage />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/dashboard/products" 
          element={
            <ProtectedRoute allowedRoles={['admin', 'employee']}>
              <ProductsManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/dashboard/categories" 
          element={
            <ProtectedRoute allowedRoles={['admin', 'employee']}>
              <CategoriesManagement />
            </ProtectedRoute>
          } 
        />
        <Route 
          path="/dashboard/users" 
          element={
            <ProtectedRoute allowedRoles={['admin']}>
              <UsersManagement />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
