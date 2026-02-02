import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Eye, EyeOff, ArrowRight } from "lucide-react";
import { toast } from "sonner";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!username || !password) {
      toast.error("يرجى إدخال اسم المستخدم وكلمة المرور");
      return;
    }
    
    setLoading(true);
    const result = await login(username, password);
    setLoading(false);
    
    if (result.success) {
      toast.success("تم تسجيل الدخول بنجاح");
      navigate("/dashboard");
    } else {
      toast.error(result.error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4" data-testid="login-page">
      <div className="w-full max-w-md">
        {/* Back Link */}
        <Link 
          to="/" 
          className="flex items-center gap-2 text-gray-500 hover:text-primary-custom transition-colors mb-6"
          data-testid="back-to-home"
        >
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          <span>العودة للمتجر</span>
        </Link>

        <Card className="shadow-lg">
          <CardHeader className="text-center pb-2">
            <div className="w-16 h-16 mx-auto border-2 border-primary-custom rounded-lg flex items-center justify-center mb-4">
              <span className="text-2xl font-bold text-primary-custom" style={{ fontFamily: 'Tajawal' }}>ف</span>
            </div>
            <CardTitle 
              className="text-2xl text-gray-900"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              تسجيل الدخول
            </CardTitle>
            <CardDescription className="text-gray-500">
              أدخل بيانات حسابك للوصول للوحة التحكم
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-700">
                  اسم المستخدم
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  className="border-gray-300 focus:border-primary-custom"
                  data-testid="login-username"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-700">
                  كلمة المرور
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور"
                    className="border-gray-300 focus:border-primary-custom pl-10"
                    data-testid="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    data-testid="toggle-password"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-primary-custom hover:bg-[#7a1526] text-white mt-6"
                disabled={loading}
                data-testid="login-submit"
              >
                {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
              </Button>
            </form>

            <div className="mt-6 pt-6 border-t">
              <p className="text-center text-sm text-gray-500">
                بيانات الدخول الافتراضية للمدير
              </p>
              <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm">
                <p className="text-gray-600">
                  اسم المستخدم: <span className="text-primary-custom font-mono">admin</span>
                </p>
                <p className="text-gray-600">
                  كلمة المرور: <span className="text-primary-custom font-mono">admin123</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
