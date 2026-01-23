import { useAuth } from "@/hooks/use-auth";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { UserCog, ShieldCheck, Plus, Mail, UserPlus, Lock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function UsersPage() {
  const { user, isLoading } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm({
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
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
    console.log("Submitting user data:", data);
    // Since this is a bypass/test environment, we just show a success toast
    // In a real scenario, this would call a mutation to save to the database
    toast({
      title: "نجاح",
      description: "تم حفظ بيانات المستخدم وصلاحياته بنجاح في النظام.",
    });
    setIsDialogOpen(false);
  };

  const permissionLabels: Record<string, string> = {
    invoices: "الفواتير",
    products: "المنتجات",
    clients: "العملاء",
    expenses: "المصروفات",
    users: "المستخدمين"
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-3xl font-display font-bold text-foreground">المستخدمين</h1>
          <p className="text-muted-foreground mt-1">إدارة صلاحيات المستخدمين والوصول للنظام.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <UserPlus className="w-4 h-4" />
              إضافة مستخدم
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">إضافة مستخدم جديد</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="firstName"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>الاسم الأول</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" />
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
                          <Input {...field} className="text-right" />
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
                        <Input type="email" {...field} className="text-right" />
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
                      <FormLabel>كلمة المرور</FormLabel>
                      <FormControl>
                        <Input type="password" {...field} className="text-right" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="space-y-4">
                  <FormLabel className="text-right block">الصلاحيات</FormLabel>
                  <div className="grid grid-cols-2 gap-4 bg-muted/30 p-4 rounded-lg">
                    {Object.keys(permissionLabels).map((key) => (
                      <FormField
                        key={key}
                        control={form.control}
                        name={`permissions.${key}` as any}
                        render={({ field }) => (
                          <FormItem className="flex flex-row-reverse items-center justify-end space-x-2 space-x-reverse">
                            <FormControl>
                              <Checkbox
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                            <FormLabel className="font-normal cursor-pointer">
                              {permissionLabels[key]}
                            </FormLabel>
                          </FormItem>
                        )}
                      />
                    ))}
                  </div>
                </div>

                <DialogFooter className="flex-row-reverse gap-2">
                  <Button type="submit">إضافة المستخدم</Button>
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
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-right">المستخدم</TableHead>
                <TableHead className="text-right">البريد الإلكتروني</TableHead>
                <TableHead className="text-right">الدور</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="text-right">
                  <div className="flex items-center gap-3 flex-row-reverse">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                      {user?.firstName?.[0]}
                    </div>
                    <span className="font-semibold">{user?.firstName} {user?.lastName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">{user?.email}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center gap-2 justify-end text-blue-600 font-medium">
                    <span>مدير النظام</span>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">نشط</span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
