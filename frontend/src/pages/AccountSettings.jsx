import { useState } from "react";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Eye, EyeOff, User, Lock, Save } from "lucide-react";
import { toast } from "sonner";
import axios from "axios";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const AccountSettings = () => {
  const { user, getAuthHeaders, logout } = useAuth();
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    full_name: user?.full_name || "",
    current_password: "",
    new_password: "",
    confirm_password: ""
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.new_password && formData.new_password !== formData.confirm_password) {
      toast.error("كلمة السر الجديدة غير متطابقة");
      return;
    }

    if (formData.new_password && formData.new_password.length < 6) {
      toast.error("كلمة السر يجب أن تكون 6 أحرف على الأقل");
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        full_name: formData.full_name
      };
      
      if (formData.new_password) {
        updateData.password = formData.new_password;
      }

      await axios.put(`${API_URL}/users/${user.id}`, updateData, {
        headers: getAuthHeaders()
      });
      
      toast.success("تم تحديث البيانات بنجاح");
      
      if (formData.new_password) {
        toast.info("يرجى تسجيل الدخول مرة أخرى بكلمة السر الجديدة");
        setTimeout(() => {
          logout();
        }, 2000);
      }
      
      setFormData(prev => ({
        ...prev,
        current_password: "",
        new_password: "",
        confirm_password: ""
      }));
    } catch (error) {
      console.error('Error updating account:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في تحديث البيانات");
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div data-testid="account-settings-page">
        {/* Header */}
        <div className="mb-8">
          <h1 
            className="text-2xl md:text-3xl font-bold text-gray-900"
            style={{ fontFamily: 'Changa, sans-serif' }}
          >
            إعدادات الحساب
          </h1>
          <p className="text-gray-500 mt-1">تغيير بيانات حسابك الشخصية</p>
        </div>

        <div className="max-w-2xl">
          {/* Account Info Card */}
          <Card className="mb-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2" style={{ fontFamily: 'Changa, sans-serif' }}>
                <User className="w-5 h-5 text-primary-custom" />
                معلومات الحساب
              </CardTitle>
              <CardDescription>
                اسم المستخدم: <span className="font-bold text-gray-700">{user?.username}</span>
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div className="space-y-2">
                  <Label htmlFor="full_name">الاسم الكامل</Label>
                  <Input
                    id="full_name"
                    value={formData.full_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                    placeholder="الاسم الكامل"
                    data-testid="account-fullname"
                  />
                </div>

                {/* Divider */}
                <div className="border-t pt-6">
                  <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-primary-custom" />
                    تغيير كلمة السر
                  </h3>
                  <p className="text-sm text-gray-500 mb-4">اتركها فارغة إذا لم ترد تغيير كلمة السر</p>
                </div>

                {/* New Password */}
                <div className="space-y-2">
                  <Label htmlFor="new_password">كلمة السر الجديدة</Label>
                  <div className="relative">
                    <Input
                      id="new_password"
                      type={showNewPassword ? "text" : "password"}
                      value={formData.new_password}
                      onChange={(e) => setFormData(prev => ({ ...prev, new_password: e.target.value }))}
                      placeholder="أدخل كلمة السر الجديدة"
                      className="pl-10"
                      data-testid="account-new-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Confirm Password */}
                <div className="space-y-2">
                  <Label htmlFor="confirm_password">تأكيد كلمة السر الجديدة</Label>
                  <Input
                    id="confirm_password"
                    type="password"
                    value={formData.confirm_password}
                    onChange={(e) => setFormData(prev => ({ ...prev, confirm_password: e.target.value }))}
                    placeholder="أعد إدخال كلمة السر الجديدة"
                    data-testid="account-confirm-password"
                  />
                </div>

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  className="w-full bg-primary-custom hover:bg-[#7a1526]"
                  disabled={loading}
                  data-testid="save-account-btn"
                >
                  <Save className="w-4 h-4 ml-2" />
                  {loading ? "جاري الحفظ..." : "حفظ التغييرات"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Security Info */}
          <Card className="bg-yellow-50 border-yellow-200">
            <CardContent className="p-4">
              <p className="text-sm text-yellow-800">
                <strong>ملاحظة:</strong> عند تغيير كلمة السر، سيتم تسجيل خروجك تلقائياً وستحتاج لتسجيل الدخول مرة أخرى بكلمة السر الجديدة.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AccountSettings;
