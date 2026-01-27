import { Phone, MapPin, MessageCircle } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-[#0a0a0f] border-t border-white/10 py-12" data-testid="footer">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div className="text-center md:text-right">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
              <div className="logo-f w-14 h-14 text-2xl font-english">
                F
              </div>
              <div>
                <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                  محلات الفوتيان
                </h3>
                <p className="text-xs text-purple-400">للتجارة والتوكيلات</p>
              </div>
            </div>
            <p className="text-gray-500 text-sm">
              متخصصون في بيع الإلكترونيات والكهربائيات ومواد البناء بأعلى جودة وأفضل الأسعار
            </p>
          </div>

          {/* Quick Links */}
          <div className="text-center">
            <h4 className="font-semibold mb-4 gradient-text" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              الأقسام
            </h4>
            <ul className="space-y-2 text-gray-500 text-sm">
              <li><a href="/category/electronics" className="hover:text-cyan-400 transition-colors">الإلكترونيات</a></li>
              <li><a href="/category/electricals" className="hover:text-amber-400 transition-colors">الكهربائيات</a></li>
              <li><a href="/category/building_materials" className="hover:text-purple-400 transition-colors">مواد البناء</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-4 gradient-text" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              تواصل معنا
            </h4>
            <ul className="space-y-3 text-gray-500 text-sm">
              <li className="flex items-center justify-center md:justify-start gap-2">
                <Phone className="w-4 h-4 text-cyan-400" />
                <a href="tel:738222517" className="hover:text-white transition-colors font-english" dir="ltr" data-testid="footer-phone">
                  738222517
                </a>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2">
                <MessageCircle className="w-4 h-4 text-green-400" />
                <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer" className="hover:text-green-400 transition-colors">
                  واتساب
                </a>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2">
                <MapPin className="w-4 h-4 text-amber-400" />
                <span>اليمن</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 text-center text-gray-600 text-sm">
          <p>© {new Date().getFullYear()} محلات الفوتيان للتجارة والتوكيلات. جميع الحقوق محفوظة</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
