import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { 
  Award,
  Package,
  Calendar,
  TrendingUp,
  BarChart3
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";
import { Skeleton } from "@/components/ui/skeleton";

interface TopSellingProduct {
  productId: number | null;
  productName: string;
  totalQuantity: number;
  totalRevenue: number;
}

export default function TopSelling() {
  const [dateFilter, setDateFilter] = useState({ startDate: "", endDate: "" });

  const { data: topSellingProducts = [], isLoading } = useQuery<TopSellingProduct[]>({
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

  const totalQuantity = topSellingProducts.reduce((sum, p) => sum + p.totalQuantity, 0);
  const totalRevenue = topSellingProducts.reduce((sum, p) => sum + p.totalRevenue, 0);

  const chartData = topSellingProducts.slice(0, 10).map(p => ({
    name: p.productName.length > 15 ? p.productName.slice(0, 15) + '...' : p.productName,
    الكمية: p.totalQuantity,
    الإيرادات: p.totalRevenue
  }));

  if (isLoading) {
    return (
      <div className="space-y-6" dir="rtl">
        <Skeleton className="h-10 w-64" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
          <Skeleton className="h-32" />
        </div>
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Award className="w-7 h-7 text-purple-500" />
            المنتجات والخدمات الأعلى مبيعًا
          </h1>
          <p className="text-muted-foreground mt-1">تقرير تفصيلي بالمنتجات والخدمات مرتبة حسب المبيعات</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            تحديد الفترة الزمنية
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-2">
              <Label className="text-sm">من تاريخ</Label>
              <Input
                type="date"
                value={dateFilter.startDate}
                onChange={(e) => setDateFilter({ ...dateFilter, startDate: e.target.value })}
                data-testid="input-start-date"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-sm">إلى تاريخ</Label>
              <Input
                type="date"
                value={dateFilter.endDate}
                onChange={(e) => setDateFilter({ ...dateFilter, endDate: e.target.value })}
                data-testid="input-end-date"
              />
            </div>
            {(dateFilter.startDate || dateFilter.endDate) && (
              <Button
                variant="outline"
                onClick={() => setDateFilter({ startDate: "", endDate: "" })}
                data-testid="button-clear-filter"
              >
                مسح الفلتر
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100/50 dark:from-purple-950/20 dark:to-purple-900/10 border-purple-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 dark:text-purple-400 font-medium">عدد المنتجات</p>
                <p className="text-2xl font-bold text-purple-700 dark:text-purple-300 mt-1">
                  {topSellingProducts.length}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center">
                <Package className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 border-blue-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">إجمالي الكميات</p>
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                  {totalQuantity.toLocaleString()} وحدة
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-blue-500/20 flex items-center justify-center">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 border-green-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">إجمالي الإيرادات</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300 mt-1">
                  {totalRevenue.toLocaleString()} ر.س
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {topSellingProducts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">رسم بياني - أعلى 10 منتجات</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis type="number" tick={{ fontSize: 12 }} />
                  <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={120} />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      name === 'الكمية' ? `${value} وحدة` : `${value.toLocaleString()} ر.س`,
                      name
                    ]}
                  />
                  <Bar dataKey="الكمية" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Award className="w-5 h-5 text-purple-500" />
            جدول المنتجات الأعلى مبيعًا
          </CardTitle>
          <CardDescription>ترتيب المنتجات والخدمات حسب الكمية المباعة</CardDescription>
        </CardHeader>
        <CardContent>
          {topSellingProducts.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Package className="w-16 h-16 mx-auto mb-4 opacity-50" />
              <p className="text-lg">لا توجد مبيعات في الفترة المحددة</p>
              <p className="text-sm mt-1">حاول تغيير الفترة الزمنية أو أضف فواتير جديدة</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="text-right py-3 px-4 text-sm font-semibold">الترتيب</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold">المنتج / الخدمة</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold">الكمية المباعة</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold">إجمالي الإيرادات</th>
                    <th className="text-right py-3 px-4 text-sm font-semibold">نسبة المبيعات</th>
                  </tr>
                </thead>
                <tbody>
                  {topSellingProducts.map((product, index) => {
                    const percentage = totalQuantity > 0 ? (product.totalQuantity / totalQuantity) * 100 : 0;
                    return (
                      <tr key={product.productId || index} className="border-b hover:bg-muted/30 transition-colors">
                        <td className="py-4 px-4">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                            index === 0 ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                            index === 1 ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300' :
                            index === 2 ? 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400' :
                            'bg-muted text-muted-foreground'
                          }`}>
                            {index + 1}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                              <Package className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                            </div>
                            <span className="font-medium">{product.productName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge variant="secondary" className="text-sm">
                            {product.totalQuantity.toLocaleString()} وحدة
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <span className="font-bold text-green-600 dark:text-green-400">
                            {product.totalRevenue.toLocaleString()} ر.س
                          </span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden max-w-[100px]">
                              <div 
                                className="h-full bg-purple-500 rounded-full transition-all"
                                style={{ width: `${percentage}%` }}
                              />
                            </div>
                            <span className="text-sm text-muted-foreground w-12">
                              {percentage.toFixed(1)}%
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
