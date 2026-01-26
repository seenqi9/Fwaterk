import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Calendar,
  Download,
  FileText,
  Users,
  Package,
  Receipt,
  Wallet,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  FileDown
} from "lucide-react";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart as RechartsPie,
  Pie,
  Cell,
  Legend
} from "recharts";

interface Invoice {
  id: number;
  invoiceNumber: string;
  clientId: number;
  total: string;
  status: string;
  dueDate: string;
  createdAt: string;
}

interface Expense {
  id: number;
  description: string;
  amount: string;
  category: string;
  date: string;
}

interface Client {
  id: number;
  name: string;
  email: string;
}

interface Product {
  id: number;
  name: string;
  price: string;
  stock: number;
}

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899'];

export default function Reports() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [dateRange, setDateRange] = useState("month");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  const { data: invoices = [] } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const { data: expenses = [] } = useQuery<Expense[]>({
    queryKey: ["/api/expenses"],
  });

  const { data: clients = [] } = useQuery<Client[]>({
    queryKey: ["/api/clients"],
  });

  const { data: products = [] } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const totalRevenue = invoices
    .filter(inv => inv.status === "PAID" || inv.status === "PARTIAL")
    .reduce((sum, inv) => sum + parseFloat(inv.total), 0);

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

  const netProfit = totalRevenue - totalExpenses;

  const pendingInvoices = invoices.filter(inv => inv.status === "SENT" || inv.status === "DRAFT");
  const pendingAmount = pendingInvoices.reduce((sum, inv) => sum + parseFloat(inv.total), 0);

  const monthlyData = Array.from({ length: 12 }, (_, i) => {
    const month = i + 1;
    const monthInvoices = invoices.filter(inv => {
      const date = new Date(inv.createdAt);
      return date.getMonth() === i && date.getFullYear().toString() === selectedYear;
    });
    const monthExpenses = expenses.filter(exp => {
      const date = new Date(exp.date);
      return date.getMonth() === i && date.getFullYear().toString() === selectedYear;
    });

    const revenue = monthInvoices
      .filter(inv => inv.status === "PAID" || inv.status === "PARTIAL")
      .reduce((sum, inv) => sum + parseFloat(inv.total), 0);
    const expenseTotal = monthExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0);

    const monthNames = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", 
                        "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];

    return {
      name: monthNames[i],
      الإيرادات: revenue,
      المصروفات: expenseTotal,
      الربح: revenue - expenseTotal
    };
  });

  const statusData = [
    { name: "مدفوعة", value: invoices.filter(i => i.status === "PAID").length, color: "#10B981" },
    { name: "جزئي", value: invoices.filter(i => i.status === "PARTIAL").length, color: "#F59E0B" },
    { name: "مرسلة", value: invoices.filter(i => i.status === "SENT").length, color: "#3B82F6" },
    { name: "مسودة", value: invoices.filter(i => i.status === "DRAFT").length, color: "#6B7280" },
    { name: "متأخرة", value: invoices.filter(i => i.status === "OVERDUE").length, color: "#EF4444" },
    { name: "ملغاة", value: invoices.filter(i => i.status === "CANCELLED").length, color: "#9CA3AF" },
  ].filter(item => item.value > 0);

  const expensesByCategory = expenses.reduce((acc, exp) => {
    const category = exp.category || "أخرى";
    acc[category] = (acc[category] || 0) + parseFloat(exp.amount);
    return acc;
  }, {} as Record<string, number>);

  const expenseCategoryData = Object.entries(expensesByCategory).map(([name, value], index) => ({
    name,
    value,
    color: COLORS[index % COLORS.length]
  }));

  const topClients = clients.map(client => {
    const clientInvoices = invoices.filter(inv => inv.clientId === client.id);
    const total = clientInvoices.reduce((sum, inv) => sum + parseFloat(inv.total), 0);
    return { ...client, total, invoiceCount: clientInvoices.length };
  }).sort((a, b) => b.total - a.total).slice(0, 5);

  const lowStockProducts = products.filter(p => p.stock < 10).sort((a, b) => a.stock - b.stock);
  const { toast } = useToast();

  const downloadExpensesReport = () => {
    if (expenseCategoryData.length === 0) {
      toast({ title: t('reports.noExpenses'), description: t('reports.noExpensesToExport'), variant: "destructive" });
      return;
    }
    const doc = new jsPDF();
    doc.setFont("helvetica");
    doc.setFontSize(20);
    doc.text("Expenses Report", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Year: ${selectedYear}`, 105, 30, { align: "center" });
    doc.text(`Total Expenses: ${totalExpenses.toLocaleString()} SAR`, 20, 45);
    
    let y = 60;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(11);
    doc.text("Category", 20, y);
    doc.text("Amount (SAR)", 120, y);
    doc.text("Percentage", 160, y);
    
    y += 10;
    expenseCategoryData.forEach((cat) => {
      const percent = ((cat.value / totalExpenses) * 100).toFixed(1);
      doc.text(cat.name, 20, y);
      doc.text(cat.value.toLocaleString(), 120, y);
      doc.text(`${percent}%`, 160, y);
      y += 7;
    });
    
    doc.save(`expenses-report-${selectedYear}.pdf`);
    toast({ title: t('reports.reportDownloaded'), description: t('reports.expensesReportExported') });
  };

  const downloadClientsReport = () => {
    if (topClients.length === 0) {
      toast({ title: t('common.noData'), description: t('reports.noClientsData'), variant: "destructive" });
      return;
    }
    const doc = new jsPDF();
    doc.setFont("helvetica");
    doc.setFontSize(20);
    doc.text("Top Clients Report", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Generated: ${format(new Date(), "yyyy-MM-dd")}`, 105, 30, { align: "center" });
    
    let y = 50;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(11);
    doc.text("#", 20, y);
    doc.text("Client Name", 35, y);
    doc.text("Email", 90, y);
    doc.text("Total (SAR)", 140, y);
    doc.text("Invoices", 175, y);
    
    y += 10;
    topClients.forEach((client, index) => {
      doc.text(`${index + 1}`, 20, y);
      doc.text(client.name.substring(0, 20), 35, y);
      doc.text((client.email || "-").substring(0, 20), 90, y);
      doc.text(client.total.toLocaleString(), 140, y);
      doc.text(`${client.invoiceCount}`, 175, y);
      y += 7;
    });
    
    doc.save(`top-clients-report-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast({ title: t('reports.reportDownloaded'), description: t('reports.clientsReportExported') });
  };

  const downloadInventoryReport = () => {
    if (products.length === 0) {
      toast({ title: t('reports.noProducts'), description: t('reports.noProductsToExport'), variant: "destructive" });
      return;
    }
    const doc = new jsPDF();
    doc.setFont("helvetica");
    doc.setFontSize(20);
    doc.text("Inventory Report", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Generated: ${format(new Date(), "yyyy-MM-dd")}`, 105, 30, { align: "center" });
    
    doc.text(`Total Products: ${products.length}`, 20, 45);
    doc.text(`Total Units: ${products.reduce((sum, p) => sum + p.stock, 0)}`, 20, 52);
    doc.text(`Low Stock Products: ${lowStockProducts.length}`, 20, 59);
    doc.text(`Out of Stock: ${products.filter(p => p.stock === 0).length}`, 20, 66);
    
    let y = 80;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(10);
    doc.text("Product Name", 20, y);
    doc.text("Price (SAR)", 100, y);
    doc.text("Stock", 140, y);
    doc.text("Status", 165, y);
    
    y += 10;
    products.forEach((product) => {
      if (y > 270) { doc.addPage(); y = 20; }
      doc.text(product.name.substring(0, 30), 20, y);
      doc.text(parseFloat(product.price).toLocaleString(), 100, y);
      doc.text(`${product.stock}`, 140, y);
      doc.text(product.stock === 0 ? "Out" : product.stock < 10 ? "Low" : "OK", 165, y);
      y += 7;
    });
    
    doc.save(`inventory-report-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast({ title: t('reports.reportDownloaded'), description: t('reports.inventoryReportExported') });
  };

  const downloadSalesReport = () => {
    const doc = new jsPDF();
    doc.setFont("helvetica");
    doc.setFontSize(20);
    doc.text("Sales Report", 105, 20, { align: "center" });
    doc.setFontSize(12);
    doc.text(`Year: ${selectedYear}`, 105, 30, { align: "center" });
    
    doc.text(`Total Revenue: ${totalRevenue.toLocaleString()} SAR`, 20, 45);
    doc.text(`Total Expenses: ${totalExpenses.toLocaleString()} SAR`, 20, 52);
    doc.text(`Net Profit: ${netProfit.toLocaleString()} SAR`, 20, 59);
    doc.text(`Pending Invoices: ${pendingAmount.toLocaleString()} SAR (${pendingInvoices.length} invoices)`, 20, 66);
    
    let y = 85;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(10);
    doc.text("Month", 20, y);
    doc.text("Revenue", 70, y);
    doc.text("Expenses", 110, y);
    doc.text("Profit", 150, y);
    
    y += 10;
    monthlyData.forEach((month) => {
      doc.text(month.name, 20, y);
      doc.text(month["الإيرادات"].toLocaleString(), 70, y);
      doc.text(month["المصروفات"].toLocaleString(), 110, y);
      doc.text(month["الربح"].toLocaleString(), 150, y);
      y += 7;
    });
    
    doc.save(`sales-report-${selectedYear}.pdf`);
    toast({ title: t('reports.reportDownloaded'), description: t('reports.salesReportExported') });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <BarChart3 className="w-7 h-7 text-primary" />
            {t('reports.title')}
          </h1>
          <p className="text-muted-foreground mt-1">{t('reports.analyticsSubtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32" data-testid="select-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2024">2024</SelectItem>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 border-green-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 dark:text-green-400 font-medium">{t('dashboard.totalRevenue')}</p>
                <p className="text-2xl font-bold text-green-700 dark:text-green-300 mt-1">
                  {totalRevenue.toLocaleString()} {t('dashboard.sar')}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-950/20 dark:to-red-900/10 border-red-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 dark:text-red-400 font-medium">{t('dashboard.totalExpenses')}</p>
                <p className="text-2xl font-bold text-red-700 dark:text-red-300 mt-1">
                  {totalExpenses.toLocaleString()} {t('dashboard.sar')}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                <TrendingDown className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className={`bg-gradient-to-br ${netProfit >= 0 ? 'from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 border-blue-200/50' : 'from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-900/10 border-orange-200/50'}`}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className={`text-sm font-medium ${netProfit >= 0 ? 'text-blue-600 dark:text-blue-400' : 'text-orange-600 dark:text-orange-400'}`}>{t('dashboard.netProfit')}</p>
                <p className={`text-2xl font-bold mt-1 ${netProfit >= 0 ? 'text-blue-700 dark:text-blue-300' : 'text-orange-700 dark:text-orange-300'}`}>
                  {netProfit.toLocaleString()} {t('dashboard.sar')}
                </p>
              </div>
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${netProfit >= 0 ? 'bg-blue-500/20' : 'bg-orange-500/20'}`}>
                {netProfit >= 0 ? (
                  <ArrowUpRight className="w-6 h-6 text-blue-600" />
                ) : (
                  <ArrowDownRight className="w-6 h-6 text-orange-600" />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/20 dark:to-amber-900/10 border-amber-200/50">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">{t('reports.pendingInvoices')}</p>
                <p className="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">
                  {pendingAmount.toLocaleString()} {t('dashboard.sar')}
                </p>
                <p className="text-xs text-amber-600/70 mt-1">{pendingInvoices.length} {t('reports.invoiceUnit')}</p>
              </div>
              <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center">
                <Receipt className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="sales" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4 lg:w-auto lg:inline-grid gap-1">
          <TabsTrigger value="sales" className="flex items-center gap-2" data-testid="tab-sales">
            <Receipt className="w-4 h-4" />
            <span className="hidden sm:inline">{t('reports.salesReport')}</span>
          </TabsTrigger>
          <TabsTrigger value="expenses" className="flex items-center gap-2" data-testid="tab-expenses">
            <Wallet className="w-4 h-4" />
            <span className="hidden sm:inline">{t('reports.expensesReport')}</span>
          </TabsTrigger>
          <TabsTrigger value="clients" className="flex items-center gap-2" data-testid="tab-clients">
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">{t('clients.title')}</span>
          </TabsTrigger>
          <TabsTrigger value="inventory" className="flex items-center gap-2" data-testid="tab-inventory">
            <Package className="w-4 h-4" />
            <span className="hidden sm:inline">{t('products.stock')}</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="sales" className="space-y-4">
          <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} mb-2`}>
            <Button variant="outline" size="sm" onClick={downloadSalesReport} className="gap-2" data-testid="button-download-sales">
              <FileDown className="h-4 w-4" />
              {t('reports.export')}
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="text-lg">{t('reports.monthlyRevenue')}</CardTitle>
                <CardDescription>{t('reports.revenueVsExpenses')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80" dir={isRTL ? 'rtl' : 'ltr'}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthlyData}>
                      <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip 
                        formatter={(value: number) => [`${value.toLocaleString()} ر.س`]}
                        labelStyle={{ textAlign: 'right' }}
                      />
                      <Legend />
                      <Bar dataKey="الإيرادات" fill="#10B981" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="المصروفات" fill="#EF4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('reports.invoiceStatus')}</CardTitle>
                <CardDescription>{t('reports.invoiceDistribution')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64" dir={isRTL ? 'rtl' : 'ltr'}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={statusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={40}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {statusData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [value, 'عدد الفواتير']} />
                      <Legend />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="expenses" className="space-y-4">
          <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} mb-2`}>
            <Button variant="outline" size="sm" onClick={downloadExpensesReport} className="gap-2" data-testid="button-download-expenses">
              <FileDown className="h-4 w-4" />
              {t('reports.export')}
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('reports.expensesByCategory')}</CardTitle>
                <CardDescription>{t('reports.expensesDistribution')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80" dir={isRTL ? 'rtl' : 'ltr'}>
                  <ResponsiveContainer width="100%" height="100%">
                    <RechartsPie>
                      <Pie
                        data={expenseCategoryData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {expenseCategoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: number) => [`${value.toLocaleString()} ر.س`]} />
                    </RechartsPie>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('reports.expenseDetails')}</CardTitle>
                <CardDescription>{t('reports.expensesListByCategory')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {expenseCategoryData.map((category, index) => (
                    <div key={category.name} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                      <div className="flex items-center gap-3">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: category.color }}
                        />
                        <span className="font-medium">{category.name}</span>
                      </div>
                      <span className="font-bold">{category.value.toLocaleString()} {t('dashboard.sar')}</span>
                    </div>
                  ))}
                  {expenseCategoryData.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">{t('reports.noExpensesRecorded')}</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="clients" className="space-y-4">
          <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} mb-2`}>
            <Button variant="outline" size="sm" onClick={downloadClientsReport} className="gap-2" data-testid="button-download-clients">
              <FileDown className="h-4 w-4" />
              {t('reports.export')}
            </Button>
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{t('reports.topClients')}</CardTitle>
              <CardDescription>{t('reports.topClientsDescription')}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topClients.map((client, index) => (
                  <div key={client.id} className="flex items-center gap-4 p-4 rounded-lg bg-muted/50">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {index + 1}
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold">{client.name}</p>
                      <p className="text-sm text-muted-foreground">{client.email}</p>
                    </div>
                    <div className={isRTL ? 'text-right' : 'text-left'}>
                      <p className="font-bold text-lg">{client.total.toLocaleString()} {t('dashboard.sar')}</p>
                      <p className="text-sm text-muted-foreground">{client.invoiceCount} {t('reports.invoiceUnit')}</p>
                    </div>
                  </div>
                ))}
                {topClients.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">{t('reports.noClientsData')}</p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-4">
          <div className={`flex ${isRTL ? 'justify-start' : 'justify-end'} mb-2`}>
            <Button variant="outline" size="sm" onClick={downloadInventoryReport} className="gap-2" data-testid="button-download-inventory">
              <FileDown className="h-4 w-4" />
              {t('reports.export')}
            </Button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Package className="w-5 h-5 text-orange-500" />
                  {t('reports.lowStockProducts')}
                </CardTitle>
                <CardDescription>{t('reports.lowStockDescription')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {lowStockProducts.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-3 rounded-lg bg-orange-50 dark:bg-orange-950/20 border border-orange-200/50">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="text-sm text-muted-foreground">{parseFloat(product.price).toLocaleString()} {t('dashboard.sar')}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-sm font-bold ${
                        product.stock === 0 
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
                          : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                      }`}>
                        {product.stock} {t('reports.unit')}
                      </div>
                    </div>
                  ))}
                  {lowStockProducts.length === 0 && (
                    <p className="text-center text-muted-foreground py-8">{t('reports.allProductsAdequateStock')}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">{t('reports.inventorySummary')}</CardTitle>
                <CardDescription>{t('reports.generalInventoryStats')}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-3xl font-bold text-primary">{products.length}</p>
                    <p className="text-sm text-muted-foreground">{t('reports.totalProducts')}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-3xl font-bold text-green-600">
                      {products.reduce((sum, p) => sum + p.stock, 0)}
                    </p>
                    <p className="text-sm text-muted-foreground">{t('reports.totalUnits')}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-3xl font-bold text-orange-600">{lowStockProducts.length}</p>
                    <p className="text-sm text-muted-foreground">{t('reports.lowStockCount')}</p>
                  </div>
                  <div className="p-4 rounded-lg bg-muted/50 text-center">
                    <p className="text-3xl font-bold text-red-600">
                      {products.filter(p => p.stock === 0).length}
                    </p>
                    <p className="text-sm text-muted-foreground">{t('reports.outOfStock')}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
