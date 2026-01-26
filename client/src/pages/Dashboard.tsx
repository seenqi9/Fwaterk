import { useState } from "react";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { useInvoices } from "@/hooks/use-invoices";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Award
} from "lucide-react";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  CartesianGrid 
} from "recharts";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";

interface TopSellingProduct {
  productId: number | null;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [showPartialDialog, setShowPartialDialog] = useState(false);
  const [, setLocation] = useLocation();

  const { data: topSellingProducts = [] } = useQuery<TopSellingProduct[]>({
    queryKey: ["/api/reports/top-selling"],
  });

  const partialPaymentInvoices = invoices?.filter(inv => inv.status === "PARTIAL") || [];
  const partialPaymentTotal = partialPaymentInvoices.reduce((sum, inv) => {
    const total = parseFloat(inv.totalAmount || "0");
    const paid = parseFloat(inv.paidAmount || "0");
    return sum + (total - paid);
  }, 0);

  const chartData = [
    { name: t('dashboard.totalRevenue'), amount: stats?.totalRevenue || 0 },
    { name: t('dashboard.totalExpenses'), amount: stats?.totalExpenses || 0 },
    { name: t('dashboard.netProfit'), amount: stats?.netProfit || 0 },
  ];

  if (statsLoading || invoicesLoading) {
    return (
      <div className="space-y-8" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-[400px] rounded-xl" />
      </div>
    );
  }

  return (
    <div className="space-y-8" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className={isRTL ? "text-right" : "text-left"}>
        <h1 className="text-3xl font-display font-bold text-foreground">{t('dashboard.title')}</h1>
        <p className="text-muted-foreground mt-2">{t('dashboard.subtitle')}</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{t('dashboard.totalRevenue')}</CardTitle>
            <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className={isRTL ? "text-right" : "text-left"}>
            <div className="text-2xl font-bold text-foreground">{Number(stats?.totalRevenue).toFixed(2)} {t('dashboard.sar')}</div>
            <p className={`text-xs text-muted-foreground mt-1 flex items-center ${isRTL ? 'justify-end' : 'justify-start'}`}>
              <ArrowUpRight className={`h-3 w-3 ${isRTL ? 'ml-1' : 'mr-1'} text-green-500`} /> 
              {t('dashboard.fromLastMonth', { defaultValue: isRTL ? '+12.5% من الشهر الماضي' : '+12.5% from last month' })}
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي المصروفات</CardTitle>
            <div className="h-8 w-8 rounded-full bg-red-100 flex items-center justify-center">
              <TrendingDown className="h-4 w-4 text-red-600" />
            </div>
          </CardHeader>
          <CardContent className="text-right">
            <div className="text-2xl font-bold text-foreground">{Number(stats?.totalExpenses).toFixed(2)} ر.س</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center justify-end">
              <ArrowDownRight className="h-3 w-3 ml-1 text-red-500" /> 
              -2.4% من الشهر الماضي
            </p>
          </CardContent>
        </Card>

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">صافي الربح</CardTitle>
            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
              <DollarSign className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="text-right">
            <div className="text-2xl font-bold text-foreground">{Number(stats?.netProfit).toFixed(2)} ر.س</div>
            <p className="text-xs text-muted-foreground mt-1">
              حساب الهامش الإجمالي
            </p>
          </CardContent>
        </Card>

        <Card 
          className="shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-orange-300"
          onClick={() => setShowPartialDialog(true)}
          data-testid="card-partial-invoices"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">فواتير الدفع الجزئي</CardTitle>
            <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
              <Clock className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent className="text-right">
            <div className="text-2xl font-bold text-foreground">{partialPaymentInvoices.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              المتبقي: {partialPaymentTotal.toLocaleString()} ر.س
            </p>
          </CardContent>
        </Card>

        <Card 
          className="shadow-sm hover:shadow-md transition-shadow cursor-pointer hover:border-purple-300"
          onClick={() => setLocation("/top-selling")}
          data-testid="card-top-selling"
        >
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">الأعلى مبيعًا</CardTitle>
            <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center">
              <Award className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="text-right">
            <div className="text-2xl font-bold text-foreground">{topSellingProducts.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              منتج / خدمة
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-7">
        {/* Chart */}
        <Card className="col-span-4 shadow-sm">
          <CardHeader>
            <CardTitle className="text-right">نظرة عامة مالية</CardTitle>
          </CardHeader>
          <CardContent className="pr-2">
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                  <XAxis 
                    dataKey="name" 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false} 
                  />
                  <YAxis 
                    stroke="#888888" 
                    fontSize={12} 
                    tickLine={false} 
                    axisLine={false}
                    tickFormatter={(value) => `${value}`} 
                    orientation="right"
                  />
                  <Tooltip 
                    cursor={{fill: 'transparent'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', textAlign: 'right' }}
                  />
                  <Bar dataKey="amount" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} barSize={50} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Recent Invoices */}
        <Card className="col-span-3 shadow-sm">
          <CardHeader>
            <CardTitle className="text-right">أحدث الفواتير</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {invoices?.slice(0, 5).map((invoice) => (
                <div key={invoice.id} className="flex items-center justify-between group flex-row-reverse">
                  <div className="space-y-1 text-right">
                    <p className="text-sm font-medium leading-none group-hover:text-primary transition-colors">
                      {invoice.client?.name || invoice.company?.name || invoice.buyerName || "بدون اسم"}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {invoice.invoiceNumber}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-bold">{Number(invoice.totalAmount).toFixed(2)} ر.س</p>
                    <p className={`text-xs capitalize ${
                      invoice.status === 'PAID' ? 'text-green-600' : 
                      invoice.status === 'OVERDUE' ? 'text-red-600' : 'text-muted-foreground'
                    }`}>
                      {invoice.status === 'PAID' ? 'مدفوعة' : 
                       invoice.status === 'SENT' ? 'مرسلة' : 
                       invoice.status === 'OVERDUE' ? 'متأخرة' : 'مسودة'}
                    </p>
                  </div>
                </div>
              ))}
              {(!invoices || invoices.length === 0) && (
                <p className="text-sm text-muted-foreground text-center py-4">لا توجد فواتير حديثة.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={showPartialDialog} onOpenChange={setShowPartialDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              <Clock className="w-5 h-5 text-orange-500" />
              فواتير الدفع الجزئي
            </DialogTitle>
            <DialogDescription className="text-right">
              قائمة الفواتير التي تم دفعها جزئياً
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 mt-4">
            {partialPaymentInvoices.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>لا توجد فواتير بدفع جزئي</p>
              </div>
            ) : (
              <>
                <div className="bg-orange-50 dark:bg-orange-950/20 p-4 rounded-lg border border-orange-200/50 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-orange-700 dark:text-orange-400">إجمالي المبالغ المتبقية</span>
                    <span className="text-xl font-bold text-orange-700 dark:text-orange-400">
                      {partialPaymentTotal.toLocaleString()} ر.س
                    </span>
                  </div>
                </div>
                {partialPaymentInvoices.map((invoice) => {
                  const total = parseFloat(invoice.totalAmount || "0");
                  const paid = parseFloat(invoice.paidAmount || "0");
                  const remaining = total - paid;
                  const percentage = total > 0 ? (paid / total) * 100 : 0;
                  
                  return (
                    <div 
                      key={invoice.id} 
                      className="p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-semibold">{invoice.client?.name}</p>
                          <p className="text-sm text-muted-foreground">{invoice.invoiceNumber}</p>
                        </div>
                        <Badge variant="outline" className="bg-orange-100 text-orange-700 border-orange-300">
                          جزئي
                        </Badge>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">إجمالي الفاتورة:</span>
                          <span className="font-medium">{total.toLocaleString()} ر.س</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">المدفوع:</span>
                          <span className="font-medium text-green-600">{paid.toLocaleString()} ر.س</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-muted-foreground">المتبقي:</span>
                          <span className="font-bold text-orange-600">{remaining.toLocaleString()} ر.س</span>
                        </div>
                        <div className="mt-2">
                          <div className="flex justify-between text-xs text-muted-foreground mb-1">
                            <span>نسبة الدفع</span>
                            <span>{percentage.toFixed(0)}%</span>
                          </div>
                          <div className="h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-l from-green-500 to-green-400 rounded-full transition-all"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <Link href="/invoices">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full"
                            onClick={() => setShowPartialDialog(false)}
                          >
                            عرض في صفحة الفواتير
                          </Button>
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

    </div>
  );
}
