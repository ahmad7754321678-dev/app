import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import DashboardLayout from "@/components/DashboardLayout";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Users, Shield, Eye, Briefcase } from "lucide-react";
import { toast } from "sonner";

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const roleLabels = {
  admin: { label: "مدير", icon: Shield, color: "bg-red-100 text-red-700" },
  employee: { label: "موظف", icon: Briefcase, color: "bg-blue-100 text-blue-700" },
  viewer: { label: "مشاهد", icon: Eye, color: "bg-gray-100 text-gray-700" }
};

const UsersManagement = () => {
  const { getAuthHeaders, user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  
  const [formData, setFormData] = useState({
    username: "",
    full_name: "",
    password: "",
    role: "viewer"
  });

  const fetchUsers = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/users`, {
        headers: getAuthHeaders()
      });
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error("حدث خطأ في تحميل المستخدمين");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleOpenDialog = (user = null) => {
    if (user) {
      setSelectedUser(user);
      setFormData({
        username: user.username,
        full_name: user.full_name,
        password: "",
        role: user.role
      });
    } else {
      setSelectedUser(null);
      setFormData({
        username: "",
        full_name: "",
        password: "",
        role: "viewer"
      });
    }
    setDialogOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.username || !formData.full_name) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    if (!selectedUser && !formData.password) {
      toast.error("يرجى إدخال كلمة المرور");
      return;
    }

    try {
      if (selectedUser) {
        const updateData = {
          full_name: formData.full_name,
          role: formData.role
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await axios.put(`${API_URL}/users/${selectedUser.id}`, updateData, {
          headers: getAuthHeaders()
        });
        toast.success("تم تحديث المستخدم بنجاح");
      } else {
        await axios.post(`${API_URL}/users`, formData, {
          headers: getAuthHeaders()
        });
        toast.success("تم إضافة المستخدم بنجاح");
      }
      setDialogOpen(false);
      fetchUsers();
    } catch (error) {
      console.error('Error saving user:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في حفظ المستخدم");
    }
  };

  const handleDelete = async () => {
    if (!selectedUser) return;

    try {
      await axios.delete(`${API_URL}/users/${selectedUser.id}`, {
        headers: getAuthHeaders()
      });
      toast.success("تم حذف المستخدم بنجاح");
      setDeleteDialogOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (error) {
      console.error('Error deleting user:', error);
      toast.error(error.response?.data?.detail || "حدث خطأ في حذف المستخدم");
    }
  };

  return (
    <DashboardLayout>
      <div data-testid="users-management-page">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <h1 
              className="text-2xl md:text-3xl font-bold text-slate-900"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              إدارة المستخدمين
            </h1>
            <p className="text-slate-500 mt-1">إضافة وتعديل صلاحيات المستخدمين</p>
          </div>
          <Button 
            onClick={() => handleOpenDialog()}
            className="bg-blue-600 hover:bg-blue-700"
            data-testid="add-user-btn"
          >
            <Plus className="w-4 h-4 ml-2" />
            إضافة مستخدم
          </Button>
        </div>

        {/* Users Table */}
        <Card>
          <CardContent className="p-0">
            {loading ? (
              <div className="p-8 text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : users.length === 0 ? (
              <div className="p-12 text-center">
                <Users className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                <h3 className="font-semibold text-slate-700 mb-2">لا يوجد مستخدمين</h3>
                <p className="text-slate-500 mb-4">ابدأ بإضافة مستخدم جديد</p>
                <Button onClick={() => handleOpenDialog()} variant="outline">
                  إضافة مستخدم
                </Button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>اسم المستخدم</th>
                      <th>الاسم الكامل</th>
                      <th>الصلاحية</th>
                      <th>الإجراءات</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((user) => {
                      const roleInfo = roleLabels[user.role] || roleLabels.viewer;
                      const RoleIcon = roleInfo.icon;
                      
                      return (
                        <tr key={user.id} data-testid={`user-row-${user.id}`}>
                          <td>
                            <p className="font-medium font-mono">{user.username}</p>
                          </td>
                          <td>{user.full_name}</td>
                          <td>
                            <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs ${roleInfo.color}`}>
                              <RoleIcon className="w-3 h-3" />
                              {roleInfo.label}
                            </span>
                          </td>
                          <td>
                            <div className="flex gap-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => handleOpenDialog(user)}
                                data-testid={`edit-user-${user.id}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              {user.id !== currentUser?.id && (
                                <Button 
                                  size="sm" 
                                  variant="outline"
                                  className="text-red-600 hover:bg-red-50"
                                  onClick={() => {
                                    setSelectedUser(user);
                                    setDeleteDialogOpen(true);
                                  }}
                                  data-testid={`delete-user-${user.id}`}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </Button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Roles Info */}
        <Card className="mt-6">
          <CardContent className="p-6">
            <h3 
              className="font-semibold text-slate-900 mb-4"
              style={{ fontFamily: 'Tajawal, sans-serif' }}
            >
              شرح الصلاحيات
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-red-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Shield className="w-5 h-5 text-red-600" />
                  <span className="font-semibold text-red-700">مدير</span>
                </div>
                <p className="text-sm text-red-600">صلاحيات كاملة - إدارة المنتجات والأقسام والمستخدمين</p>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Briefcase className="w-5 h-5 text-blue-600" />
                  <span className="font-semibold text-blue-700">موظف</span>
                </div>
                <p className="text-sm text-blue-600">إدارة المنتجات والأقسام فقط</p>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <Eye className="w-5 h-5 text-gray-600" />
                  <span className="font-semibold text-gray-700">مشاهد</span>
                </div>
                <p className="text-sm text-gray-600">مشاهدة البيانات فقط بدون تعديل</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Add/Edit Dialog */}
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent data-testid="user-dialog">
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Tajawal, sans-serif' }}>
                {selectedUser ? 'تعديل المستخدم' : 'إضافة مستخدم جديد'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label>اسم المستخدم *</Label>
                <Input
                  value={formData.username}
                  onChange={(e) => setFormData(prev => ({ ...prev, username: e.target.value }))}
                  placeholder="username"
                  disabled={!!selectedUser}
                  className="font-mono"
                  data-testid="user-username"
                />
              </div>
              
              <div className="space-y-2">
                <Label>الاسم الكامل *</Label>
                <Input
                  value={formData.full_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, full_name: e.target.value }))}
                  placeholder="الاسم الكامل"
                  data-testid="user-fullname"
                />
              </div>
              
              <div className="space-y-2">
                <Label>{selectedUser ? 'كلمة المرور الجديدة (اتركها فارغة للإبقاء على القديمة)' : 'كلمة المرور *'}</Label>
                <Input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  placeholder="••••••••"
                  data-testid="user-password"
                />
              </div>
              
              <div className="space-y-2">
                <Label>الصلاحية *</Label>
                <Select 
                  value={formData.role} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, role: value }))}
                >
                  <SelectTrigger data-testid="user-role">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="admin">مدير</SelectItem>
                    <SelectItem value="employee">موظف</SelectItem>
                    <SelectItem value="viewer">مشاهد</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  إلغاء
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700" data-testid="save-user-btn">
                  {selectedUser ? 'تحديث' : 'إضافة'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <DialogContent data-testid="delete-user-dialog">
            <DialogHeader>
              <DialogTitle style={{ fontFamily: 'Tajawal, sans-serif' }}>
                تأكيد الحذف
              </DialogTitle>
            </DialogHeader>
            <p className="text-slate-600">
              هل أنت متأكد من حذف المستخدم "{selectedUser?.full_name}"؟
            </p>
            <DialogFooter>
              <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
                إلغاء
              </Button>
              <Button 
                variant="destructive" 
                onClick={handleDelete}
                data-testid="confirm-delete-user-btn"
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

export default UsersManagement;
