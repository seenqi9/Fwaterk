import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { Settings as SettingsIcon, FileText, Calculator, Save } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Settings() {
  const { toast } = useToast();
  
  const [invoiceSettings, setInvoiceSettings] = useState({
    companyName: "فواتيرك",
    companyAddress: "المملكة العربية السعودية",
    companyPhone: "",
    companyEmail: "",
    logoUrl: "",
    invoicePrefix: "INV-",
    invoiceNotes: "شكرًا لتعاملكم معنا!",
    showLogo: true,
    showQRCode: false,
  });

  const [taxSettings, setTaxSettings] = useState({
    enableTax: true,
    taxName: "ضريبة القيمة المضافة",
    taxRate: "15",
    taxNumber: "",
    includeTaxInPrice: false,
    showTaxBreakdown: true,
  });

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
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="invoice-design" className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            تصميم الفاتورة
          </TabsTrigger>
          <TabsTrigger value="tax-settings" className="flex items-center gap-2">
            <Calculator className="w-4 h-4" />
            إعدادات الضريبة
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
                <h3 className="font-semibold text-right">خيارات العرض</h3>
                <div className="flex items-center justify-between">
                  <Switch
                    id="showLogo"
                    checked={invoiceSettings.showLogo}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, showLogo: checked })}
                    data-testid="switch-show-logo"
                  />
                  <Label htmlFor="showLogo" className="cursor-pointer">إظهار الشعار في الفاتورة</Label>
                </div>
                <div className="flex items-center justify-between">
                  <Switch
                    id="showQRCode"
                    checked={invoiceSettings.showQRCode}
                    onCheckedChange={(checked) => setInvoiceSettings({ ...invoiceSettings, showQRCode: checked })}
                    data-testid="switch-show-qrcode"
                  />
                  <Label htmlFor="showQRCode" className="cursor-pointer">إظهار رمز QR في الفاتورة</Label>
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
              <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                <Switch
                  id="enableTax"
                  checked={taxSettings.enableTax}
                  onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, enableTax: checked })}
                  data-testid="switch-enable-tax"
                />
                <div className="text-right">
                  <Label htmlFor="enableTax" className="cursor-pointer font-semibold">تفعيل الضريبة</Label>
                  <p className="text-sm text-muted-foreground">تفعيل أو تعطيل حساب الضريبة على الفواتير</p>
                </div>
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
                    <div className="flex items-center justify-between">
                      <Switch
                        id="includeTaxInPrice"
                        checked={taxSettings.includeTaxInPrice}
                        onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, includeTaxInPrice: checked })}
                        data-testid="switch-include-tax"
                      />
                      <Label htmlFor="includeTaxInPrice" className="cursor-pointer">الأسعار شاملة الضريبة</Label>
                    </div>
                    <div className="flex items-center justify-between">
                      <Switch
                        id="showTaxBreakdown"
                        checked={taxSettings.showTaxBreakdown}
                        onCheckedChange={(checked) => setTaxSettings({ ...taxSettings, showTaxBreakdown: checked })}
                        data-testid="switch-show-tax-breakdown"
                      />
                      <Label htmlFor="showTaxBreakdown" className="cursor-pointer">إظهار تفصيل الضريبة في الفاتورة</Label>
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
      </Tabs>
    </div>
  );
}
