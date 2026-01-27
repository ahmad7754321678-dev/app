import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, ArrowRight, ImageOff } from "lucide-react";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const categoryNames = {
  electronics: "الإلكترونيات",
  electricals: "الكهربائيات",
  building_materials: "مواد البناء",
};

const CategoryPage = () => {
  const { categoryId } = useParams();
  const [products, setProducts] = useState([]);
  const [category, setCategory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch category info
        const categoriesRes = await axios.get(`${API_URL}/categories`);
        const foundCategory = categoriesRes.data.find(c => c.name === categoryId);
        setCategory(foundCategory);
        
        // Fetch products for this category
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
    <div className="min-h-screen bg-slate-50" data-testid="category-page">
      <Header />
      
      {/* Breadcrumb & Header */}
      <section className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center gap-2 text-sm text-slate-400 mb-4">
            <Link to="/" className="hover:text-white transition-colors">الرئيسية</Link>
            <ArrowRight className="w-4 h-4 rtl-flip" />
            <span className="text-white">{categoryName}</span>
          </div>
          <h1 
            className="text-3xl md:text-4xl font-bold"
            style={{ fontFamily: 'Tajawal, sans-serif' }}
            data-testid="category-title"
          >
            {categoryName}
          </h1>
          {category?.description && (
            <p className="text-slate-300 mt-2">{category.description}</p>
          )}
        </div>
      </section>

      {/* Products Grid */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <div key={i} className="h-80 bg-slate-200 rounded-xl animate-pulse"></div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20" data-testid="no-products">
              <div className="w-24 h-24 mx-auto bg-slate-200 rounded-full flex items-center justify-center mb-6">
                <Package className="w-12 h-12 text-slate-400" />
              </div>
              <h3 
                className="text-xl font-semibold text-slate-700 mb-2"
                style={{ fontFamily: 'Tajawal, sans-serif' }}
              >
                لا توجد منتجات حالياً
              </h3>
              <p className="text-slate-500 mb-6">سيتم إضافة منتجات جديدة قريباً</p>
              <Link to="/">
                <Button variant="outline">العودة للرئيسية</Button>
              </Link>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-6">
                <p className="text-slate-600">
                  عرض <span className="font-semibold text-slate-900">{products.length}</span> منتج
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {products.map((product) => (
                  <Link 
                    key={product.id} 
                    to={`/product/${product.id}`}
                    data-testid={`product-card-${product.id}`}
                  >
                    <Card className="product-card h-full">
                      <div className="aspect-square relative bg-slate-100">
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
                          className={`w-full h-full flex items-center justify-center ${product.image_url ? 'hidden' : ''}`}
                        >
                          <ImageOff className="w-12 h-12 text-slate-300" />
                        </div>
                        {product.stock === 0 && (
                          <Badge className="absolute top-3 left-3 bg-red-500">غير متوفر</Badge>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 
                          className="font-semibold text-slate-900 mb-1 line-clamp-2"
                          style={{ fontFamily: 'Tajawal, sans-serif' }}
                        >
                          {product.name_ar}
                        </h3>
                        {product.description && (
                          <p className="text-sm text-slate-500 line-clamp-2 mb-3">
                            {product.description}
                          </p>
                        )}
                        {product.price > 0 && (
                          <p className="text-lg font-bold text-blue-600">
                            {product.price.toLocaleString()} ر.ي
                          </p>
                        )}
                      </CardContent>
                    </Card>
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
