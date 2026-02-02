import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, ImagePlus, Package, Search } from "lucide-react";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const currencyLabels = {
  YER: "ريال يمني",
  SAR: "ريال سعودي"
};

const ProductsManagement = () => {
  const { getAuthHeaders } = useAuth();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    name_ar: "",
    description: "",
    price: 0,
    cost_price: 0,
    currency: "YER",
    category_id: "",
    image_url: "",
    stock: 0,
    is_active: true
  });

  const fetchData = useCallback(async () => {
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        axios.get(`${API_URL}/products`, { headers: getAuthHeaders() }),
        axios.get(`${API_URL}/categories`, { headers: getAuthHeaders() })
      ]);
      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error("حدث خطأ في تحميل البيانات");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleOpenDialog = (product = null) => {
    if (product) {
      setSelectedProduct(product);
      setFormData({
        name: product.name,
        name_ar: product.name_ar,
        description: product.description || "",
        price: product.price || 0,
        cost_price: product.cost_price || 0,
        currency: product.currency || "YER",
        category_id: product.category_id,
        image_url: product.image_url || "",
        stock: product.stock || 0,
        is_active: product.is_active !== false
      });
    } else {
      setSelectedProduct(null);
      setFormData({
        name: "",
        name_ar: "",
        description: "",
        price: 0,
        cost_price: 0,
        currency: "YER",
        category_id: categories[0]?.id || "",
        image_url: "",
        stock: 0,
        is_active: true
      });
    }
    setDialogOpen(true);
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploading(true);
    const formDataUpload = new FormData();
    formDataUpload.append('file', file);

    try {
      const response = await axios.post(`${API_URL}/upload/image`, formDataUpload, {
        headers: {
          ...getAuthHeaders(),
          'Content-Type': 'multipart/form-data'
        }
      });
      setFormData(prev => ({ ...prev, image_url: response.data.image_url }));
      toast.success("تم رفع الصورة بنجاح");
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في رفع الصورة");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.name_ar || !formData.category_id) {
      toast.error("يرجى ملء الحقول المطلوبة");
      return;
    }

    try {
      if (selectedProduct) {
        await axios.put(`${API_URL}/products/${selectedProduct.id}`, formData, {
          headers: getAuthHeaders()
        });
        toast.success("تم تحديث المنتج بنجاح");
      } else {
        await axios.post(`${API_URL}/products`, formData, {
          headers: getAuthHeaders()
        });
        toast.success("تم إضافة المنتج بنجاح");
      }
      setDialogOpen(false);
      fetchData();
    } catch (error) {
      console.error('Error saving product:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في حفظ المنتج");
    }
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;

    try {
      await axios.delete(`${API_URL}/products/${selectedProduct.id}`, {
        headers: getAuthHeaders()
      });
      toast.success("تم حذف المنتج بنجاح");
      setDeleteDialogOpen(false);
      setSelectedProduct(null);
      fetchData();
    } catch (error) {
      console.error('Error deleting product:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في حذف المنتج");
    }
  };

  const getCategoryName = (categoryId) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.name_ar || "غير محدد";
  };

  const getProfitMargin = (price, costPrice) => {
    if (!costPrice || costPrice === 0) return 0;
    return ((price - costPrice) / costPrice * 100).toFixed(1);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name_ar.includes(searchQuery) || 
                         product.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === "all" || product.category_id === filterCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <DashboardLayout>
      <div data-testid="products-management-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 
              className="text-2xl md:text-3xl font-bold text-gray-900"
              style={{ fontFamily: 'Changa, sans-serif' }}
            >
              إدارة المنتجات
            </h1>
            <p className="text-gray-500 mt-1">إضافة وتعديل وحذف المنتجات</p>
          </div>
          <Button 
            onClick={() => handleOpenDialog()}
            className="bg-primary-custom hover:bg-[#7a1526]"
            data-testid="add-product-btn"
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة منتج
          </Button>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 relative">
                <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder="البحث في المنتجات..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pr-10"
                  data-testid="search-products"
                />
              </div>
              <Select value={filterCategory} onValueChange={setFilterCategory}>
                <SelectTrigger className="w-full md:w-48" data-testid="filter-category">
                  <SelectValue placeholder="جميع الأقسام" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">جميع الأقسام</SelectItem>
                  {categories.map(cat => (
                    <SelectItem key={cat.id} value={cat.id}>{cat.name_ar}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-custom mx-auto"></div>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-12 text-center" data-testid="no-products-message">
                <Package className="w-16 h-16 mx-auto text-gray-300 mb-4" />
                <h3 className="font-semibold text-gray-700 mb-2">لا توجد منتجات</h3>
                <p className="text-gray-500 mb-4">ابدأ بإضافة منتج جديد</p>
                <Button onClick={() => handleOpenDialog()} variant="outline">
                  إضافة منتج
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>الصورة</th>
                      <th>اسم المنتج</th>
                      <th>القسم</th>
                      <th>سعر البيع</th>
                      <th>سعر التكلفة</th>
                      <th>هامش الربح</th>
                      <th>المخزون</th>
                      <th>الحالة</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <tr key={product.id} data-testid={`product-row-${product.id}`}>
                        <td>
                          <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden">
                            {product.image_url ? (
                              <img 
                                src={product.image_url} 
                                alt={product.name_ar}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center">
                                <Package className="w-6 h-6 text-gray-300" />
                              </div>
                            )}
                          </div>
                        </td>
                        <td>
                          <p className="font-medium">{product.name_ar}</p>
                          <p className="text-xs text-gray-500">{product.name}</p>
                        </td>
                        <td>{getCategoryName(product.category_id)}</td>
                        <td>
                          {product.price > 0 ? `${product.price.toLocaleString()} ${currencyLabels[product.currency] || 'ر.ي'}` : "-"}
                        </td>
                        <td>
                          {product.cost_price > 0 ? `${product.cost_price.toLocaleString()} ${currencyLabels[product.currency] || 'ر.ي'}` : "-"}
                        </td>
                        <td>
                          <span className={`font-bold ${getProfitMargin(product.price, product.cost_price) > 0 ? 'text-green-600' : 'text-gray-400'}`}>
                            {getProfitMargin(product.price, product.cost_price)}%
                          </span>
                        </td>
                        <td>{product.stock}</td>
                        <td>
                          <span className={`px-2 py-1 rounded-full text-xs ${
                            product.is_active ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                          }`}>
                            {product.is_active ? 'نشط' : 'غير نشط'}
                          </span>
                        </td>
                        <td>
                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => handleOpenDialog(product)}
                              data-testid={`edit-product-${product.id}`}
                            >
                              <Pencil className="w-4 h-4" />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="text-red-600 hover:bg-red-50"
                              onClick={() => {
                                setSelectedProduct(product);
                                setDeleteDialogOpen(true);
                              }}
                              data-testid={`delete-product-${product.id}`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="product-dialog">
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Changa, sans-serif' }}>
                {selectedProduct ? 'تعديل المنتج' : 'إضافة منتج جديد'}
              </DialogTitle>
              <DialogDescription>
                {selectedProduct ? 'قم بتعديل بيانات المنتج' : 'أدخل بيانات المنتج الجديد'}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم المنتج (عربي) *</Label>
                  <Input
                    value={formData.name_ar}
                    onChange={(e) => setFormData(prev => ({ ...prev, name_ar: e.target.value }))}
                    placeholder="اسم المنتج بالعربي"
                    required
                    data-testid="product-name-ar"
                  />
                </div>
                <div className="space-y-2">
                  <Label>اسم المنتج (إنجليزي)</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Product name"
                    data-testid="product-name-en"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="وصف المنتج"
                  rows={3}
                  data-testid="product-description"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>القسم *</Label>
                  <Select 
                    value={formData.category_id} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: value }))}
                  >
                    <SelectTrigger data-testid="product-category">
                      <SelectValue placeholder="اختر القسم" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map(cat => (
                        <SelectItem key={cat.id} value={cat.id}>{cat.name_ar}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>العملة</Label>
                  <Select 
                    value={formData.currency} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, currency: value }))}
                  >
                    <SelectTrigger data-testid="product-currency">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="YER">ريال يمني</SelectItem>
                      <SelectItem value="SAR">ريال سعودي</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label>سعر البيع</Label>
                  <Input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    min="0"
                    data-testid="product-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label>سعر التكلفة</Label>
                  <Input
                    type="number"
                    value={formData.cost_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, cost_price: parseFloat(e.target.value) || 0 }))}
                    placeholder="0"
                    min="0"
                    data-testid="product-cost-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label>المخزون</Label>
                  <Input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData(prev => ({ ...prev, stock: parseInt(e.target.value) || 0 }))}
                    placeholder="0"
                    min="0"
                    data-testid="product-stock"
                  />
                </div>
              </div>

              {/* Profit Margin Display */}
              {formData.cost_price > 0 && (
                <div className="p-3 bg-green-50 rounded-lg">
                  <p className="text-sm text-green-700">
                    هامش الربح: <span className="font-bold">{getProfitMargin(formData.price, formData.cost_price)}%</span>
                    {' '}({(formData.price - formData.cost_price).toLocaleString()} {currencyLabels[formData.currency]})
                  </p>
                </div>
              )}

              {/* Image Upload */}
              <div className="space-y-2">
                <Label>صورة المنتج</Label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <div 
                      className="image-upload-area"
                      onClick={() => document.getElementById('image-upload').click()}
                    >
                      <input
                        id="image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        data-testid="product-image-upload"
                      />
                      <ImagePlus className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                      <p className="text-sm text-gray-500">
                        {uploading ? 'جاري الرفع...' : 'اضغط لاختيار صورة'}
                      </p>
                    </div>
                  </div>
                  {formData.image_url && (
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-gray-100">
                      <img 
                        src={formData.image_url} 
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Active Status */}
              <div className="flex items-center gap-3">
                <Switch
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, is_active: checked }))}
                  data-testid="product-active"
                />
                <Label>المنتج نشط ومعروض في المتجر</Label>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="bg-primary-custom hover:bg-[#7a1526]" data-testid="save-product-btn">
                  {selectedProduct ? 'تحديث' : 'إضافة'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent data-testid="delete-dialog">
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Changa, sans-serif' }}>
                تأكيد الحذف
              </DialogTitle>
              <DialogDescription>
                هل أنت متأكد من حذف المنتج "{selectedProduct?.name_ar}"؟
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                data-testid="confirm-delete-btn"
              >
                حذف
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default ProductsManagement;
