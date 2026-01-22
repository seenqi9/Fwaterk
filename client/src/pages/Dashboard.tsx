import { useDashboardStats } from "@/hooks/use-dashboard";
import { useInvoices } from "@/hooks/use-invoices";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  FileText,
  ArrowUpRight,
  ArrowDownRight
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

export default function Dashboard() {
  const { data: stats, isLoading: statsLoading } = useDashboardStats();
  const { data: invoices, isLoading: invoicesLoading } = useInvoices();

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
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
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

        <Card className="shadow-sm hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">الفواتير النشطة</CardTitle>
            <div className="h-8 w-8 rounded-full bg-orange-100 flex items-center justify-center">
              <FileText className="h-4 w-4 text-orange-600" />
            </div>
          </CardHeader>
          <CardContent className="text-right">
            <div className="text-2xl font-bold text-foreground">{stats?.invoiceCount}</div>
            <p className="text-xs text-muted-foreground mt-1">
              في انتظار الدفع حالياً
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
    </div>
  );
}
