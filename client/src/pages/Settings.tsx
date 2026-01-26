import { useState, useRef } from "react";
import { useTranslation } from "react-i18next";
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
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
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
      toast({ title: t('common.success'), description: t('messages.updateSuccess') });
      setPasswordForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    },
    onError: (error: Error) => {
      toast({ title: t('common.error'), description: error.message, variant: "destructive" });
    },
  });

  const handleChangePassword = () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast({ title: t('common.error'), description: t('messages.required'), variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast({ title: t('common.error'), description: t('messages.error'), variant: "destructive" });
      return;
    }
    if (passwordForm.newPassword.length < 6) {
      toast({ title: t('common.error'), description: t('messages.error'), variant: "destructive" });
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
        toast({ title: t('common.error'), description: t('messages.error'), variant: "destructive" });
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setInvoiceSettings({ ...invoiceSettings, logoUrl: base64 });
        toast({ title: t('common.success'), description: t('messages.saveSuccess') });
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
    toast({ title: t('common.success'), description: t('messages.updateSuccess') });
  };

  const handleSaveInvoiceSettings = () => {
    localStorage.setItem('invoiceSettings', JSON.stringify(invoiceSettings));
    toast({ title: t('common.success'), description: t('messages.saveSuccess') });
  };

  const handleSaveTaxSettings = () => {
    localStorage.setItem('taxSettings', JSON.stringify(taxSettings));
    toast({ title: t('common.success'), description: t('messages.saveSuccess') });
  };

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={isRTL ? "text-right" : "text-left"}>
        <h1 className="text-3xl font-display font-bold text-foreground flex items-center gap-3">
          <SettingsIcon className="w-8 h-8" />
          {t('settings.title')}
        </h1>
        <p className="text-muted-foreground mt-1">{t('settings.subtitle')}</p>
      </div>

      <Tabs defaultValue="invoice-design" className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-lg">
          <TabsTrigger value="invoice-design" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            {t('settings.invoiceDesign')}
          </TabsTrigger>
          <TabsTrigger value="tax-settings" className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            {t('settings.taxSettings')}
          </TabsTrigger>
          <TabsTrigger value="account" className="flex items-center gap-2">
            <KeyRound className="w-4 h-4" />
            {t('settings.account')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="invoice-design" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className={isRTL ? "text-right" : "text-left"}>{t('settings.invoiceDesign')}</CardTitle>
              <CardDescription className={isRTL ? "text-right" : "text-left"}>
                {t('settings.subtitle')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="companyName" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.companyName')}</Label>
                  <Input
                    id="companyName"
                    value={invoiceSettings.companyName}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyName: e.target.value })}
                    className={isRTL ? "text-right" : "text-left"}
                    data-testid="input-company-name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyPhone" className={isRTL ? "text-right block" : "text-left block"}>{t('common.phone') || 'Phone'}</Label>
                  <Input
                    id="companyPhone"
                    value={invoiceSettings.companyPhone}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyPhone: e.target.value })}
                    className={isRTL ? "text-right" : "text-left"}
                    data-testid="input-company-phone"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="companyEmail" className={isRTL ? "text-right block" : "text-left block"}>{t('common.email') || 'Email'}</Label>
                  <Input
                    id="companyEmail"
                    type="email"
                    value={invoiceSettings.companyEmail}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyEmail: e.target.value })}
                    className={isRTL ? "text-right" : "text-left"}
                    data-testid="input-company-email"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="invoicePrefix" className={isRTL ? "text-right block" : "text-left block"}>{t('invoices.invoiceNumber')}</Label>
                  <Input
                    id="invoicePrefix"
                    value={invoiceSettings.invoicePrefix}
                    onChange={(e) => setInvoiceSettings({ ...invoiceSettings, invoicePrefix: e.target.value })}
                    className={isRTL ? "text-right" : "text-left"}
                    placeholder="INV-"
                    data-testid="input-invoice-prefix"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="companyAddress" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.companyAddress')}</Label>
                <Textarea
                  id="companyAddress"
                  value={invoiceSettings.companyAddress}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, companyAddress: e.target.value })}
                  className={isRTL ? "text-right resize-none" : "text-left resize-none"}
                  rows={2}
                  data-testid="input-company-address"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="invoiceNotes" className={isRTL ? "text-right block" : "text-left block"}>{t('common.notes')}</Label>
                <Textarea
                  id="invoiceNotes"
                  value={invoiceSettings.invoiceNotes}
                  onChange={(e) => setInvoiceSettings({ ...invoiceSettings, invoiceNotes: e.target.value })}
                  className={isRTL ? "text-right resize-none" : "text-left resize-none"}
                  rows={2}
                  data-testid="input-invoice-notes"
                />
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className={`font-semibold ${isRTL ? 'text-right' : 'text-left'} flex items-center gap-2`}>
                  <Upload className="w-5 h-5" />
                  {t('settings.logoUpload')}
                </h3>
                <div className="flex flex-col items-center gap-4 p-6 border-2 border-dashed rounded-lg bg-muted/30">
                  {invoiceSettings.logoUrl ? (
                    <div className="relative">
                      <img 
                        src={invoiceSettings.logoUrl} 
                        alt={t('settings.logoUpload')}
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
                    <div className={`${isRTL ? 'text-right' : 'text-left'} text-center`}>
                      <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground">{t('messages.loading') || 'Upload your logo'}</p>
                      <p className="text-xs text-muted-foreground">PNG, JPG - 2MB max</p>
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
                    {invoiceSettings.logoUrl ? t('settings.removeLogo') : t('settings.logoUpload')}
                  </Button>
                </div>
              </div>

              <div className="space-y-4 border-t pt-4">
                <h3 className={`font-semibold ${isRTL ? 'text-right' : 'text-left'} flex items-center gap-2`}>
                  <Palette className="w-5 h-5" />
                  {t('settings.colorScheme')}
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
                    <Label className={isRTL ? "text-right block text-sm" : "text-left block text-sm"}>{t('settings.primaryColor')}</Label>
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
                          <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <p className="text-sm font-medium">{t('settings.primaryColor')}</p>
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
                    <Label className={isRTL ? "text-right block text-sm" : "text-left block text-sm"}>{t('settings.secondaryColor')}</Label>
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
                          <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <p className="text-sm font-medium">{t('settings.secondaryColor')}</p>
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
                    <Label className={isRTL ? "text-right block text-sm" : "text-left block text-sm"}>{t('settings.accentColor')}</Label>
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
                          <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                            <p className="text-sm font-medium">{t('settings.accentColor')}</p>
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
                <h3 className={`font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.displayOptions')}</h3>
                <div className="flex items-center gap-3">
                  <Label htmlFor="showLogo" className={`cursor-pointer flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.showLogo')}</Label>
                  <Switch
                    id="showLogo"
                    checked={invoiceSettings.showLogo}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, showLogo: checked })}
                    data-testid="switch-show-logo"
                  />
                </div>
                <div className="flex items-center gap-3">
                  <Label htmlFor="showQRCode" className={`cursor-pointer flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.showQR')}</Label>
                  <Switch
                    id="showQRCode"
                    checked={invoiceSettings.showQRCode}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, showQRCode: checked })}
                    data-testid="switch-show-qrcode"
                  />
                </div>
              </div>

              <div className={`flex ${isRTL ? 'justify-start' : 'justify-start'} pt-4`}>
                <Button onClick={handleSaveInvoiceSettings} className="flex items-center gap-2" data-testid="button-save-invoice-settings">
                  <Save className="w-4 h-4" />
                  {t('common.save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tax-settings" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className={isRTL ? "text-right" : "text-left"}>{t('settings.taxSettings')}</CardTitle>
              <CardDescription className={isRTL ? "text-right" : "text-left"}>
                {t('settings.subtitle')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-4 p-4 bg-muted rounded-lg">
                <div className={`flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>
                  <Label htmlFor="enableTax" className="cursor-pointer font-semibold">{t('settings.enableTax')}</Label>
                  <p className="text-sm text-muted-foreground">{t('messages.error') || 'Toggle tax on or off'}</p>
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
                      <Label htmlFor="taxName" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.taxName')}</Label>
                      <Input
                        id="taxName"
                        value={taxSettings.taxName}
                        onChange={(e) => setTaxSettings({ ...taxSettings, taxName: e.target.value })}
                        className={isRTL ? "text-right" : "text-left"}
                        data-testid="input-tax-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="taxRate" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.taxRate')}</Label>
                      <Input
                        id="taxRate"
                        type="number"
                        value={taxSettings.taxRate}
                        onChange={(e) => setTaxSettings({ ...taxSettings, taxRate: e.target.value })}
                        className={isRTL ? "text-right" : "text-left"}
                        min="0"
                        max="100"
                        data-testid="input-tax-rate"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="taxNumber" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.taxNumber')}</Label>
                    <Input
                      id="taxNumber"
                      value={taxSettings.taxNumber}
                      onChange={(e) => setTaxSettings({ ...taxSettings, taxNumber: e.target.value })}
                      className={isRTL ? "text-right" : "text-left"}
                      placeholder="Enter tax number"
                      data-testid="input-tax-number"
                    />
                  </div>

                  <div className="space-y-4 border-t pt-4">
                    <h3 className={`font-semibold ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.taxOptions')}</h3>
                    <div className="flex items-center gap-3">
                      <Label htmlFor="includeTaxInPrice" className={`cursor-pointer flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.includeTaxInPrice')}</Label>
                      <Switch
                        id="includeTaxInPrice"
                        checked={taxSettings.includeTaxInPrice}
                        onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, includeTaxInPrice: checked })}
                        data-testid="switch-include-tax"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <Label htmlFor="showTaxBreakdown" className={`cursor-pointer flex-1 ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.showTaxBreakdown')}</Label>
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

              <div className={`flex ${isRTL ? 'justify-start' : 'justify-start'} pt-4`}>
                <Button onClick={handleSaveTaxSettings} className="flex items-center gap-2" data-testid="button-save-tax-settings">
                  <Save className="w-4 h-4" />
                  {t('common.save')}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="account" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className={isRTL ? "text-right" : "text-left"}>{t('settings.account')}</CardTitle>
              <CardDescription className={isRTL ? "text-right" : "text-left"}>
                {t('settings.subtitle')}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg border bg-muted/30 p-4 space-y-2">
                <Label className="text-muted-foreground text-sm">{t('settings.companyInfo')}</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-muted-foreground">{t('common.name')}:</span>
                    <p className="font-medium">{user?.username}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">{t('common.name')}:</span>
                    <p className="font-medium">{user?.firstName} {user?.lastName}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <Label className={`text-base font-semibold block ${isRTL ? 'text-right' : 'text-left'}`}>{t('settings.changePassword')}</Label>
                <div className="grid gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="currentPassword" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.currentPassword')}</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={passwordForm.currentPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                      className={`${isRTL ? "text-right" : "text-left"} max-w-md`}
                      data-testid="input-current-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="newPassword" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.newPassword')}</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={passwordForm.newPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                      className={`${isRTL ? "text-right" : "text-left"} max-w-md`}
                      placeholder="6+ characters"
                      data-testid="input-new-password"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword" className={isRTL ? "text-right block" : "text-left block"}>{t('settings.confirmPassword')}</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={passwordForm.confirmPassword}
                      onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                      className={`${isRTL ? "text-right" : "text-left"} max-w-md`}
                      data-testid="input-confirm-password"
                    />
                  </div>
                </div>
                <div className={`flex ${isRTL ? 'justify-start' : 'justify-start'} pt-2`}>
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
                    {t('settings.changePassword')}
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
