import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Smartphone, Zap, Hammer, ArrowLeft, Phone, Star, Shield, Truck } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const iconMap = {
  Smartphone: Smartphone,
  Zap: Zap,
  Hammer: Hammer,
};

const defaultImages = {
  electronics: "https://images.unsplash.com/photo-1763634706732-d8e54d9852de?w=800",
  electricals: "https://images.unsplash.com/photo-1562877773-a37120131ec4?w=800",
  building_materials: "https://images.unsplash.com/photo-1761805618757-9d2b9552ee32?w=800",
};

const HomePage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Seed default data first
        await axios.post(`${API_URL}/seed`);
        // Fetch categories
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
    { icon: Star, title: "جودة عالية", description: "منتجات أصلية ومضمونة" },
    { icon: Shield, title: "ضمان شامل", description: "ضمان على جميع المنتجات" },
    { icon: Truck, title: "توصيل سريع", description: "توصيل لجميع المناطق" },
  ];

  return (
    <div className="min-h-screen bg-slate-50" data-testid="home-page">
      <Header />
      
      {/* Hero Section */}
      <section className="relative bg-slate-900 text-white overflow-hidden" data-testid="hero-section">
        <div className="absolute inset-0 noise-overlay"></div>
        <div className="max-w-7xl mx-auto px-6 py-20 md:py-32 relative z-10">
          <div className="text-center">
            <h1 
              className="text-4xl md:text-6xl font-bold mb-6 animate-slide-up"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              محلات الفوتيان
              <span className="block text-blue-400 mt-2">للتجارة والتوكيلات</span>
            </h1>
            <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-2xl mx-auto animate-fade-in">
              وجهتك الأولى لشراء الإلكترونيات والكهربائيات ومواد البناء بأعلى جودة وأفضل الأسعار
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-slide-up">
              <a href="#categories">
                <Button 
                  size="lg" 
                  className="bg-blue-600 hover:bg-blue-700 text-white px-8"
                  data-testid="browse-products-btn"
                >
                  تصفح المنتجات
                </Button>
              </a>
              <a href="tel:738222517">
                <Button 
                  size="lg" 
                  variant="outline" 
                  className="border-slate-600 text-white hover:bg-slate-800 px-8"
                  data-testid="contact-btn"
                >
                  <Phone className="w-4 h-4 ml-2" />
                  <span dir="ltr">738222517</span>
                </Button>
              </a>
            </div>
          </div>
        </div>
        
        {/* Decorative elements */}
        <div className="absolute top-20 right-10 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 left-10 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl"></div>
      </section>

      {/* Features */}
      <section className="py-12 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-center gap-4 p-4">
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center shrink-0">
                  <feature.icon className="w-7 h-7 text-blue-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900" style={{ fontFamily: 'Tajawal, sans-serif' }}>
                    {feature.title}
                  </h3>
                  <p className="text-sm text-slate-500">{feature.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="py-16 md:py-24" data-testid="categories-section">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 
              className="text-3xl md:text-4xl font-bold text-slate-900 mb-4"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              أقسامنا
            </h2>
            <p className="text-slate-600 max-w-xl mx-auto">
              اكتشف مجموعتنا الواسعة من المنتجات عالية الجودة في مختلف الأقسام
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-slate-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="bento-grid">
              {categories.map((category, index) => {
                const IconComponent = iconMap[category.icon] || Smartphone;
                const imageUrl = category.image_url || defaultImages[category.name] || defaultImages.electronics;
                
                return (
                  <Link 
                    key={category.id} 
                    to={`/category/${category.name}`}
                    className={`bento-item category-card relative h-64 md:h-80 group`}
                    data-testid={`category-card-${category.name}`}
                  >
                    <img 
                      src={imageUrl}
                      alt={category.name_ar}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = defaultImages.electronics;
                      }}
                    />
                    <div className="category-overlay">
                      <div className="w-full">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center">
                            <IconComponent className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h3 
                              className="text-xl font-bold text-white"
                              style={{ fontFamily: 'Tajawal, sans-serif' }}
                            >
                              {category.name_ar}
                            </h3>
                            <p className="text-sm text-slate-300">{category.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between mt-4">
                          <span className="text-sm text-slate-400">استعرض المنتجات</span>
                          <ArrowLeft className="w-5 h-5 text-blue-400 group-hover:-translate-x-2 transition-transform rtl-flip" />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-slate-900 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 
            className="text-3xl md:text-4xl font-bold mb-6"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
          >
            تواصل معنا الآن
          </h2>
          <p className="text-slate-300 mb-8 text-lg">
            فريقنا جاهز لمساعدتك في اختيار المنتجات المناسبة لاحتياجاتك
          </p>
          <a href="tel:738222517">
            <Button 
              size="lg" 
              className="bg-orange-500 hover:bg-orange-600 text-white px-10 py-6 text-lg"
              data-testid="cta-contact-btn"
            >
              <Phone className="w-5 h-5 ml-2" />
              اتصل بنا: <span dir="ltr" className="mr-2">738222517</span>
            </Button>
          </a>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
