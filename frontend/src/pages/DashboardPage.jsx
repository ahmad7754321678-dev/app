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
      color: "bg-blue-500",
      bgColor: "bg-blue-50"
    },
    { 
      icon: FolderOpen, 
      label: "الأقسام", 
      value: stats.categories_count,
      color: "bg-orange-500",
      bgColor: "bg-orange-50"
    },
    { 
      icon: Users, 
      label: "المستخدمين", 
      value: stats.users_count,
      color: "bg-green-500",
      bgColor: "bg-green-50"
    },
  ];

  return (
    <DashboardLayout>
      <div data-testid="dashboard-page">
        {/* Header */}
        <div className="mb-8">
          <h1 
            className="text-2xl md:text-3xl font-bold text-gray-900"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
          >
            مرحباً، {user?.full_name}
          </h1>
          <p className="text-gray-500 mt-1">
            {user?.role === 'admin' ? 'أنت تدير النظام بصلاحيات كاملة' : 
             user?.role === 'employee' ? 'يمكنك إدارة المنتجات والأقسام' : 
             'يمكنك مشاهدة البيانات فقط'}
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {statCards.map((stat, index) => (
            <Card key={index} className="stats-card" data-testid={`stat-${stat.label}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">{stat.label}</p>
                    {loading ? (
                      <div className="h-10 w-16 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-4xl font-bold text-gray-900">{stat.value}</p>
                    )}
                  </div>
                  <div className={`w-14 h-14 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                    <stat.icon className={`w-7 h-7 ${stat.color.replace('bg-', 'text-')}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 
            className="text-xl font-semibold text-gray-900 mb-4"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
          >
            الإجراءات السريعة
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {user?.role !== 'viewer' && (
              <>
                <a href="/dashboard/products">
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Package className="w-6 h-6 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">إدارة المنتجات</h3>
                        <p className="text-sm text-gray-500">إضافة وتعديل المنتجات</p>
                      </div>
                    </CardContent>
                  </Card>
                </a>
                <a href="/dashboard/categories">
                  <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                    <CardContent className="p-6 flex items-center gap-4">
                      <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                        <FolderOpen className="w-6 h-6 text-orange-600" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900">إدارة الأقسام</h3>
                        <p className="text-sm text-gray-500">إضافة وتعديل الأقسام</p>
                      </div>
                    </CardContent>
                  </Card>
                </a>
              </>
            )}
            {user?.role === 'admin' && (
              <a href="/dashboard/users">
                <Card className="cursor-pointer hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">إدارة المستخدمين</h3>
                      <p className="text-sm text-gray-500">إضافة وتعديل المستخدمين</p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            )}
          </div>
        </div>

        {/* Info Box */}
        <Card className="bg-primary-custom text-white">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center shrink-0">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <h3 
                  className="font-semibold text-lg mb-2"
                  style={{ fontFamily: 'Tajawal, sans-serif' }}
                >
                  محلات الفوتيان التجارية
                </h3>
                <p className="text-white/80 text-sm">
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
