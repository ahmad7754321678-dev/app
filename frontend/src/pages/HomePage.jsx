import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { Truck, Shield, Clock, HeadphonesIcon, ArrowLeft, Smartphone, Zap, Hammer } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const iconMap = {
  Smartphone: Smartphone,
  Zap: Zap,
  Hammer: Hammer,
};

const defaultImages = {
  electronics: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600",
  electricals: "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?w=600",
  building_materials: "https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=600",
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
    { icon: Truck, title: "توصيل سريع", description: "توصيل لجميع المناطق" },
    { icon: Shield, title: "ضمان الجودة", description: "منتجات أصلية 100%" },
    { icon: Clock, title: "خدمة 24/7", description: "نعمل على مدار الساعة" },
    { icon: HeadphonesIcon, title: "دعم فني", description: "فريق متخصص لمساعدتك" },
  ];

  return (
    <div className="min-h-screen bg-white" data-testid="home-page">
      <Header />
      <WhatsAppButton />
      
      {/* Hero Section */}
      <section className="hero-section" data-testid="hero-section">
        <div className="max-w-7xl mx-auto px-6 py-16 md:py-24 relative z-10">
          <div className="max-w-2xl mr-auto md:mr-0 md:ml-auto text-right">
            <img 
              src="/images/logo.svg" 
              alt="الفوتيان للتجارة العامة والتوكيلات" 
              className="h-20 md:h-24 mb-6 brightness-0 invert"
            />
            <h1 
              className="text-3xl md:text-4xl lg:text-5xl font-black text-white mb-6"
              style={{ fontFamily: 'Changa, sans-serif' }}
            >
              الفوتيان للتجارة العامة والتوكيلات
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed">
              وجهتكم الأولى للإلكترونيات ومواد البناء والكهربائيات والطاقة بأسعار منافسة وجودة عالية
            </p>
            <a href="#categories">
              <Button 
                className="btn-outline text-lg px-8 py-6"
                data-testid="browse-products-btn"
              >
                تصفح المنتجات
                <ArrowLeft className="w-5 h-5 mr-2 rtl:rotate-180" />
              </Button>
            </a>
          </div>
        </div>
        
        {/* Hero Image */}
        <div className="hero-image-container hidden lg:flex items-center justify-center">
          <img 
            src="/images/logo.svg" 
            alt="الفوتيان" 
            className="h-48 brightness-0 invert opacity-30"
          />
        </div>
      </section>

      {/* Features Section */}
      <section className="py-12 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <div key={index} className="feature-card">
                <div className="feature-icon">
                  <feature.icon className="w-7 h-7" />
                </div>
                <h3 className="font-bold text-gray-800 mb-1" style={{ fontFamily: 'Changa, sans-serif' }}>
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-500">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section id="categories" className="categories-section" data-testid="categories-section">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 
              className="text-3xl md:text-4xl font-black text-gray-900 mb-4"
              style={{ fontFamily: 'Changa, sans-serif' }}
            >
              الأقسام الرئيسية
            </h2>
            <p className="text-gray-600 max-w-xl mx-auto">
              اكتشف مجموعتنا الواسعة من المنتجات عالية الجودة في مختلف الأقسام
            </p>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {categories.map((category) => {
                const IconComponent = iconMap[category.icon] || Smartphone;
                const imageUrl = category.image_url || defaultImages[category.name] || defaultImages.electronics;
                
                return (
                  <Link 
                    key={category.id} 
                    to={`/category/${category.name}`}
                    className="category-card group"
                    data-testid={`category-card-${category.name}`}
                  >
                    <div className="relative overflow-hidden">
                      <img 
                        src={imageUrl}
                        alt={category.name_ar}
                        className="w-full h-52 object-cover group-hover:scale-105 transition-transform duration-500"
                        onError={(e) => {
                          e.target.src = defaultImages.electronics;
                        }}
                      />
                      <div className="absolute top-4 right-4 w-12 h-12 bg-white rounded-lg flex items-center justify-center shadow-lg">
                        <IconComponent className="w-6 h-6 text-primary-custom" />
                      </div>
                    </div>
                    <div className="category-card-content">
                      <h3 
                        className="text-xl font-bold text-gray-900 mb-2"
                        style={{ fontFamily: 'Changa, sans-serif' }}
                      >
                        {category.name_ar}
                      </h3>
                      <p className="text-gray-500 text-sm mb-4">{category.description}</p>
                      <span className="text-primary-custom font-medium inline-flex items-center gap-2 group-hover:gap-3 transition-all">
                        تصفح القسم
                        <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 
            className="text-3xl md:text-4xl font-black text-gray-900 mb-6"
            style={{ fontFamily: 'Changa, sans-serif' }}
          >
            تواصل معنا
          </h2>
          <p className="text-gray-600 mb-8 text-lg">
            فريقنا جاهز لمساعدتك في اختيار المنتجات المناسبة لاحتياجاتك
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer">
              <Button 
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-6 text-lg rounded-lg"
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
                variant="outline"
                className="border-2 border-primary-custom text-primary-custom hover:bg-primary-custom hover:text-white px-8 py-6 text-lg rounded-lg"
                data-testid="cta-call-btn"
              >
                اتصل بنا: <span dir="ltr" className="mr-2">738222517</span>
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
