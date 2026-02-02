import { useEffect, useState } from "react";
import axios from "axios";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Package, FolderOpen, Users, TrendingUp } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DashboardPage = () => {
  const { user, getAuthHeaders } = useAuth();
  const [stats, setStats] = useState({
    products_count: 0,
    categories_count: 0,
    users_count: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await axios.get(`${API_URL}/stats`, {
          headers: getAuthHeaders()
        });
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchStats();
  }, [getAuthHeaders]);

  const statCards = [
    { 
      icon: Package, 
      label: "المنتجات", 
      value: stats.products_count,
      gradient: "from-cyan-500 to-blue-600",
      bgColor: "bg-cyan-500/10",
      iconColor: "text-cyan-400"
    },
    { 
      icon: FolderOpen, 
      label: "الأقسام", 
      value: stats.categories_count,
      gradient: "from-amber-500 to-orange-600",
      bgColor: "bg-amber-500/10",
      iconColor: "text-amber-400"
    },
    { 
      icon: Users, 
      label: "المستخدمين", 
      value: stats.users_count,
      gradient: "from-purple-500 to-pink-600",
      bgColor: "bg-purple-500/10",
      iconColor: "text-purple-400"
    },
  ];

  return (
    <DashboardLayout>
      <div data-testid="dashboard-page">
        {/* Header */}
        <div className="mb-8">
          <h1 
            className="text-3xl md:text-4xl font-black"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
          >
            <span className="gradient-text">مرحباً، {user?.full_name}</span>
          </h1>
          <p className="text-gray-500 mt-2">
            {user?.role === 'admin' ? 'أنت تدير النظام بصلاحيات كاملة' : 
             user?.role === 'employee' ? 'يمكنك إدارة المنتجات والأقسام' : 
             'يمكنك مشاهدة البيانات فقط'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <Card key={index} className="stats-card overflow-hidden" data-testid={`stat-${stat.label}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                    {loading ? (
                      <div className="h-10 w-16 bg-white/5 rounded animate-pulse"></div>
                    ) : (
                      <p className={`text-4xl font-black bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                        {stat.value}
                      </p>
                    )}
                  </div>
                  <div className={`w-16 h-16 ${stat.bgColor} rounded-2xl flex items-center justify-center`}>
                    <stat.icon className={`w-8 h-8 ${stat.iconColor}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 
            className="text-xl font-bold text-white mb-4"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
          >
            <span className="gradient-text">الإجراءات السريعة</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {user?.role !== 'viewer' && (
              <>
                <a href="/dashboard/products">
                  <Card className="glass cursor-pointer hover:border-cyan-500/50 transition-all group">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-14 h-14 bg-cyan-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Package className="w-7 h-7 text-cyan-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">إدارة المنتجات</h3>
                        <p className="text-sm text-gray-500">إضافة وتعديل المنتجات</p>
                      </div>
                    </CardContent>
                  </Card>
                </a>
                <a href="/dashboard/categories">
                  <Card className="glass cursor-pointer hover:border-amber-500/50 transition-all group">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-14 h-14 bg-amber-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <FolderOpen className="w-7 h-7 text-amber-400" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-white">إدارة الأقسام</h3>
                        <p className="text-sm text-gray-500">إضافة وتعديل الأقسام</p>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </>
            )}
            {user?.role === 'admin' && (
              <a href="/dashboard/users">
                <Card className="glass cursor-pointer hover:border-purple-500/50 transition-all group">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-14 h-14 bg-purple-500/10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Users className="w-7 h-7 text-purple-400" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-white">إدارة المستخدمين</h3>
                      <p className="text-sm text-gray-500">إضافة وتعديل المستخدمين</p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            )}
          </div>
        </div>

        {/* Info Box */}
        <Card className="glass border-purple-500/30">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-cyan-500 rounded-xl flex items-center justify-center shrink-0">
                <TrendingUp className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 
                  className="font-bold text-xl text-white mb-2"
                  style={{ fontFamily: 'Tajawal, sans-serif' }}
                >
                  محلات الفوتيان للتجارة والتوكيلات
                </h3>
                <p className="text-gray-400 text-sm">
                  نظام إدارة المتجر الإلكتروني - يمكنك من هنا إدارة جميع المنتجات والأقسام والمستخدمين بكل سهولة
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
