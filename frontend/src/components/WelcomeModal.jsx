import { Button } from "@/components/ui/button";
import { Phone, X } from "lucide-react";

const WelcomeModal = ({ onClose }) => {
  return (
    <div className="welcome-overlay" data-testid="welcome-modal">
      <div className="welcome-modal relative">
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 left-4 text-gray-400 hover:text-gray-600 transition-colors"
          data-testid="welcome-close-x"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-primary-custom mb-4" style={{ fontFamily: 'Tajawal, sans-serif' }}>
          أهلاً وسهلاً بكم
        </h2>
        
        {/* Logo placeholder */}
        <div className="w-24 h-24 mx-auto mb-4 border-2 border-gray-200 rounded-lg flex items-center justify-center bg-gray-50">
          <span className="text-3xl font-bold text-primary-custom" style={{ fontFamily: 'Tajawal' }}>ف</span>
        </div>

        <h3 className="text-xl font-bold text-primary-custom mb-2" style={{ fontFamily: 'Tajawal, sans-serif' }}>
          محلات الفوتيان التجارية
        </h3>
        
        <p className="text-gray-600 mb-6 leading-relaxed">
          نرحب بكم في متجرنا الإلكتروني
          <br />
          وجهتكم الأولى للإلكترونيات ومواد البناء والكهربائيات
        </p>
        
        {/* Contact Box */}
        <div className="border border-gray-200 rounded-lg p-4 mb-6">
          <p className="text-gray-500 text-sm mb-2">للتواصل والاستفسار</p>
          <div className="flex items-center justify-center gap-2">
            <Phone className="w-5 h-5 text-primary-custom" />
            <span className="text-lg font-bold text-primary-custom" dir="ltr">738222517</span>
          </div>
        </div>
        
        <Button 
          onClick={onClose}
          className="w-full bg-primary-custom hover:bg-[#7a1526] text-white py-6 text-lg rounded-lg"
          data-testid="welcome-close-btn"
        >
          تصفح المتجر
        </Button>
      </div>
    </div>
  );
};

export default WelcomeModal;
