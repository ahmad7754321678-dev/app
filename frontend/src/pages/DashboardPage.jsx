import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Package, FolderOpen, Users, TrendingUp, TrendingDown, DollarSign, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DashboardPage = () => {
  const { user, getAuthHeaders, isAdmin } = useAuth();
  const [stats, setStats] = useState({
    products_count: 0,
    categories_count: 0,
    users_count: 0,
    total_profit: 0,
    total_revenue: 0,
    total_expenses: 0
  });
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expenseDialogOpen, setExpenseDialogOpen] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    title: "",
    amount: 0,
    currency: "YER",
    date: new Date().toISOString().split('T')[0],
    notes: ""
  });

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, expensesRes] = await Promise.all([
        axios.get(`${API_URL}/stats`, { headers: getAuthHeaders() }),
        isAdmin ? axios.get(`${API_URL}/expenses`, { headers: getAuthHeaders() }) : Promise.resolve({ data: [] })
      ]);
      setStats(statsRes.data);
      setExpenses(expensesRes.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders, isAdmin]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddExpense = async (e) => {
    e.preventDefault();
    if (!expenseForm.title || expenseForm.amount <= 0) {
      toast.error("يرجى ملء جميع الحقول");
      return;
    }

    try {
      await axios.post(`${API_URL}/expenses`, expenseForm, {
        headers: getAuthHeaders()
      });
      toast.success("تم إضافة المصروف بنجاح");
      setExpenseDialogOpen(false);
      setExpenseForm({ title: "", amount: 0, currency: "YER", date: new Date().toISOString().split('T')[0], notes: "" });
      fetchData();
    } catch (error) {
      toast.error("حدث خطأ في إضافة المصروف");
    }
  };

  const handleDeleteExpense = async (expenseId) => {
    try {
      await axios.delete(`${API_URL}/expenses/${expenseId}`, {
        headers: getAuthHeaders()
      });
      toast.success("تم حذف المصروف");
      fetchData();
    } catch (error) {
      toast.error("حدث خطأ في حذف المصروف");
    }
  };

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

  const netProfit = stats.total_profit - stats.total_expenses;

  return (
    <DashboardLayout>
      <div data-testid="dashboard-page">
        {/* Header */}
        <div className="mb-8">
          <h1 
            className="text-2xl md:text-3xl font-bold text-gray-900"
            style={{ fontFamily: 'Changa, sans-serif' }}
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

        {/* Financial Stats - Admin Only */}
        {isAdmin && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card className="stats-card border-l-4 border-l-green-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">إجمالي هامش الربح</p>
                    {loading ? (
                      <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-2xl font-bold text-green-600">
                        {stats.total_profit?.toLocaleString() || 0} ر.ي
                      </p>
                    )}
                  </div>
                  <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-green-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="stats-card border-l-4 border-l-red-500">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">إجمالي المصروفات</p>
                    {loading ? (
                      <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className="text-2xl font-bold text-red-600">
                        {stats.total_expenses?.toLocaleString() || 0} ر.ي
                      </p>
                    )}
                  </div>
                  <div className="w-12 h-12 bg-red-50 rounded-xl flex items-center justify-center">
                    <TrendingDown className="w-6 h-6 text-red-500" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className={`stats-card border-l-4 ${netProfit >= 0 ? 'border-l-blue-500' : 'border-l-orange-500'}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-500 text-sm mb-1">صافي الربح</p>
                    {loading ? (
                      <div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div>
                    ) : (
                      <p className={`text-2xl font-bold ${netProfit >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>
                        {netProfit.toLocaleString()} ر.ي
                      </p>
                    )}
                  </div>
                  <div className={`w-12 h-12 ${netProfit >= 0 ? 'bg-blue-50' : 'bg-orange-50'} rounded-xl flex items-center justify-center`}>
                    <DollarSign className={`w-6 h-6 ${netProfit >= 0 ? 'text-blue-500' : 'text-orange-500'}`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 
            className="text-xl font-semibold text-gray-900 mb-4"
            style={{ fontFamily: 'Changa, sans-serif' }}
          >
            الإجراءات السريعة
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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
            {isAdmin && (
              <>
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
                <Card 
                  className="cursor-pointer hover:shadow-lg transition-shadow"
                  onClick={() => setExpenseDialogOpen(true)}
                >
                  <CardContent className="p-6 flex items-center gap-4">
                    <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
                      <TrendingDown className="w-6 h-6 text-red-600" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">إضافة مصروف</h3>
                      <p className="text-sm text-gray-500">تسجيل المصروفات</p>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </div>
        </div>

        {/* Expenses List - Admin Only */}
        {isAdmin && expenses.length > 0 && (
          <Card className="mb-8">
            <CardContent className="p-6">
              <h3 className="font-semibold text-gray-900 mb-4" style={{ fontFamily: 'Changa, sans-serif' }}>
                آخر المصروفات
              </h3>
              <div className="space-y-3">
                {expenses.slice(0, 5).map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium text-gray-900">{expense.title}</p>
                      <p className="text-sm text-gray-500">{expense.date || 'بدون تاريخ'}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-red-600">{expense.amount.toLocaleString()} ر.ي</span>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-red-500 hover:bg-red-50"
                        onClick={() => handleDeleteExpense(expense.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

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
                  style={{ fontFamily: 'Changa, sans-serif' }}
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

        {/* Add Expense Dialog */}
        <Dialog open={expenseDialogOpen} onOpenChange={setExpenseDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Changa, sans-serif' }}>إضافة مصروف جديد</DialogTitle>
              <DialogDescription>أدخل بيانات المصروف</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleAddExpense} className="space-y-4">
              <div className="space-y-2">
                <Label>عنوان المصروف *</Label>
                <Input
                  value={expenseForm.title}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="مثال: فاتورة كهرباء"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>المبلغ *</Label>
                  <Input
                    type="number"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm(prev => ({ ...prev, amount: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    min="0"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>العملة</Label>
                  <Select 
                    value={expenseForm.currency} 
                    onValueChange={(value) => setExpenseForm(prev => ({ ...prev, currency: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="YER">ريال يمني</SelectItem>
                      <SelectItem value="SAR">ريال سعودي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>التاريخ</Label>
                <Input
                  type="date"
                  value={expenseForm.date}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>ملاحظات</Label>
                <Input
                  value={expenseForm.notes}
                  onChange={(e) => setExpenseForm(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="ملاحظات إضافية"
                />
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setExpenseDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="bg-primary-custom hover:bg-[#7a1526]">
                  إضافة
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default DashboardPage;
