import { useState } from "react";
import { useDashboardStats } from "@/hooks/use-dashboard";
import { useInvoices } from "@/hooks/use-invoices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  FileText,
  ArrowUpRight,
  ArrowDownRight,
  X,
  Clock,
  Package,
  Calendar,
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
  const [showPartialDialog, setShowPartialDialog] = useState(false);
  const [showTopSellingDialog, setShowTopSellingDialog] = useState(false);
  const [dateFilter, setDateFilter] = useState({ startDate: "", endDate: "" });

  const { data: topSellingProducts = [], refetch: refetchTopSelling } = useQuery<TopSellingProduct[]>({
    queryKey: ["/api/reports/top-selling", dateFilter.startDate, dateFilter.endDate],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (dateFilter.startDate) params.append("startDate", dateFilter.startDate);
      if (dateFilter.endDate) params.append("endDate", dateFilter.endDate);
      const res = await fetch(`/api/reports/top-selling?${params.toString()}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch top selling products");
      return res.json();
    }
  });

  const partialPaymentInvoices = invoices?.filter(inv => inv.status === "PARTIAL") || [];
  const partialPaymentTotal = partialPaymentInvoices.reduce((sum, inv) => {
    const total = parseFloat(inv.totalAmount || "0");
    const paid = parseFloat(inv.paidAmount || "0");
    return sum + (total - paid);
  }, 0);

  const chartData = [
    { name: 'الإيرادات', amount: stats?.totalRevenue || 0 },
    { name: 'المصروفات', amount: stats?.totalExpenses || 0 },
    { name: 'الأرباح', amount: stats?.netProfit || 0 },
  ];

  if (statsLoading || invoicesLoading) {
    return (
      <div className="space-y-8" dir="rtl">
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
    <div className="space-y-8" dir="rtl">
      <div className="text-right">
        <h1 className="text-3xl font-display font-bold text-foreground">لوحة التحكم</h1>
        <p className="text-muted-foreground mt-2">نظرة عامة على الأداء المالي والنشاط الأخير.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">إجمالي الإيرادات</CardTitle>
            <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="text-right">
            <div className="text-2xl font-bold text-foreground">{Number(stats?.totalRevenue).toFixed(2)} ر.س</div>
            <p className="text-xs text-muted-foreground mt-1 flex items-center justify-end">
              <ArrowUpRight className="h-3 w-3 ml-1 text-green-500" /> 
              +12.5% من الشهر الماضي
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
          onClick={() => setShowTopSellingDialog(true)}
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
                      {invoice.client.name}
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

      <Dialog open={showTopSellingDialog} onOpenChange={setShowTopSellingDialog}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right flex items-center gap-2">
              <Award className="w-5 h-5 text-purple-500" />
              المنتجات / الخدمات الأعلى مبيعًا
            </DialogTitle>
          </DialogHeader>
          
          <div className="bg-muted/50 p-4 rounded-lg mb-4">
            <div className="flex items-center gap-2 mb-3">
              <Calendar className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm font-medium">تحديد الفترة الزمنية</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm">من تاريخ</Label>
                <Input
                  type="date"
                  value={dateFilter.startDate}
                  onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
                  className="text-right"
                  data-testid="input-start-date"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">إلى تاريخ</Label>
                <Input
                  type="date"
                  value={dateFilter.endDate}
                  onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
                  className="text-right"
                  data-testid="input-end-date"
                />
              </div>
            </div>
            {(dateFilter.startDate || dateFilter.endDate) && (
              <Button
                variant="ghost"
                size="sm"
                className="mt-2"
                onClick={() => setDateFilter({ startDate: "", endDate: "" })}
              >
                مسح الفلتر
              </Button>
            )}
          </div>

          <div className="space-y-3">
            {topSellingProducts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Package className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>لا توجد مبيعات في الفترة المحددة</p>
              </div>
            ) : (
              <>
                <div className="bg-purple-50 dark:bg-purple-950/20 p-4 rounded-lg border border-purple-200/50 mb-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-purple-700 dark:text-purple-400">إجمالي المنتجات المباعة</span>
                    <span className="text-xl font-bold text-purple-700 dark:text-purple-400">
                      {topSellingProducts.reduce((sum, p) => sum + p.totalQuantity, 0)} وحدة
                    </span>
                  </div>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">#</th>
                        <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">المنتج / الخدمة</th>
                        <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">الكمية المباعة</th>
                        <th className="text-right py-3 px-2 text-sm font-medium text-muted-foreground">إجمالي الإيرادات</th>
                      </tr>
                    </thead>
                    <tbody>
                      {topSellingProducts.map((product, index) => (
                        <tr key={product.productId || index} className="border-b hover:bg-muted/50 transition-colors">
                          <td className="py-3 px-2">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                              index === 0 ? 'bg-yellow-100 text-yellow-700' :
                              index === 1 ? 'bg-gray-100 text-gray-600' :
                              index === 2 ? 'bg-orange-100 text-orange-700' :
                              'bg-muted text-muted-foreground'
                            }`}>
                              {index + 1}
                            </div>
                          </td>
                          <td className="py-3 px-2">
                            <div className="flex items-center gap-2">
                              <Package className="w-4 h-4 text-muted-foreground" />
                              <span className="font-medium">{product.productName}</span>
                            </div>
                          </td>
                          <td className="py-3 px-2">
                            <Badge variant="secondary">{product.totalQuantity} وحدة</Badge>
                          </td>
                          <td className="py-3 px-2 font-bold text-green-600">
                            {product.totalRevenue.toLocaleString()} ر.س
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
