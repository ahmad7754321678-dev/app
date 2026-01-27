import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, FolderOpen, ImagePlus } from "lucide-react";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const iconOptions = [
  { value: "Smartphone", label: "هاتف" },
  { value: "Zap", label: "كهرباء" },
  { value: "Hammer", label: "بناء" },
  { value: "Tv", label: "تلفاز" },
  { value: "Laptop", label: "لابتوب" },
  { value: "Home", label: "منزل" },
];

const CategoriesManagement = () => {
  const { getAuthHeaders, isAdmin } = useAuth();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    name: "",
    name_ar: "",
    description: "",
    icon: "Smartphone",
    image_url: ""
  });

  const fetchCategories = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/categories`, {
        headers: getAuthHeaders()
      });
      setCategories(response.data);
    } catch (error) {
      console.error('Error fetching categories:', error);
      toast.error("حدث خطأ في تحميل الأقسام");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handleOpenDialog = (category = null) => {
    if (category) {
      setSelectedCategory(category);
      setFormData({
        name: category.name,
        name_ar: category.name_ar,
        description: category.description || "",
        icon: category.icon || "Smartphone",
        image_url: category.image_url || ""
      });
    } else {
      setSelectedCategory(null);
      setFormData({
        name: "",
        name_ar: "",
        description: "",
        icon: "Smartphone",
        image_url: ""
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
    
    if (!formData.name || !formData.name_ar) {
      toast.error("يرجى ملء الحقول المطلوبة");
      return;
    }

    try {
      if (selectedCategory) {
        await axios.put(`${API_URL}/categories/${selectedCategory.id}`, formData, {
          headers: getAuthHeaders()
        });
        toast.success("تم تحديث القسم بنجاح");
      } else {
        await axios.post(`${API_URL}/categories`, formData, {
          headers: getAuthHeaders()
        });
        toast.success("تم إضافة القسم بنجاح");
      }
      setDialogOpen(false);
      fetchCategories();
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في حفظ القسم");
    }
  };

  const handleDelete = async () => {
    if (!selectedCategory) return;

    try {
      await axios.delete(`${API_URL}/categories/${selectedCategory.id}`, {
        headers: getAuthHeaders()
      });
      toast.success("تم حذف القسم بنجاح");
      setDeleteDialogOpen(false);
      setSelectedCategory(null);
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في حذف القسم");
    }
  };

  return (
    <DashboardLayout>
      <div data-testid="categories-management-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 
              className="text-2xl md:text-3xl font-bold text-slate-900"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              إدارة الأقسام
            </h1>
            <p className="text-slate-500 mt-1">إضافة وتعديل أقسام المتجر</p>
          </div>
          <Button 
            onClick={() => handleOpenDialog()}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="add-category-btn"
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة قسم
          </Button>
        </div>

        {/* Categories Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="h-48 bg-slate-200 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : categories.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <FolderOpen className="w-16 h-16 mx-auto text-slate-300 mb-4" />
              <h3 className="font-semibold text-slate-700 mb-2">لا توجد أقسام</h3>
              <p className="text-slate-500 mb-4">ابدأ بإضافة قسم جديد</p>
              <Button onClick={() => handleOpenDialog()} variant="outline">
                إضافة قسم
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Card key={category.id} className="overflow-hidden" data-testid={`category-card-${category.id}`}>
                <div className="aspect-video relative bg-slate-100">
                  {category.image_url ? (
                    <img 
                      src={category.image_url}
                      alt={category.name_ar}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <FolderOpen className="w-12 h-12 text-slate-300" />
                    </div>
                  )}
                </div>
                <CardContent className="p-4">
                  <h3 
                    className="font-semibold text-lg text-slate-900 mb-1"
                    style={{ fontFamily: 'Tajawal, sans-serif' }}
                  >
                    {category.name_ar}
                  </h3>
                  <p className="text-sm text-slate-500 mb-1">{category.name}</p>
                  {category.description && (
                    <p className="text-sm text-slate-600 line-clamp-2 mb-3">{category.description}</p>
                  )}
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => handleOpenDialog(category)}
                      className="flex-1"
                      data-testid={`edit-category-${category.id}`}
                    >
                      <Pencil className="w-4 h-4 ml-1" />
                      تعديل
                    </Button>
                    {isAdmin && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="text-red-600 hover:bg-red-50"
                        onClick={() => {
                          setSelectedCategory(category);
                          setDeleteDialogOpen(true);
                        }}
                        data-testid={`delete-category-${category.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent className="max-w-lg" aria-describedby="category-dialog-desc" data-testid="category-dialog">
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Tajawal, sans-serif' }}>
                {selectedCategory ? 'تعديل القسم' : 'إضافة قسم جديد'}
              </DialogTitle>
              <p id="category-dialog-desc" className="sr-only">نموذج إضافة أو تعديل قسم</p>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>اسم القسم (عربي) *</Label>
                  <Input
                    value={formData.name_ar}
                    onChange={(e) => setFormData(prev => ({ ...prev, name_ar: e.target.value }))}
                    placeholder="الإلكترونيات"
                    required
                    data-testid="category-name-ar"
                  />
                </div>
                <div className="space-y-2">
                  <Label>اسم القسم (إنجليزي) *</Label>
                  <Input
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="electronics"
                    required
                    data-testid="category-name-en"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>الوصف</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="وصف القسم"
                  rows={2}
                  data-testid="category-description"
                />
              </div>

              {/* Image Upload */}
              <div className="space-y-2">
                <Label>صورة القسم</Label>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <div 
                      className="image-upload-area"
                      onClick={() => document.getElementById('category-image-upload').click()}
                    >
                      <input
                        id="category-image-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="hidden"
                        data-testid="category-image-upload"
                      />
                      <ImagePlus className="w-8 h-8 mx-auto text-slate-400 mb-2" />
                      <p className="text-sm text-slate-500">
                        {uploading ? 'جاري الرفع...' : 'اضغط لاختيار صورة'}
                      </p>
                    </div>
                  </div>
                  {formData.image_url && (
                    <div className="w-24 h-24 rounded-lg overflow-hidden bg-slate-100">
                      <img 
                        src={formData.image_url} 
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="save-category-btn">
                  {selectedCategory ? 'تحديث' : 'إضافة'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent data-testid="delete-category-dialog">
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Tajawal, sans-serif' }}>
                تأكيد الحذف
              </DialogTitle>
            </DialogHeader>
            <p className="text-slate-600">
              هل أنت متأكد من حذف القسم "{selectedCategory?.name_ar}"؟
            </p>
            <p className="text-sm text-red-500">
              ملاحظة: لا يمكن حذف قسم يحتوي على منتجات
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                data-testid="confirm-delete-category-btn"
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

export default CategoriesManagement;
