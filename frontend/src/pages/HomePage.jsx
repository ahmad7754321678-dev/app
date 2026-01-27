import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { Smartphone, Zap, Hammer, ArrowLeft, Phone, Star, Shield, Truck, Sparkles } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const iconMap = {
  Smartphone: Smartphone,
  Zap: Zap,
  Hammer: Hammer,
};

const categoryColors = {
  electronics: { 
    gradient: "from-cyan-500 to-blue-600", 
    glow: "glow-cyan",
    border: "border-cyan-500/30 hover:border-cyan-500/60",
    icon: "text-cyan-400",
    bg: "bg-cyan-500/10"
  },
  electricals: { 
    gradient: "from-amber-500 to-orange-600", 
    glow: "glow-amber",
    border: "border-amber-500/30 hover:border-amber-500/60",
    icon: "text-amber-400",
    bg: "bg-amber-500/10"
  },
  building_materials: { 
    gradient: "from-purple-500 to-pink-600", 
    glow: "glow-purple",
    border: "border-purple-500/30 hover:border-purple-500/60",
    icon: "text-purple-400",
    bg: "bg-purple-500/10"
  },
};

const defaultImages = {
  electronics: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800",
  electricals: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=800",
  building_materials: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=800",
};

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        await axios.post(`${API_URL}/seed`);
        const response = await axios.get(`${API_URL}/categories`);
        setCategories(response.data);
      } catch (error) {
        console.error('Error fetching categories:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, []);

  const features = [
    { icon: Star, title: "جودة عالية", description: "منتجات أصلية ومضمونة", color: "text-amber-400" },
    { icon: Shield, title: "ضمان شامل", description: "ضمان على جميع المنتجات", color: "text-cyan-400" },
    { icon: Truck, title: "توصيل سريع", description: "توصيل لجميع المناطق", color: "text-purple-400" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0f]" data-testid="home-page">
      <Header />
      <WhatsAppButton />
      
      {/* Hero Section */}
      <section className="hero-gradient min-h-screen flex items-center justify-center pt-20 relative noise" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-6 py-20 relative z-10">
          <div className="text-center mb-16">
            {/* Logo */}
            <div className="logo-f mx-auto mb-8 w-28 h-28 text-6xl font-english animate-float">
              F
            </div>
            
            <h1 
              className="text-5xl md:text-7xl font-black mb-6 animate-slide-up"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              <span className="gradient-text">محلات الفوتيان</span>
              <span className="block text-3xl md:text-4xl mt-4 gradient-text-gold">للتجارة والتوكيلات</span>
            </h1>
            
            <p className="text-lg md:text-xl text-gray-400 mb-10 max-w-2xl mx-auto animate-fade-in">
              وجهتك الأولى لشراء الإلكترونيات والكهربائيات ومواد البناء بأعلى جودة وأفضل الأسعار
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
              <a href="#categories">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 text-white px-10 py-6 text-lg rounded-full animate-pulse-glow"
                  data-testid="browse-products-btn"
                >
                  <Sparkles className="w-5 h-5 ml-2" />
                  تصفح المنتجات
                </Button>
              </a>
              <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-green-500/50 text-green-400 hover:bg-green-500/20 px-10 py-6 text-lg rounded-full"
                  data-testid="whatsapp-hero-btn"
                >
                  <Phone className="w-5 h-5 ml-2" />
                  <span dir="ltr" className="font-english">738222517</span>
                </Button>
              </a>
            </div>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="glass rounded-2xl p-6 text-center hover:scale-105 transition-transform"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <div className={`w-14 h-14 mx-auto mb-4 rounded-xl bg-white/5 flex items-center justify-center`}>
                  <feature.icon className={`w-7 h-7 ${feature.color}`} />
                </div>
                <h3 className="font-bold text-white mb-1" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
        
        {/* Decorative Elements */}
        <div className="absolute top-1/4 right-10 w-72 h-72 bg-purple-600/20 rounded-full blur-[100px]"></div>
        <div className="absolute bottom-1/4 left-10 w-96 h-96 bg-cyan-600/15 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-amber-500/10 rounded-full blur-[150px]"></div>
      </section>

      {/* Categories Section - Horizontal Layout */}
      <section id="categories" className="py-24 relative" data-testid="categories-section">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 
              className="text-4xl md:text-5xl font-black mb-4"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              <span className="gradient-text">أقسامنا</span>
            </h2>
            <p className="text-gray-500 max-w-xl mx-auto">
              اكتشف مجموعتنا الواسعة من المنتجات عالية الجودة
            </p>
          </div>

          {loading ? (
            <div className="flex gap-6 overflow-hidden">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex-1 min-w-[300px] h-64 bg-white/5 rounded-3xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {categories.map((category, index) => {
                const IconComponent = iconMap[category.icon] || Smartphone;
                const colors = categoryColors[category.name] || categoryColors.electronics;
                const imageUrl = category.image_url || defaultImages[category.name] || defaultImages.electronics;
                
                return (
                  <Link 
                    key={category.id} 
                    to={`/category/${category.name}`}
                    className={`category-card-horizontal group relative h-72 ${colors.border}`}
                    data-testid={`category-card-${category.name}`}
                    style={{ animationDelay: `${index * 0.15}s` }}
                  >
                    {/* Background Image */}
                    <div className="absolute inset-0 overflow-hidden rounded-3xl">
                      <img 
                        src={imageUrl}
                        alt={category.name_ar}
                        className="w-full h-full object-cover opacity-40 group-hover:opacity-60 group-hover:scale-110 transition-all duration-700"
                        onError={(e) => {
                          e.target.src = defaultImages.electronics;
                        }}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent"></div>
                    </div>
                    
                    {/* Content */}
                    <div className="relative h-full flex flex-col justify-end p-6 z-10">
                      <div className={`w-16 h-16 rounded-2xl ${colors.bg} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                        <IconComponent className={`w-8 h-8 ${colors.icon}`} />
                      </div>
                      <h3 
                        className="text-2xl font-bold text-white mb-2"
                        style={{ fontFamily: 'Tajawal, sans-serif' }}
                      >
                        {category.name_ar}
                      </h3>
                      <p className="text-gray-400 text-sm mb-4">{category.description}</p>
                      <div className="flex items-center gap-2 text-sm">
                        <span className={`${colors.icon}`}>استعرض المنتجات</span>
                        <ArrowLeft className={`w-4 h-4 ${colors.icon} group-hover:-translate-x-2 transition-transform rtl:rotate-180`} />
                      </div>
                    </div>
                    
                    {/* Glow Effect on Hover */}
                    <div className={`absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br ${colors.gradient} blur-xl -z-10`}></div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/20 via-transparent to-cyan-900/20"></div>
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 
            className="text-4xl md:text-5xl font-black mb-6"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
          >
            <span className="gradient-text">تواصل معنا الآن</span>
          </h2>
          <p className="text-gray-400 mb-10 text-lg">
            فريقنا جاهز لمساعدتك في اختيار المنتجات المناسبة لاحتياجاتك
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer">
              <Button 
                size="lg" 
                className="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-12 py-6 text-lg rounded-full"
                data-testid="cta-whatsapp-btn"
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6 ml-2 fill-current">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
                تواصل عبر واتساب
              </Button>
            </a>
            <a href="tel:738222517">
              <Button 
                size="lg" 
                variant="outline" 
                className="border-purple-500/50 text-purple-400 hover:bg-purple-500/20 px-12 py-6 text-lg rounded-full"
                data-testid="cta-call-btn"
              >
                <Phone className="w-5 h-5 ml-2" />
                <span dir="ltr" className="font-english">738222517</span>
              </Button>
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
