import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FileText, Users, Package, BarChart3 } from "lucide-react";

export default function AuthPage() {
  const { user, loginMutation } = useAuth();
  const [, navigate] = useLocation();

  const [loginForm, setLoginForm] = useState({ username: "", password: "" });

  if (user) {
    navigate("/");
    return null;
  }

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    loginMutation.mutate(loginForm);
  };

  return (
    <div className="min-h-screen flex" dir="rtl">
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-primary">فواتيرك</CardTitle>
            <CardDescription>نظام إدارة الفواتير والمحاسبة</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-username">اسم المستخدم</Label>
                <Input
                  id="login-username"
                  data-testid="input-login-username"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder="أدخل اسم المستخدم"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">كلمة المرور</Label>
                <Input
                  id="login-password"
                  data-testid="input-login-password"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder="أدخل كلمة المرور"
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={loginMutation.isPending}
                data-testid="button-login"
              >
                {loginMutation.isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "تسجيل الدخول"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="hidden lg:flex flex-1 bg-primary text-primary-foreground p-12 flex-col justify-center">
        <div className="max-w-lg">
          <h1 className="text-4xl font-bold mb-6">مرحباً بك في فواتيرك</h1>
          <p className="text-xl mb-8 opacity-90">
            نظام محاسبة وإدارة فواتير متكامل يساعدك على إدارة أعمالك بكفاءة
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">فواتير متوافقة مع ZATCA</h3>
                <p className="text-sm opacity-80">إنشاء فواتير ضريبية مطابقة للمتطلبات السعودية</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">إدارة العملاء والشركات</h3>
                <p className="text-sm opacity-80">تتبع عملائك وشركائك التجاريين بسهولة</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <Package className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">إدارة المخزون</h3>
                <p className="text-sm opacity-80">تتبع منتجاتك وخصم المخزون تلقائياً</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">تقارير شاملة</h3>
                <p className="text-sm opacity-80">احصل على رؤية واضحة لأداء أعمالك</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
