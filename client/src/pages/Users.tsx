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
import { ShieldCheck, UserPlus, Trash2, Loader2, FileText, Package, Users, Wallet, Building2, BarChart3, Settings, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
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
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const { toast } = useToast();
  
  // Form state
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
      setIsSheetOpen(false);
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

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-3xl font-display font-bold text-foreground">المستخدمين</h1>
          <p className="text-muted-foreground mt-1">إدارة حسابات المستخدمين وصلاحياتهم.</p>
        </div>

        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => setIsSheetOpen(true)} data-testid="button-add-user">
          <UserPlus className="w-4 h-4" />
          إضافة مستخدم
        </Button>
      </div>

      <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
        <SheetContent side="left" className="w-[400px] sm:w-[500px] overflow-y-auto" dir="rtl">
          <SheetHeader>
            <SheetTitle className="text-right">إضافة مستخدم جديد</SheetTitle>
            <SheetDescription className="text-right">
              أدخل بيانات المستخدم الجديد وحدد صلاحياته
            </SheetDescription>
          </SheetHeader>
          
          <form onSubmit={handleSubmit} className="space-y-6 mt-6">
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
            
            <div className="grid grid-cols-2 gap-4">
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
            </div>
            
            <div className="space-y-2">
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

            {(user as any)?.isSuperAdmin && (
              <div className="flex flex-row-reverse items-center justify-end gap-3 rounded-lg border p-4 bg-muted/30">
                <Checkbox
                  id="isAdmin"
                  checked={isAdmin}
                  onCheckedChange={(checked) => setIsAdmin(checked as boolean)}
                  data-testid="checkbox-is-admin"
                />
                <div className="space-y-0.5 text-right">
                  <Label htmlFor="isAdmin" className="font-medium cursor-pointer">مدير مستقل</Label>
                  <p className="text-sm text-muted-foreground">سيكون له حساب مستقل ببيانات منفصلة</p>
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

            <div className="flex flex-row-reverse gap-2 pt-4">
              <Button type="submit" disabled={createUserMutation.isPending} data-testid="button-submit-user">
                {createUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إضافة المستخدم"}
              </Button>
              <Button type="button" variant="outline" onClick={() => setIsSheetOpen(false)}>إلغاء</Button>
            </div>
          </form>
        </SheetContent>
      </Sheet>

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
                    {u.id !== user?.id && (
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
