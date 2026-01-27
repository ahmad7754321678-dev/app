import { Button } from "@/components/ui/button";
import { Phone, Store, Sparkles } from "lucide-react";

const WelcomeModal = ({ onClose }) => {
  return (
    <div className="welcome-overlay animate-fade-in" data-testid="welcome-modal">
      <div className="welcome-modal">
        <div className="mb-6">
          <div className="w-20 h-20 mx-auto bg-gradient-to-br from-blue-500 to-orange-500 rounded-2xl flex items-center justify-center mb-4">
            <Store className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2" style={{ fontFamily: 'Tajawal, sans-serif' }}>
            مرحباً بكم في
          </h1>
          <h2 className="text-2xl font-bold text-blue-600" style={{ fontFamily: 'Tajawal, sans-serif' }}>
            محلات الفوتيان للتجارة والتوكيلات
          </h2>
        </div>
        
        <p className="text-slate-600 mb-6 leading-relaxed">
          نرحب بكم في متجرنا الإلكتروني المتخصص في بيع الإلكترونيات والكهربائيات ومواد البناء بأعلى جودة وأفضل الأسعار
        </p>
        
        <div className="flex items-center justify-center gap-2 mb-6 p-3 bg-slate-100 rounded-lg">
          <Phone className="w-5 h-5 text-blue-600" />
          <span className="font-semibold text-slate-700" dir="ltr">738222517</span>
          <span className="text-slate-500">للتواصل</span>
        </div>
        
        <div className="flex items-center justify-center gap-2 text-orange-500 mb-6">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm">خدمة عملاء متميزة على مدار الساعة</span>
          <Sparkles className="w-4 h-4" />
        </div>
        
        <Button 
          onClick={onClose}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-lg"
          data-testid="welcome-close-btn"
        >
          تصفح المنتجات
        </Button>
      </div>
    </div>
  );
};

export default WelcomeModal;
