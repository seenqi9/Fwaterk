import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, UserPlus, Trash2, Loader2, FileText, Package, Users, Wallet, Building2, BarChart3, Settings, ArrowRight, Power } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type UserData = {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  ownerId: string | null;
  isActive: boolean;
  permissions: {
    invoices: boolean;
    products: boolean;
    clients: boolean;
    companies: boolean;
    expenses: boolean;
    reports: boolean;
    settings: boolean;
    users: boolean;
  } | null;
};

export default function UsersPage() {
  const { user } = useAuth();
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [permissions, setPermissions] = useState({
    invoices: true,
    products: true,
    clients: true,
    companies: true,
    expenses: true,
    reports: true,
    settings: false,
    users: false
  });

  const { data: users, isLoading } = useQuery<UserData[]>({
    queryKey: ["/api/users"],
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/users", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "نجاح",
        description: "تم إنشاء المستخدم بنجاح",
      });
      setShowAddForm(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "نجاح",
        description: "تم حذف المستخدم بنجاح",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/users/${id}/toggle-active`);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "نجاح",
        description: data.isActive ? "تم تفعيل الحساب" : "تم تعطيل الحساب",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "خطأ",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setFirstName("");
    setLastName("");
    setEmail("");
    setIsAdmin(false);
    setPermissions({
      invoices: true,
      products: true,
      clients: true,
      companies: true,
      expenses: true,
      reports: true,
      settings: false,
      users: false
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createUserMutation.mutate({
      username,
      password,
      firstName,
      lastName,
      email,
      isAdmin,
      permissions
    });
  };

  const permissionConfig = [
    { key: "invoices", label: "الفواتير", icon: FileText, description: "إنشاء وإدارة الفواتير" },
    { key: "products", label: "المنتجات", icon: Package, description: "إدارة المخزون والمنتجات" },
    { key: "clients", label: "العملاء", icon: Users, description: "إدارة العملاء الأفراد" },
    { key: "companies", label: "الشركات", icon: Building2, description: "إدارة الشركات والمؤسسات" },
    { key: "expenses", label: "المصروفات", icon: Wallet, description: "تسجيل المصروفات" },
    { key: "reports", label: "التقارير", icon: BarChart3, description: "عرض التقارير والإحصائيات" },
    { key: "settings", label: "الإعدادات", icon: Settings, description: "تعديل إعدادات النظام" },
    { key: "users", label: "المستخدمين", icon: Users, description: "إدارة حسابات المستخدمين" },
  ];

  const isSuperAdmin = (user as any)?.isSuperAdmin === true;

  if (showAddForm) {
    return (
      <div className="space-y-6" dir="rtl">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => { setShowAddForm(false); resetForm(); }}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowRight className="w-4 h-4" />
            رجوع
          </Button>
          <div>
            <h1 className="text-2xl font-bold">إضافة مستخدم جديد</h1>
            <p className="text-muted-foreground">أدخل بيانات المستخدم الجديد وحدد صلاحياته</p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="username" className="text-right block">اسم المستخدم *</Label>
                  <Input 
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="text-right" 
                    placeholder="اسم المستخدم لتسجيل الدخول" 
                    data-testid="input-username"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-right block">كلمة المرور *</Label>
                  <Input 
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="text-right" 
                    placeholder="6 أحرف على الأقل" 
                    data-testid="input-password"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-right block">الاسم الأول</Label>
                  <Input 
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="text-right" 
                    data-testid="input-firstName"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-right block">الكنية</Label>
                  <Input 
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="text-right" 
                    data-testid="input-lastName"
                  />
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email" className="text-right block">البريد الإلكتروني</Label>
                  <Input 
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="text-right" 
                    data-testid="input-email"
                  />
                </div>
              </div>

              {isSuperAdmin && (
                <div className="flex flex-row-reverse items-center justify-end gap-3 rounded-lg border p-4 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
                  <Checkbox
                    id="isAdmin"
                    checked={isAdmin}
                    onCheckedChange={(checked) => setIsAdmin(checked as boolean)}
                    data-testid="checkbox-is-admin"
                  />
                  <div className="space-y-0.5 text-right">
                    <Label htmlFor="isAdmin" className="font-medium cursor-pointer text-blue-700 dark:text-blue-300">مدير مستقل</Label>
                    <p className="text-sm text-blue-600 dark:text-blue-400">سيكون له حساب مستقل ببيانات منفصلة ويستطيع إضافة موظفين</p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <p className="text-right text-base font-semibold">الصلاحيات</p>
                <div className="rounded-lg border bg-card">
                  {permissionConfig.map((perm, index) => {
                    const Icon = perm.icon;
                    const permKey = perm.key as keyof typeof permissions;
                    return (
                      <div 
                        key={perm.key} 
                        className={`flex items-center gap-3 p-3 ${index > 0 ? 'border-t' : ''}`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{perm.label}</p>
                          <p className="text-xs text-muted-foreground">{perm.description}</p>
                        </div>
                        <Switch
                          checked={permissions[permKey]}
                          onCheckedChange={(checked) => setPermissions(prev => ({ ...prev, [permKey]: checked }))}
                          data-testid={`switch-permission-${perm.key}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-row-reverse gap-3 pt-4">
                <Button type="submit" disabled={createUserMutation.isPending} className="gap-2" data-testid="button-submit-user">
                  {createUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  إضافة المستخدم
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowAddForm(false); resetForm(); }}>
                  إلغاء
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-3xl font-display font-bold text-foreground">المستخدمين</h1>
          <p className="text-muted-foreground mt-1">إدارة حسابات المستخدمين وصلاحياتهم.</p>
        </div>

        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => setShowAddForm(true)} data-testid="button-add-user">
          <UserPlus className="w-4 h-4" />
          إضافة مستخدم
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-right">المستخدم</TableHead>
                <TableHead className="text-right">اسم الدخول</TableHead>
                <TableHead className="text-right">البريد الإلكتروني</TableHead>
                <TableHead className="text-right">الدور</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="text-right">
                    <div className="flex items-center gap-3 flex-row-reverse">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {u.firstName?.[0] || u.username?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-semibold">{u.firstName} {u.lastName}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-mono text-muted-foreground">{u.username}</TableCell>
                  <TableCell className="text-right text-muted-foreground">{u.email || "-"}</TableCell>
                  <TableCell className="text-right">
                    {!u.ownerId ? (
                      <div className="flex items-center gap-2 justify-end text-blue-600 font-medium">
                        <span>مدير</span>
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">موظف</span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    {u.isActive !== false ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        مفعّل
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-sm">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        معطّل
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center gap-1 justify-end">
                      {isSuperAdmin && u.id !== user?.id && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => toggleActiveMutation.mutate(u.id)}
                          disabled={toggleActiveMutation.isPending}
                          data-testid={`button-toggle-user-${u.id}`}
                          title={u.isActive !== false ? "تعطيل الحساب" : "تفعيل الحساب"}
                        >
                          <Power className={`w-4 h-4 ${u.isActive !== false ? 'text-orange-500' : 'text-green-500'}`} />
                        </Button>
                      )}
                      {u.id !== user?.id && u.ownerId === user?.id && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => deleteUserMutation.mutate(u.id)}
                          disabled={deleteUserMutation.isPending}
                          data-testid={`button-delete-user-${u.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
