import { useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, FileText, Calculator, Save, Upload, X, Palette, KeyRound, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/use-auth";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { HexColorPicker } from "react-colorful";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

const colorPresets = [
  { name: "أزرق", primary: "#3B82F6", secondary: "#60A5FA", accent: "#1D4ED8" },
  { name: "أخضر", primary: "#10B981", secondary: "#34D399", accent: "#059669" },
  { name: "بنفسجي", primary: "#8B5CF6", secondary: "#A78BFA", accent: "#7C3AED" },
  { name: "أحمر", primary: "#EF4444", secondary: "#F87171", accent: "#DC2626" },
  { name: "برتقالي", primary: "#F97316", secondary: "#FB923C", accent: "#EA580C" },
  { name: "وردي", primary: "#EC4899", secondary: "#F472B6", accent: "#DB2777" },
  { name: "رمادي", primary: "#6B7280", secondary: "#9CA3AF", accent: "#4B5563" },
  { name: "ذهبي", primary: "#D97706", secondary: "#FBBF24", accent: "#B45309" },
];

export default function Settings() {
  const { toast } = useToast();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const res = await apiRequest("PATCH", "/api/user/password", data);
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message);
      }
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "نجاح", description: "تم تغيير كلمة المرور بنجاح" });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: (error: Error) => {
      toast({ title: "خطأ", description: error.message, variant: "destructive" });
    },
  });

  const handleChangePassword = () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast({ title: "خطأ", description: "جميع الحقول مطلوبة", variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ title: "خطأ", description: "كلمة المرور الجديدة غير متطابقة", variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast({ title: "خطأ", description: "كلمة المرور يجب أن تكون 6 أحرف على الأقل", variant: "destructive" });
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword,
    });
  };
  
  const [invoiceSettings, setInvoiceSettings] = useState(() => {
    const saved = localStorage.getItem('invoiceSettings');
    return saved ? JSON.parse(saved) : {
      companyName: "فواتيرك",
      companyAddress: "المملكة العربية السعودية",
      companyPhone: "",
      companyEmail: "",
      logoUrl: "",
      invoicePrefix: "INV-",
      invoiceNotes: "شكرًا لتعاملكم معنا!",
      showLogo: true,
      showQRCode: false,
      primaryColor: "#3B82F6",
      secondaryColor: "#60A5FA",
      accentColor: "#1D4ED8",
    };
  });

  const [taxSettings, setTaxSettings] = useState({
    enableTax: true,
    taxName: "ضريبة القيمة المضافة",
    taxRate: "15",
    taxNumber: "",
    includeTaxInPrice: false,
    showTaxBreakdown: true,
  });

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast({ title: "خطأ", description: "حجم الملف يجب أن يكون أقل من 2 ميجابايت", variant: "destructive" });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setInvoiceSettings({ ...invoiceSettings, logoUrl: base64 });
        toast({ title: "نجاح", description: "تم رفع الشعار بنجاح" });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveLogo = () => {
    setInvoiceSettings({ ...invoiceSettings, logoUrl: "" });
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const applyColorPreset = (preset: typeof colorPresets[0]) => {
    setInvoiceSettings({
      ...invoiceSettings,
      primaryColor: preset.primary,
      secondaryColor: preset.secondary,
      accentColor: preset.accent,
    });
    toast({ title: "نجاح", description: `تم تطبيق نظام الألوان "${preset.name}"` });
  };

  const handleSaveInvoiceSettings = () => {
    localStorage.setItem('invoiceSettings', JSON.stringify(invoiceSettings));
    toast({ title: "نجاح", description: "تم حفظ إعدادات الفاتورة بنجاح" });
  };

  const handleSaveTaxSettings = () => {
    localStorage.setItem('taxSettings', JSON.stringify(taxSettings));
    toast({ title: "نجاح", description: "تم حفظ إعدادات الضريبة بنجاح" });
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="text-right">
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <SettingsIcon className="w-8 h-8" />
          الإعدادات
        </h1>
        <p className="text-muted-foreground mt-1">إدارة إعدادات النظام والفواتير والضرائب.</p>
      </div>

      <Tabs defaultValue="invoice-design" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="invoice-design" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            تصميم الفاتورة
          </TabsTrigger>
          <TabsTrigger value="tax-settings" className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            إعدادات الضريبة
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center gap-2">
            <KeyRound className="w-4 h-4" />
            الحساب
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invoice-design" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-right">تصميم الفاتورة</CardTitle>
              <CardDescription className="text-right">
                تخصيص مظهر الفواتير وإضافة معلومات الشركة
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="companyName" className="text-right block">اسم الشركة</Label>
                  <Input
                    id="companyName"
                    value={invoiceSettings.companyName}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyName: e.target.value })}
                    className="text-right"
                    data-testid="input-company-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyPhone" className="text-right block">رقم الهاتف</Label>
                  <Input
                    id="companyPhone"
                    value={invoiceSettings.companyPhone}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyPhone: e.target.value })}
                    className="text-right"
                    data-testid="input-company-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyEmail" className="text-right block">البريد الإلكتروني</Label>
                  <Input
                    id="companyEmail"
                    type="email"
                    value={invoiceSettings.companyEmail}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyEmail: e.target.value })}
                    className="text-right"
                    data-testid="input-company-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invoicePrefix" className="text-right block">بادئة رقم الفاتورة</Label>
                  <Input
                    id="invoicePrefix"
                    value={invoiceSettings.invoicePrefix}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, invoicePrefix: e.target.value })}
                    className="text-right"
                    placeholder="INV-"
                    data-testid="input-invoice-prefix"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyAddress" className="text-right block">عنوان الشركة</Label>
                <Textarea
                  id="companyAddress"
                  value={invoiceSettings.companyAddress}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyAddress: e.target.value })}
                  className="text-right resize-none"
                  rows={2}
                  data-testid="input-company-address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoiceNotes" className="text-right block">ملاحظات أسفل الفاتورة</Label>
                <Textarea
                  id="invoiceNotes"
                  value={invoiceSettings.invoiceNotes}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, invoiceNotes: e.target.value })}
                  className="text-right resize-none"
                  rows={2}
                  data-testid="input-invoice-notes"
                />
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold text-right flex items-center gap-2">
                  <Upload className="w-5 h-5" />
                  الشعار
                </h3>
                <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed rounded-lg bg-muted/30">
                  {invoiceSettings.logoUrl ? (
                    <div className="relative">
                      <img 
                        src={invoiceSettings.logoUrl} 
                        alt="شعار الشركة" 
                        className="max-w-[200px] max-h-[100px] object-contain rounded-lg shadow-md"
                      />
                      <Button
                        variant="destructive"
                        size="icon"
                        className="absolute -top-2 -left-2 h-6 w-6"
                        onClick={handleRemoveLogo}
                        data-testid="button-remove-logo"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="text-center">
                      <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">اضغط لرفع الشعار</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG - أقل من 2 ميجابايت</p>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleLogoUpload}
                    className="hidden"
                    id="logo-upload"
                    data-testid="input-logo-upload"
                  />
                  <Button
                    variant="outline"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2"
                    data-testid="button-upload-logo"
                  >
                    <Upload className="w-4 h-4" />
                    {invoiceSettings.logoUrl ? "تغيير الشعار" : "رفع الشعار"}
                  </Button>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold text-right flex items-center gap-2">
                  <Palette className="w-5 h-5" />
                  ألوان الفاتورة
                </h3>
                <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
                  {colorPresets.map((preset) => (
                    <button
                      key={preset.name}
                      onClick={() => applyColorPreset(preset)}
                      className="flex flex-col items-center gap-1 p-2 rounded-lg border hover:bg-muted transition-colors"
                      data-testid={`color-preset-${preset.name}`}
                    >
                      <div 
                        className="w-8 h-8 rounded-full shadow-md border-2 border-white"
                        style={{ backgroundColor: preset.primary }}
                      />
                      <span className="text-xs">{preset.name}</span>
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label className="text-right block text-sm">اللون الرئيسي</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors cursor-pointer"
                          data-testid="button-primary-color"
                        >
                          <div 
                            className="w-10 h-10 rounded-lg shadow-inner border-2 border-white"
                            style={{ backgroundColor: invoiceSettings.primaryColor || "#3B82F6" }}
                          />
                          <div className="flex-1 text-right">
                            <p className="text-sm font-medium">اللون الرئيسي</p>
                            <p className="text-xs text-muted-foreground font-mono" dir="ltr">{invoiceSettings.primaryColor || "#3B82F6"}</p>
                          </div>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-4" align="start">
                        <div className="space-y-3">
                          <HexColorPicker 
                            color={invoiceSettings.primaryColor || "#3B82F6"} 
                            onChange={(color) => setInvoiceSettings({ ...invoiceSettings, primaryColor: color })}
                          />
                          <Input
                            value={invoiceSettings.primaryColor || "#3B82F6"}
                            onChange={(e) => setInvoiceSettings({ ...invoiceSettings, primaryColor: e.target.value })}
                            className="text-center font-mono text-sm"
                            dir="ltr"
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-right block text-sm">اللون الثانوي</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors cursor-pointer"
                          data-testid="button-secondary-color"
                        >
                          <div 
                            className="w-10 h-10 rounded-lg shadow-inner border-2 border-white"
                            style={{ backgroundColor: invoiceSettings.secondaryColor || "#60A5FA" }}
                          />
                          <div className="flex-1 text-right">
                            <p className="text-sm font-medium">اللون الثانوي</p>
                            <p className="text-xs text-muted-foreground font-mono" dir="ltr">{invoiceSettings.secondaryColor || "#60A5FA"}</p>
                          </div>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-4" align="start">
                        <div className="space-y-3">
                          <HexColorPicker 
                            color={invoiceSettings.secondaryColor || "#60A5FA"} 
                            onChange={(color) => setInvoiceSettings({ ...invoiceSettings, secondaryColor: color })}
                          />
                          <Input
                            value={invoiceSettings.secondaryColor || "#60A5FA"}
                            onChange={(e) => setInvoiceSettings({ ...invoiceSettings, secondaryColor: e.target.value })}
                            className="text-center font-mono text-sm"
                            dir="ltr"
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                  <div className="space-y-2">
                    <Label className="text-right block text-sm">لون التمييز</Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          className="w-full flex items-center gap-3 p-3 rounded-lg border hover:bg-muted transition-colors cursor-pointer"
                          data-testid="button-accent-color"
                        >
                          <div 
                            className="w-10 h-10 rounded-lg shadow-inner border-2 border-white"
                            style={{ backgroundColor: invoiceSettings.accentColor || "#1D4ED8" }}
                          />
                          <div className="flex-1 text-right">
                            <p className="text-sm font-medium">لون التمييز</p>
                            <p className="text-xs text-muted-foreground font-mono" dir="ltr">{invoiceSettings.accentColor || "#1D4ED8"}</p>
                          </div>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-4" align="start">
                        <div className="space-y-3">
                          <HexColorPicker 
                            color={invoiceSettings.accentColor || "#1D4ED8"} 
                            onChange={(color) => setInvoiceSettings({ ...invoiceSettings, accentColor: color })}
                          />
                          <Input
                            value={invoiceSettings.accentColor || "#1D4ED8"}
                            onChange={(e) => setInvoiceSettings({ ...invoiceSettings, accentColor: e.target.value })}
                            className="text-center font-mono text-sm"
                            dir="ltr"
                          />
                        </div>
                      </PopoverContent>
                    </Popover>
                  </div>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className="font-semibold text-right">خيارات العرض</h3>
                <div className="flex items-center gap-3">
                  <Label htmlFor="showLogo" className="cursor-pointer flex-1 text-right">إظهار الشعار في الفاتورة</Label>
                  <Switch
                    id="showLogo"
                    checked={invoiceSettings.showLogo}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, showLogo: checked })}
                    data-testid="switch-show-logo"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Label htmlFor="showQRCode" className="cursor-pointer flex-1 text-right">إظهار رمز QR في الفاتورة</Label>
                  <Switch
                    id="showQRCode"
                    checked={invoiceSettings.showQRCode}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, showQRCode: checked })}
                    data-testid="switch-show-qrcode"
                  />
                </div>
              </div>

              <div className="flex justify-start pt-4">
                <Button onClick={handleSaveInvoiceSettings} className="flex items-center gap-2" data-testid="button-save-invoice-settings">
                  <Save className="w-4 h-4" />
                  حفظ الإعدادات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax-settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-right">إعدادات الضريبة</CardTitle>
              <CardDescription className="text-right">
                تكوين إعدادات ضريبة القيمة المضافة والضرائب الأخرى
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className="flex-1 text-right">
                  <Label htmlFor="enableTax" className="cursor-pointer font-semibold">تفعيل الضريبة</Label>
                  <p className="text-sm text-muted-foreground">تفعيل أو تعطيل حساب الضريبة على الفواتير</p>
                </div>
                <Switch
                  id="enableTax"
                  checked={taxSettings.enableTax}
                  onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, enableTax: checked })}
                  data-testid="switch-enable-tax"
                />
              </div>

              {taxSettings.enableTax && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="taxName" className="text-right block">اسم الضريبة</Label>
                      <Input
                        id="taxName"
                        value={taxSettings.taxName}
                        onChange={(e) => setTaxSettings({ ...taxSettings, taxName: e.target.value })}
                        className="text-right"
                        data-testid="input-tax-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="taxRate" className="text-right block">نسبة الضريبة (%)</Label>
                      <Input
                        id="taxRate"
                        type="number"
                        value={taxSettings.taxRate}
                        onChange={(e) => setTaxSettings({ ...taxSettings, taxRate: e.target.value })}
                        className="text-right"
                        min="0"
                        max="100"
                        data-testid="input-tax-rate"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxNumber" className="text-right block">الرقم الضريبي</Label>
                    <Input
                      id="taxNumber"
                      value={taxSettings.taxNumber}
                      onChange={(e) => setTaxSettings({ ...taxSettings, taxNumber: e.target.value })}
                      className="text-right"
                      placeholder="أدخل الرقم الضريبي للشركة"
                      data-testid="input-tax-number"
                    />
                  </div>

                  <div className="space-y-4 border-t pt-4">
                    <h3 className="font-semibold text-right">خيارات الضريبة</h3>
                    <div className="flex items-center gap-3">
                      <Label htmlFor="includeTaxInPrice" className="cursor-pointer flex-1 text-right">الأسعار شاملة الضريبة</Label>
                      <Switch
                        id="includeTaxInPrice"
                        checked={taxSettings.includeTaxInPrice}
                        onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, includeTaxInPrice: checked })}
                        data-testid="switch-include-tax"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <Label htmlFor="showTaxBreakdown" className="cursor-pointer flex-1 text-right">إظهار تفصيل الضريبة في الفاتورة</Label>
                      <Switch
                        id="showTaxBreakdown"
                        checked={taxSettings.showTaxBreakdown}
                        onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, showTaxBreakdown: checked })}
                        data-testid="switch-show-tax-breakdown"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-start pt-4">
                <Button onClick={handleSaveTaxSettings} className="flex items-center gap-2" data-testid="button-save-tax-settings">
                  <Save className="w-4 h-4" />
                  حفظ الإعدادات
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-right">إعدادات الحساب</CardTitle>
              <CardDescription className="text-right">
                إدارة بيانات حسابك وتغيير كلمة المرور
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
                <Label className="text-muted-foreground text-sm">معلومات الحساب</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-muted-foreground">اسم المستخدم:</span>
                    <p className="font-medium">{user?.username}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">الاسم:</span>
                    <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label className="text-base font-semibold block">تغيير كلمة المرور</Label>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className="text-right block">كلمة المرور الحالية</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className="text-right max-w-md"
                      data-testid="input-current-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className="text-right block">كلمة المرور الجديدة</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className="text-right max-w-md"
                      placeholder="6 أحرف على الأقل"
                      data-testid="input-new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className="text-right block">تأكيد كلمة المرور الجديدة</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      className="text-right max-w-md"
                      data-testid="input-confirm-password"
                    />
                  </div>
                </div>
                <div className="flex justify-start pt-2">
                  <Button 
                    onClick={handleChangePassword} 
                    disabled={changePasswordMutation.isPending}
                    className="flex items-center gap-2"
                    data-testid="button-change-password"
                  >
                    {changePasswordMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <KeyRound className="w-4 h-4" />
                    )}
                    تغيير كلمة المرور
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
