import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, FileText, Users, Package, BarChart3 } from "lucide-react";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

export default function AuthPage() {
  const { user, loginMutation } = useAuth();
  const [, navigate] = useLocation();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';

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
    <div className={`min-h-screen flex ${isRTL ? '' : 'flex-row-reverse'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex-1 flex items-center justify-center p-8 bg-background relative">
        <div className="absolute top-4 right-4">
          <LanguageSwitcher />
        </div>
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl font-bold text-primary">{t('common.appName')}</CardTitle>
            <CardDescription>{t('auth.systemDescription', { defaultValue: isRTL ? 'نظام إدارة الفواتير والمحاسبة' : 'Invoice & Accounting Management System' })}</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-username">{t('auth.username')}</Label>
                <Input
                  id="login-username"
                  data-testid="input-login-username"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({ ...loginForm, username: e.target.value })}
                  placeholder={t('auth.usernamePlaceholder', { defaultValue: isRTL ? 'أدخل اسم المستخدم' : 'Enter username' })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password">{t('auth.password')}</Label>
                <Input
                  id="login-password"
                  data-testid="input-login-password"
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  placeholder={t('auth.passwordPlaceholder', { defaultValue: isRTL ? 'أدخل كلمة المرور' : 'Enter password' })}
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
                  t('auth.loginButton')
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <div className="hidden lg:flex flex-1 bg-primary text-primary-foreground p-12 flex-col justify-center">
        <div className="max-w-lg">
          <h1 className="text-4xl font-bold mb-6">{t('auth.welcomeTitle', { defaultValue: isRTL ? 'مرحباً بك في فواتيرك' : 'Welcome to Fawatirak' })}</h1>
          <p className="text-xl mb-8 opacity-90">
            {t('auth.welcomeSubtitle', { defaultValue: isRTL ? 'نظام محاسبة وإدارة فواتير متكامل يساعدك على إدارة أعمالك بكفاءة' : 'A complete accounting and invoicing system to help you manage your business efficiently' })}
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('auth.feature1Title', { defaultValue: isRTL ? 'فواتير متوافقة مع ZATCA' : 'ZATCA Compliant Invoices' })}</h3>
                <p className="text-sm opacity-80">{t('auth.feature1Desc', { defaultValue: isRTL ? 'إنشاء فواتير ضريبية مطابقة للمتطلبات السعودية' : 'Create tax invoices that meet Saudi requirements' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('auth.feature2Title', { defaultValue: isRTL ? 'إدارة العملاء والشركات' : 'Client & Company Management' })}</h3>
                <p className="text-sm opacity-80">{t('auth.feature2Desc', { defaultValue: isRTL ? 'تتبع عملائك وشركائك التجاريين بسهولة' : 'Easily track your clients and business partners' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <Package className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('auth.feature3Title', { defaultValue: isRTL ? 'إدارة المخزون' : 'Inventory Management' })}</h3>
                <p className="text-sm opacity-80">{t('auth.feature3Desc', { defaultValue: isRTL ? 'تتبع منتجاتك وخصم المخزون تلقائياً' : 'Track your products and auto-deduct stock' })}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="p-3 bg-primary-foreground/10 rounded-lg">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-semibold">{t('auth.feature4Title', { defaultValue: isRTL ? 'تقارير شاملة' : 'Comprehensive Reports' })}</h3>
                <p className="text-sm opacity-80">{t('auth.feature4Desc', { defaultValue: isRTL ? 'احصل على رؤية واضحة لأداء أعمالك' : 'Get clear insights into your business performance' })}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
