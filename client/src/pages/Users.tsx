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
import { ShieldCheck, UserPlus, Trash2, Loader2, FileText, Package, Users, Wallet, Building2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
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
    expenses: boolean;
    users: boolean;
  } | null;
};

export default function UsersPage() {
  const { user } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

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
      setIsDialogOpen(false);
      form.reset();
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

  const form = useForm({
    defaultValues: {
      username: "",
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      isAdmin: false,
      permissions: {
        invoices: true,
        products: true,
        clients: true,
        expenses: true,
        users: false
      }
    }
  });

  const onSubmit = (data: any) => {
    createUserMutation.mutate(data);
  };

  const permissionConfig = [
    { key: "invoices", label: "الفواتير", icon: FileText, description: "إنشاء وإدارة الفواتير" },
    { key: "products", label: "المنتجات", icon: Package, description: "إدارة المخزون والمنتجات" },
    { key: "clients", label: "العملاء", icon: Building2, description: "إدارة العملاء والشركات" },
    { key: "expenses", label: "المصروفات", icon: Wallet, description: "تسجيل المصروفات" },
    { key: "users", label: "المستخدمين", icon: Users, description: "إدارة حسابات المستخدمين" },
  ];

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-3xl font-display font-bold text-foreground">المستخدمين</h1>
          <p className="text-muted-foreground mt-1">إدارة حسابات المستخدمين وصلاحياتهم.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20" data-testid="button-add-user">
              <UserPlus className="w-4 h-4" />
              إضافة مستخدم
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">إضافة مستخدم جديد</DialogTitle>
              <DialogDescription className="text-right">
                أدخل بيانات المستخدم الجديد وحدد صلاحياته
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="username"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>اسم المستخدم *</FormLabel>
                      <FormControl>
                        <Input {...field} className="text-right" placeholder="اسم المستخدم لتسجيل الدخول" data-testid="input-username" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>كلمة المرور *</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} className="text-right" placeholder="6 أحرف على الأقل" data-testid="input-password" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>الاسم الأول</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" data-testid="input-firstName" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="lastName"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>الكنية</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" data-testid="input-lastName" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className="text-right">
                      <FormLabel>البريد الإلكتروني</FormLabel>
                      <FormControl>
                        <Input type="email" {...field} className="text-right" data-testid="input-email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {(user as any)?.isSuperAdmin && (
                  <FormField
                    control={form.control}
                    name="isAdmin"
                    render={({ field }) => (
                      <FormItem className="flex flex-row-reverse items-center justify-end gap-3 rounded-lg border p-4 bg-muted/30">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            data-testid="checkbox-is-admin"
                          />
                        </FormControl>
                        <div className="space-y-0.5 text-right">
                          <FormLabel className="font-medium cursor-pointer">مدير مستقل</FormLabel>
                          <p className="text-sm text-muted-foreground">سيكون له حساب مستقل ببيانات منفصلة</p>
                        </div>
                      </FormItem>
                    )}
                  />
                )}

                <div className="space-y-3">
                  <FormLabel className="text-right block text-base font-semibold">الصلاحيات</FormLabel>
                  <div className="rounded-lg border bg-card overflow-hidden divide-y">
                    {permissionConfig.map((perm) => {
                      const Icon = perm.icon;
                      return (
                        <FormField
                          key={perm.key}
                          control={form.control}
                          name={`permissions.${perm.key}` as any}
                          render={({ field }) => (
                            <FormItem className="flex items-center gap-3 p-3 m-0">
                              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                                <Icon className="h-4 w-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <FormLabel className="font-medium cursor-pointer text-sm block">
                                  {perm.label}
                                </FormLabel>
                                <p className="text-xs text-muted-foreground truncate">{perm.description}</p>
                              </div>
                              <FormControl>
                                <Switch
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  data-testid={`switch-permission-${perm.key}`}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      );
                    })}
                  </div>
                </div>

                <DialogFooter className="flex-row-reverse gap-2">
                  <Button type="submit" disabled={createUserMutation.isPending} data-testid="button-submit-user">
                    {createUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "إضافة المستخدم"}
                  </Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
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
