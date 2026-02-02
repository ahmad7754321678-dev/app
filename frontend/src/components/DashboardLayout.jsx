import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { 
  LayoutDashboard, 
  Package, 
  Users, 
  FolderOpen, 
  LogOut, 
  Home,
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const DashboardLayout = ({ children }) => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const menuItems = [
    { path: '/dashboard', icon: LayoutDashboard, label: 'لوحة التحكم', roles: ['admin', 'employee', 'viewer'] },
    { path: '/dashboard/products', icon: Package, label: 'إدارة المنتجات', roles: ['admin', 'employee'] },
    { path: '/dashboard/categories', icon: FolderOpen, label: 'إدارة الأقسام', roles: ['admin', 'employee'] },
    { path: '/dashboard/users', icon: Users, label: 'إدارة المستخدمين', roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user?.role));

  const isActive = (path) => location.pathname === path;

  return (
    <div className="min-h-screen bg-[#0a0a0f]" dir="rtl">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 right-0 left-0 glass-dark p-4 z-50 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="logo-f w-10 h-10 text-xl font-english">
            F
          </div>
          <span className="font-bold text-white" style={{ fontFamily: 'Tajawal, sans-serif' }}>لوحة التحكم</span>
        </div>
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="text-white"
          data-testid="sidebar-toggle"
        >
          {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </div>

      {/* Sidebar */}
      <aside 
        className={`fixed right-0 top-0 bottom-0 w-72 dashboard-sidebar p-6 z-40 transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : 'translate-x-full md:translate-x-0'}`}
        data-testid="dashboard-sidebar"
      >
        {/* Logo */}
        <div className="mb-8 hidden md:block">
          <div className="flex items-center gap-3">
            <div className="logo-f w-14 h-14 text-3xl font-english">
              F
            </div>
            <div>
              <h1 className="font-bold text-lg text-white" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                محلات الفوتيان
              </h1>
              <p className="text-xs text-purple-400">لوحة التحكم</p>
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="mb-6 p-4 glass rounded-xl">
          <p className="font-medium text-white">{user?.full_name}</p>
          <p className="text-xs text-purple-400">
            {user?.role === 'admin' ? 'مدير' : user?.role === 'employee' ? 'موظف' : 'مشاهد'}
          </p>
        </div>

        {/* Navigation */}
        <nav className="space-y-2">
          {filteredMenuItems.map((item) => (
            <Link 
              key={item.path}
              to={item.path}
              className={`sidebar-item ${isActive(item.path) ? 'active' : ''}`}
              onClick={() => setSidebarOpen(false)}
              data-testid={`sidebar-${item.path.split('/').pop() || 'dashboard'}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="absolute bottom-6 right-6 left-6 space-y-2">
          <Link 
            to="/"
            className="sidebar-item"
            data-testid="sidebar-home"
          >
            <Home className="w-5 h-5" />
            <span>العودة للمتجر</span>
          </Link>
          <button 
            onClick={handleLogout}
            className="sidebar-item w-full text-right text-red-400 hover:bg-red-500/20 hover:text-red-300"
            data-testid="sidebar-logout"
          >
            <LogOut className="w-5 h-5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="md:mr-72 min-h-screen pt-20 md:pt-8 p-6">
        {children}
      </main>

      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div 
          className="md:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-30"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default DashboardLayout;
