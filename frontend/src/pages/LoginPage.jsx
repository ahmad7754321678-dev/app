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
    <div className="min-h-screen bg-[#0a0a0f] flex items-center justify-center p-4 relative overflow-hidden" data-testid="login-page">
      {/* Background Effects */}
      <div className="absolute top-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[150px]"></div>
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-cyan-600/20 rounded-full blur-[150px]"></div>
      
      <div className="w-full max-w-md relative z-10">
        {/* Back Link */}
        <Link 
          to="/" 
          className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-8"
          data-testid="back-to-home"
        >
          <ArrowRight className="w-4 h-4 rtl:rotate-180" />
          <span>العودة للمتجر</span>
        </Link>

        <Card className="glass border-white/10">
          <CardHeader className="text-center pb-2">
            <div className="logo-f mx-auto mb-6 w-20 h-20 text-4xl font-english">
              F
            </div>
            <CardTitle 
              className="text-3xl text-white"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              تسجيل الدخول
            </CardTitle>
            <CardDescription className="text-gray-400">
              أدخل بيانات حسابك للوصول للوحة التحكم
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-gray-300">
                  اسم المستخدم
                </Label>
                <Input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="أدخل اسم المستخدم"
                  className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500 rounded-xl h-12"
                  data-testid="login-username"
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password" className="text-gray-300">
                  كلمة المرور
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور"
                    className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 focus:border-purple-500 pl-12 rounded-xl h-12"
                    data-testid="login-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                    data-testid="toggle-password"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>

              <Button 
                type="submit" 
                className="w-full bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white h-12 rounded-xl text-lg"
                disabled={loading}
                data-testid="login-submit"
              >
                {loading ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}
              </Button>
            </form>

            <div className="mt-8 pt-6 border-t border-white/10">
              <p className="text-center text-sm text-gray-500 mb-3">
                بيانات الدخول الافتراضية للمدير
              </p>
              <div className="p-4 glass rounded-xl text-sm space-y-2">
                <p className="text-gray-400 flex justify-between">
                  <span>اسم المستخدم:</span>
                  <span className="text-cyan-400 font-mono">admin</span>
                </p>
                <p className="text-gray-400 flex justify-between">
                  <span>كلمة المرور:</span>
                  <span className="text-cyan-400 font-mono">admin123</span>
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
