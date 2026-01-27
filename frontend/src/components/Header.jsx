import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Phone, User, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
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
    <header className="fixed top-0 right-0 left-0 z-50 glass-dark" data-testid="header">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3" data-testid="header-logo">
          <div className="logo-f w-12 h-12 text-2xl font-english">
            F
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold text-white" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              محلات الفوتيان
            </h1>
            <p className="text-xs text-purple-400">للتجارة والتوكيلات</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-8">
          <Link to="/" className="text-gray-400 hover:text-white transition-colors font-medium" data-testid="nav-home">
            الرئيسية
          </Link>
          <Link to="/category/electronics" className="text-gray-400 hover:text-cyan-400 transition-colors font-medium" data-testid="nav-electronics">
            الإلكترونيات
          </Link>
          <Link to="/category/electricals" className="text-gray-400 hover:text-amber-400 transition-colors font-medium" data-testid="nav-electricals">
            الكهربائيات
          </Link>
          <Link to="/category/building_materials" className="text-gray-400 hover:text-purple-400 transition-colors font-medium" data-testid="nav-building">
            مواد البناء
          </Link>
        </nav>

        {/* Contact & Auth */}
        <div className="flex items-center gap-4">
          <a 
            href="tel:738222517" 
            className="hidden sm:flex items-center gap-2 text-sm bg-gradient-to-r from-purple-600/20 to-cyan-600/20 border border-purple-500/30 px-4 py-2 rounded-full hover:border-purple-500/60 transition-all"
            data-testid="contact-phone"
          >
            <Phone className="w-4 h-4 text-cyan-400" />
            <span dir="ltr" className="font-english text-white">738222517</span>
          </a>
          
          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/dashboard">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="hidden sm:flex border-purple-500/30 text-purple-400 hover:bg-purple-500/20 hover:text-white rounded-full"
                  data-testid="dashboard-btn"
                >
                  <LayoutDashboard className="w-4 h-4 ml-2" />
                  لوحة التحكم
                </Button>
              </Link>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-gray-400 hover:text-red-400 hover:bg-red-500/20 rounded-full"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button 
                size="sm" 
                className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white rounded-full"
                data-testid="login-btn"
              >
                <User className="w-4 h-4 ml-2" />
                <span className="hidden sm:inline">دخول</span>
              </Button>
            </Link>
          )}

          {/* Mobile menu button */}
          <Button 
            variant="ghost" 
            size="sm" 
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            data-testid="mobile-menu-btn"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <nav className="md:hidden px-6 pb-4 border-t border-white/10 pt-4">
          <div className="flex flex-col gap-3">
            <Link 
              to="/" 
              className="text-gray-300 hover:text-white transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              الرئيسية
            </Link>
            <Link 
              to="/category/electronics" 
              className="text-gray-300 hover:text-cyan-400 transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              الإلكترونيات
            </Link>
            <Link 
              to="/category/electricals" 
              className="text-gray-300 hover:text-amber-400 transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              الكهربائيات
            </Link>
            <Link 
              to="/category/building_materials" 
              className="text-gray-300 hover:text-purple-400 transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              مواد البناء
            </Link>
            <a 
              href="tel:738222517" 
              className="flex items-center gap-2 text-cyan-400 py-2"
            >
              <Phone className="w-4 h-4" />
              <span dir="ltr" className="font-english">738222517</span>
            </a>
            {user && (
              <Link 
                to="/dashboard" 
                className="text-purple-400 hover:text-white transition-colors py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                لوحة التحكم
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
};

export default Header;
