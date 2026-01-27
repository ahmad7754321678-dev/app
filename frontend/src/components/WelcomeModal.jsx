import { Button } from "@/components/ui/button";
import { Phone, Sparkles, MessageCircle } from "lucide-react";

const WelcomeModal = ({ onClose }) => {
  return (
    <div className="welcome-overlay animate-fade-in" data-testid="welcome-modal">
      <div className="welcome-modal">
        {/* Logo */}
        <div className="mb-6">
          <div className="logo-f mx-auto mb-6 w-24 h-24 text-5xl animate-float">
            F
          </div>
          <h1 className="text-3xl font-bold mb-2" style={{ fontFamily: 'Tajawal, sans-serif' }}>
            <span className="gradient-text">مرحباً بكم في</span>
          </h1>
          <h2 className="text-2xl font-bold gradient-text-gold" style={{ fontFamily: 'Tajawal, sans-serif' }}>
            محلات الفوتيان للتجارة والتوكيلات
          </h2>
        </div>
        
        <p className="text-gray-400 mb-6 leading-relaxed">
          نرحب بكم في متجرنا الإلكتروني المتخصص في بيع الإلكترونيات والكهربائيات ومواد البناء بأعلى جودة وأفضل الأسعار
        </p>
        
        <div className="flex items-center justify-center gap-3 mb-6 p-4 rounded-xl glass">
          <Phone className="w-5 h-5 text-cyan-400" />
          <span className="font-semibold text-white font-english" dir="ltr">738222517</span>
          <span className="text-gray-400">للتواصل</span>
        </div>
        
        <div className="flex items-center justify-center gap-2 text-amber-400 mb-6">
          <Sparkles className="w-4 h-4" />
          <span className="text-sm">خدمة عملاء متميزة على مدار الساعة</span>
          <Sparkles className="w-4 h-4" />
        </div>
        
        <div className="flex gap-3">
          <Button 
            onClick={onClose}
            className="flex-1 bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white py-6 text-lg rounded-xl"
            data-testid="welcome-close-btn"
          >
            تصفح المنتجات
          </Button>
          <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer">
            <Button 
              variant="outline"
              className="py-6 px-6 rounded-xl border-green-500 text-green-400 hover:bg-green-500/20"
            >
              <MessageCircle className="w-5 h-5" />
            </Button>
          </a>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;
