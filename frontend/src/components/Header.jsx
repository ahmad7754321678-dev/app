import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { ShoppingCart, Settings, Menu, X } from "lucide-react";
import { useState } from "react";

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="header" data-testid="header">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3" data-testid="header-logo">
          <div className="w-12 h-12 border-2 border-primary-custom rounded-lg flex items-center justify-center">
            <span className="text-xl font-bold text-primary-custom" style={{ fontFamily: 'Tajawal' }}>ف</span>
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-primary-custom" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              محلات الفوتيان التجارية
            </h1>
            <p className="text-xs text-gray-500">إلكترونيات - مواد بناء - كهربائيات</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-gray-700 hover:text-primary-custom transition-colors font-medium" data-testid="nav-home">
            الرئيسية
          </Link>
          <Link to="/products" className="text-gray-700 hover:text-primary-custom transition-colors font-medium" data-testid="nav-products">
            المنتجات
          </Link>
          <Link to="/category/electronics" className="text-gray-700 hover:text-primary-custom transition-colors font-medium" data-testid="nav-electronics">
            إلكترونيات
          </Link>
          <Link to="/category/building_materials" className="text-gray-700 hover:text-primary-custom transition-colors font-medium" data-testid="nav-building">
            مواد بناء
          </Link>
          <Link to="/category/electricals" className="text-gray-700 hover:text-primary-custom transition-colors font-medium" data-testid="nav-electricals">
            كهربائيات
          </Link>
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button variant="outline" size="icon" className="border-gray-300">
            <ShoppingCart className="w-5 h-5 text-gray-600" />
          </Button>
          
          {user ? (
            <Link to="/dashboard">
              <Button variant="outline" size="icon" className="border-gray-300" data-testid="dashboard-btn">
                <Settings className="w-5 h-5 text-gray-600" />
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button variant="outline" size="icon" className="border-gray-300" data-testid="login-btn">
                <Settings className="w-5 h-5 text-gray-600" />
              </Button>
            </Link>
          )}

          {/* Mobile menu button */}
          <Button 
            variant="ghost" 
            size="icon" 
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="md:hidden px-6 pb-4 border-t border-gray-100 pt-4 bg-white">
          <div className="flex flex-col gap-3">
            <Link to="/" className="text-gray-700 hover:text-primary-custom py-2" onClick={() => setMobileMenuOpen(false)}>
              الرئيسية
            </Link>
            <Link to="/products" className="text-gray-700 hover:text-primary-custom py-2" onClick={() => setMobileMenuOpen(false)}>
              المنتجات
            </Link>
            <Link to="/category/electronics" className="text-gray-700 hover:text-primary-custom py-2" onClick={() => setMobileMenuOpen(false)}>
              إلكترونيات
            </Link>
            <Link to="/category/building_materials" className="text-gray-700 hover:text-primary-custom py-2" onClick={() => setMobileMenuOpen(false)}>
              مواد بناء
            </Link>
            <Link to="/category/electricals" className="text-gray-700 hover:text-primary-custom py-2" onClick={() => setMobileMenuOpen(false)}>
              كهربائيات
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
