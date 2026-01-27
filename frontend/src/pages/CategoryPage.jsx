import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import WhatsAppButton from "@/components/WhatsAppButton";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, ArrowRight, ImageOff, Smartphone, Zap, Hammer } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const categoryNames = {
  electronics: "الإلكترونيات",
  electricals: "الكهربائيات",
  building_materials: "مواد البناء",
};

const categoryColors = {
  electronics: { accent: "text-cyan-400", bg: "bg-cyan-500/20", border: "border-cyan-500/30" },
  electricals: { accent: "text-amber-400", bg: "bg-amber-500/20", border: "border-amber-500/30" },
  building_materials: { accent: "text-purple-400", bg: "bg-purple-500/20", border: "border-purple-500/30" },
};

const categoryIcons = {
  electronics: Smartphone,
  electricals: Zap,
  building_materials: Hammer,
};

const CategoryPage = () => {
  const { categoryId } = useParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  const colors = categoryColors[categoryId] || categoryColors.electronics;
  const CategoryIcon = categoryIcons[categoryId] || Smartphone;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const categoriesRes = await axios.get(`${API_URL}/categories`);
        const foundCategory = categoriesRes.data.find(c => c.name === categoryId);
        setCategory(foundCategory);
        
        if (foundCategory) {
          const productsRes = await axios.get(`${API_URL}/products?category_id=${foundCategory.id}`);
          setProducts(productsRes.data.filter(p => p.is_active));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchData();
  }, [categoryId]);

  const categoryName = category?.name_ar || categoryNames[categoryId] || categoryId;

  return (
    <div className="min-h-screen bg-[#0a0a0f]" data-testid="category-page">
      <Header />
      <WhatsAppButton />
      
      {/* Hero Header */}
      <section className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
            <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
            <ArrowRight className="w-4 h-4 rtl:rotate-180" />
            <span className={colors.accent}>{categoryName}</span>
          </div>
          
          <div className="flex items-center gap-6">
            <div className={`w-20 h-20 rounded-2xl ${colors.bg} flex items-center justify-center`}>
              <CategoryIcon className={`w-10 h-10 ${colors.accent}`} />
            </div>
            <div>
              <h1 
                className="text-4xl md:text-5xl font-black text-white"
                style={{ fontFamily: 'Tajawal, sans-serif' }}
                data-testid="category-title"
              >
                {categoryName}
              </h1>
              {category?.description && (
                <p className="text-gray-400 mt-2">{category.description}</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Products Grid - Horizontal Scroll on Mobile */}
      <section className="py-12 pb-24">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="aspect-square bg-white/5 rounded-2xl animate-pulse"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20 glass rounded-3xl" data-testid="no-products">
              <div className={`w-24 h-24 mx-auto ${colors.bg} rounded-full flex items-center justify-center mb-6`}>
                <Package className={`w-12 h-12 ${colors.accent}`} />
              </div>
              <h3 
                className="text-xl font-semibold text-white mb-2"
                style={{ fontFamily: 'Tajawal, sans-serif' }}
              >
                لا توجد منتجات حالياً
              </h3>
              <p className="text-gray-500 mb-6">سيتم إضافة منتجات جديدة قريباً</p>
              <Link to="/">
                <Button className="bg-gradient-to-r from-purple-600 to-cyan-600 hover:from-purple-700 hover:to-cyan-700 rounded-full">
                  العودة للرئيسية
                </Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-8">
                <p className="text-gray-400">
                  عرض <span className={`font-bold ${colors.accent}`}>{products.length}</span> منتج
                </p>
              </div>
              
              {/* Products Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {products.map((product, index) => (
                  <Link 
                    key={product.id} 
                    to={`/product/${product.id}`}
                    data-testid={`product-card-${product.id}`}
                    className="group"
                    style={{ animationDelay: `${index * 0.05}s` }}
                  >
                    <div className={`product-card h-full ${colors.border} animate-slide-up`}>
                      <div className="aspect-square relative bg-white/5 overflow-hidden">
                        {product.image_url ? (
                          <img 
                            src={product.image_url}
                            alt={product.name_ar}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                            onError={(e) => {
                              e.target.style.display = 'none';
                              e.target.nextSibling.style.display = 'flex';
                            }}
                          />
                        ) : null}
                        <div 
                          className={`w-full h-full flex items-center justify-center ${product.image_url ? 'hidden' : ''}`}
                        >
                          <ImageOff className="w-12 h-12 text-gray-600" />
                        </div>
                        {product.stock === 0 && (
                          <Badge className="absolute top-3 right-3 bg-red-500/90 text-white">غير متوفر</Badge>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 
                          className="font-semibold text-white mb-1 line-clamp-2 group-hover:text-purple-400 transition-colors"
                          style={{ fontFamily: 'Tajawal, sans-serif' }}
                        >
                          {product.name_ar}
                        </h3>
                        {product.description && (
                          <p className="text-sm text-gray-500 line-clamp-2 mb-3">
                            {product.description}
                          </p>
                        )}
                        {product.price > 0 && (
                          <p className={`text-lg font-bold ${colors.accent}`}>
                            {product.price.toLocaleString()} <span className="text-sm">ر.ي</span>
                          </p>
                        )}
                      </CardContent>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CategoryPage;
