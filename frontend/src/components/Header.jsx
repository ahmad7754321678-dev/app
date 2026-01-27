import { Link, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { Phone, Store, User, LogOut, LayoutDashboard, Menu, X } from "lucide-react";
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
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3" data-testid="header-logo">
          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center">
            <Store className="w-6 h-6 text-white" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-lg font-bold" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              محلات الفوتيان
            </h1>
            <p className="text-xs text-slate-300">للتجارة والتوكيلات</p>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-6">
          <Link to="/" className="text-slate-300 hover:text-white transition-colors" data-testid="nav-home">
            الرئيسية
          </Link>
          <Link to="/category/electronics" className="text-slate-300 hover:text-white transition-colors" data-testid="nav-electronics">
            الإلكترونيات
          </Link>
          <Link to="/category/electricals" className="text-slate-300 hover:text-white transition-colors" data-testid="nav-electricals">
            الكهربائيات
          </Link>
          <Link to="/category/building_materials" className="text-slate-300 hover:text-white transition-colors" data-testid="nav-building">
            مواد البناء
          </Link>
        </nav>

        {/* Contact & Auth */}
        <div className="flex items-center gap-4">
          <a 
            href="tel:738222517" 
            className="hidden sm:flex items-center gap-2 text-sm bg-blue-600 px-3 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            data-testid="contact-phone"
          >
            <Phone className="w-4 h-4" />
            <span dir="ltr">738222517</span>
          </a>
          
          {user ? (
            <div className="flex items-center gap-2">
              <Link to="/dashboard">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="hidden sm:flex border-slate-600 text-slate-900 hover:bg-slate-700 hover:text-white"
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
                className="text-slate-300 hover:text-white hover:bg-slate-700"
                data-testid="logout-btn"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <Link to="/login">
              <Button 
                variant="outline" 
                size="sm" 
                className="border-slate-600 text-slate-900 hover:bg-slate-700 hover:text-white"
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
        <nav className="md:hidden mt-4 pt-4 border-t border-slate-700">
          <div className="flex flex-col gap-3">
            <Link 
              to="/" 
              className="text-slate-300 hover:text-white transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              الرئيسية
            </Link>
            <Link 
              to="/category/electronics" 
              className="text-slate-300 hover:text-white transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              الإلكترونيات
            </Link>
            <Link 
              to="/category/electricals" 
              className="text-slate-300 hover:text-white transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              الكهربائيات
            </Link>
            <Link 
              to="/category/building_materials" 
              className="text-slate-300 hover:text-white transition-colors py-2"
              onClick={() => setMobileMenuOpen(false)}
            >
              مواد البناء
            </Link>
            <a 
              href="tel:738222517" 
              className="flex items-center gap-2 text-blue-400 py-2"
            >
              <Phone className="w-4 h-4" />
              <span dir="ltr">738222517</span>
            </a>
            {user && (
              <Link 
                to="/dashboard" 
                className="text-slate-300 hover:text-white transition-colors py-2"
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
