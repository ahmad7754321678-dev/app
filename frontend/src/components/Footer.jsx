import { Phone, Mail, MapPin, Store } from "lucide-react";

const Footer = () => {
  return (
    <footer className="footer" data-testid="footer">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          {/* Brand */}
          <div className="text-center md:text-right">
            <div className="flex items-center justify-center md:justify-start gap-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-orange-500 rounded-xl flex items-center justify-center">
                <Store className="w-6 h-6 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                  محلات الفوتيان
                </h3>
                <p className="text-xs text-slate-400">للتجارة والتوكيلات</p>
              </div>
            </div>
            <p className="text-slate-400 text-sm">
              متخصصون في بيع الإلكترونيات والكهربائيات ومواد البناء بأعلى جودة وأفضل الأسعار
            </p>
          </div>

          {/* Quick Links */}
          <div className="text-center">
            <h4 className="font-semibold mb-4" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              الأقسام
            </h4>
            <ul className="space-y-2 text-slate-400 text-sm">
              <li><a href="/category/electronics" className="hover:text-white transition-colors">الإلكترونيات</a></li>
              <li><a href="/category/electricals" className="hover:text-white transition-colors">الكهربائيات</a></li>
              <li><a href="/category/building_materials" className="hover:text-white transition-colors">مواد البناء</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div className="text-center md:text-left">
            <h4 className="font-semibold mb-4" style={{ fontFamily: 'Tajawal, sans-serif' }}>
              تواصل معنا
            </h4>
            <ul className="space-y-3 text-slate-400 text-sm">
              <li className="flex items-center justify-center md:justify-start gap-2">
                <Phone className="w-4 h-4 text-blue-500" />
                <a href="tel:738222517" className="hover:text-white transition-colors" dir="ltr" data-testid="footer-phone">
                  738222517
                </a>
              </li>
              <li className="flex items-center justify-center md:justify-start gap-2">
                <MapPin className="w-4 h-4 text-orange-500" />
                <span>اليمن</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-700 pt-6 text-center text-slate-500 text-sm">
          <p>© {new Date().getFullYear()} محلات الفوتيان للتجارة والتوكيلات. جميع الحقوق محفوظة</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
