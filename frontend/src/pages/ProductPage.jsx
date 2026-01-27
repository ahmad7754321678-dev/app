import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Phone, ImageOff, Package, CheckCircle, MessageCircle } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const ProductPage = () => {
  const { productId } = useParams();
  const [product, setProduct] = useState(null);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const productRes = await axios.get(`${API_URL}/products/${productId}`);
        setProduct(productRes.data);
        
        const categoriesRes = await axios.get(`${API_URL}/categories`);
        const foundCategory = categoriesRes.data.find(c => c.id === productRes.data.category_id);
        setCategory(foundCategory);
      } catch (error) {
        console.error('Error fetching product:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [productId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="aspect-square bg-white/5 rounded-3xl animate-pulse"></div>
            <div className="space-y-4">
              <div className="h-10 bg-white/5 rounded-xl animate-pulse w-3/4"></div>
              <div className="h-8 bg-white/5 rounded-xl animate-pulse w-1/2"></div>
              <div className="h-32 bg-white/5 rounded-xl animate-pulse"></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-[#0a0a0f]">
        <Header />
        <div className="max-w-7xl mx-auto px-6 pt-32 pb-20 text-center">
          <div className="glass rounded-3xl p-12">
            <Package className="w-20 h-20 mx-auto text-purple-400 mb-6" />
            <h2 className="text-2xl font-bold text-white mb-4">المنتج غير موجود</h2>
            <Link to="/">
              <Button className="bg-gradient-to-r from-purple-600 to-cyan-600 rounded-full">
                العودة للرئيسية
              </Button>
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0f]" data-testid="product-page">
      <Header />
      <WhatsAppButton />
      
      {/* Breadcrumb */}
      <section className="pt-28 pb-4">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            {category && (
              <>
                <Link to={`/category/${category.name}`} className="hover:text-purple-400 transition-colors">
                  {category.name_ar}
                </Link>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </>
            )}
            <span className="text-white">{product.name_ar}</span>
          </div>
        </div>
      </section>

      {/* Product Details */}
      <section className="py-12 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Product Image */}
            <div className="glass rounded-3xl overflow-hidden aspect-square relative" data-testid="product-image">
              {product.image_url ? (
                <img 
                  src={product.image_url}
                  alt={product.name_ar}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling.style.display = 'flex';
                  }}
                />
              ) : null}
              <div 
                className={`w-full h-full flex flex-col items-center justify-center ${product.image_url ? 'hidden' : ''}`}
              >
                <ImageOff className="w-24 h-24 text-gray-600 mb-4" />
                <p className="text-gray-500">لا توجد صورة</p>
              </div>
              {product.stock === 0 && (
                <Badge className="absolute top-6 right-6 bg-red-500 text-lg py-2 px-6">غير متوفر</Badge>
              )}
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-center">
              <h1 
                className="text-4xl md:text-5xl font-black text-white mb-6"
                style={{ fontFamily: 'Tajawal, sans-serif' }}
                data-testid="product-name"
              >
                {product.name_ar}
              </h1>
              
              {product.price > 0 && (
                <p className="text-4xl font-bold gradient-text mb-8" data-testid="product-price">
                  {product.price.toLocaleString()} <span className="text-2xl">ر.ي</span>
                </p>
              )}

              {product.description && (
                <div className="mb-8">
                  <h3 className="font-semibold text-purple-400 mb-3">الوصف</h3>
                  <p className="text-gray-400 leading-relaxed text-lg" data-testid="product-description">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Stock Status */}
              <div className="mb-8">
                {product.stock > 0 ? (
                  <div className="flex items-center gap-3 text-green-400">
                    <CheckCircle className="w-6 h-6" />
                    <span className="text-lg">متوفر في المخزون ({product.stock} قطعة)</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 text-red-400">
                    <Package className="w-6 h-6" />
                    <span className="text-lg">غير متوفر حالياً</span>
                  </div>
                )}
              </div>

              {/* Contact CTA */}
              <div className="glass rounded-2xl p-6">
                <h3 
                  className="font-bold text-xl text-white mb-3"
                  style={{ fontFamily: 'Tajawal, sans-serif' }}
                >
                  للطلب والاستفسار
                </h3>
                <p className="text-gray-400 text-sm mb-6">
                  تواصل معنا الآن للحصول على أفضل العروض والأسعار
                </p>
                <div className="flex flex-col sm:flex-row gap-4">
                  <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button 
                      size="lg" 
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 rounded-xl"
                      data-testid="product-whatsapp-btn"
                    >
                      <MessageCircle className="w-5 h-5 ml-2" />
                      واتساب
                    </Button>
                  </a>
                  <a href="tel:738222517" className="flex-1">
                    <Button 
                      size="lg" 
                      variant="outline"
                      className="w-full border-purple-500/50 text-purple-400 hover:bg-purple-500/20 rounded-xl"
                      data-testid="product-contact-btn"
                    >
                      <Phone className="w-5 h-5 ml-2" />
                      <span dir="ltr" className="font-english">738222517</span>
                    </Button>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductPage;
