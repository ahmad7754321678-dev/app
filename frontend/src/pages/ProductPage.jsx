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
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="aspect-square bg-gray-200 rounded-xl animate-pulse"></div>
            <div className="space-y-4">
              <div className="h-10 bg-gray-200 rounded animate-pulse w-3/4"></div>
              <div className="h-8 bg-gray-200 rounded animate-pulse w-1/2"></div>
              <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <Package className="w-20 h-20 mx-auto text-gray-300 mb-6" />
          <h2 className="text-2xl font-bold text-gray-700 mb-4">المنتج غير موجود</h2>
          <Link to="/">
            <Button className="bg-primary-custom hover:bg-[#7a1526]">العودة للرئيسية</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50" data-testid="product-page">
      <Header />
      <WhatsAppButton />
      
      {/* Breadcrumb */}
      <section className="bg-white border-b py-4">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Link to="/" className="hover:text-primary-custom transition-colors">الرئيسية</Link>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            {category && (
              <>
                <Link to={`/category/${category.name}`} className="hover:text-primary-custom transition-colors">
                  {category.name_ar}
                </Link>
                <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </>
            )}
            <span className="text-gray-900">{product.name_ar}</span>
          </div>
        </div>
      </section>

      {/* Product Details */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Product Image */}
            <div className="bg-white rounded-xl overflow-hidden shadow-sm aspect-square relative" data-testid="product-image">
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
                className={`w-full h-full flex flex-col items-center justify-center bg-gray-100 ${product.image_url ? 'hidden' : ''}`}
              >
                <ImageOff className="w-20 h-20 text-gray-300 mb-4" />
                <p className="text-gray-400">لا توجد صورة</p>
              </div>
              {product.stock === 0 && (
                <Badge className="absolute top-4 right-4 bg-red-500 text-lg py-2 px-4">غير متوفر</Badge>
              )}
            </div>

            {/* Product Info */}
            <div>
              <h1 
                className="text-3xl md:text-4xl font-bold text-gray-900 mb-4"
                style={{ fontFamily: 'Tajawal, sans-serif' }}
                data-testid="product-name"
              >
                {product.name_ar}
              </h1>
              
              {product.price > 0 && (
                <p className="text-3xl font-bold text-primary-custom mb-6" data-testid="product-price">
                  {product.price.toLocaleString()} ر.ي
                </p>
              )}

              {product.description && (
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-700 mb-2">الوصف</h3>
                  <p className="text-gray-600 leading-relaxed" data-testid="product-description">
                    {product.description}
                  </p>
                </div>
              )}

              {/* Stock Status */}
              <div className="mb-8">
                {product.stock > 0 ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span>متوفر في المخزون ({product.stock} قطعة)</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-red-500">
                    <Package className="w-5 h-5" />
                    <span>غير متوفر حالياً</span>
                  </div>
                )}
              </div>

              {/* Contact CTA */}
              <div className="bg-white rounded-xl p-6 shadow-sm border">
                <h3 
                  className="font-bold text-lg text-gray-900 mb-3"
                  style={{ fontFamily: 'Tajawal, sans-serif' }}
                >
                  للطلب والاستفسار
                </h3>
                <p className="text-gray-500 text-sm mb-4">
                  تواصل معنا الآن للحصول على أفضل العروض والأسعار
                </p>
                <div className="flex flex-col sm:flex-row gap-3">
                  <a href="https://wa.me/967738222517" target="_blank" rel="noopener noreferrer" className="flex-1">
                    <Button 
                      className="w-full bg-green-500 hover:bg-green-600"
                      data-testid="product-whatsapp-btn"
                    >
                      <MessageCircle className="w-5 h-5 ml-2" />
                      واتساب
                    </Button>
                  </a>
                  <a href="tel:738222517" className="flex-1">
                    <Button 
                      variant="outline"
                      className="w-full border-primary-custom text-primary-custom hover:bg-primary-custom hover:text-white"
                      data-testid="product-contact-btn"
                    >
                      <Phone className="w-5 h-5 ml-2" />
                      <span dir="ltr">738222517</span>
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
