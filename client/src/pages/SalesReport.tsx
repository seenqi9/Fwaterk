import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useQuery } from "@tanstack/react-query";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Receipt, FileDown, TrendingUp } from "lucide-react";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Invoice {
  id: number;
  invoiceNumber: string;
  clientId: number | null;
  companyId: number | null;
  date: string;
  totalAmount: string;
  paidAmount: string;
  status: string;
  invoiceType: string;
  client?: { name: string } | null;
  company?: { name: string } | null;
}

export default function SalesReport() {
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const { toast } = useToast();

  const { data: invoices = [], isLoading } = useQuery<Invoice[]>({
    queryKey: ["/api/invoices"],
  });

  const filteredInvoices = invoices.filter(inv => {
    const invoiceDate = new Date(inv.date);
    const matchesDateFrom = !dateFrom || invoiceDate >= new Date(dateFrom);
    const matchesDateTo = !dateTo || invoiceDate <= new Date(dateTo);
    return matchesDateFrom && matchesDateTo;
  });

  const totalSales = filteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount || "0"), 0);
  const totalPaid = filteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.paidAmount || "0"), 0);
  const totalPending = totalSales - totalPaid;

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PAID': return 'مدفوعة';
      case 'PARTIAL': return 'جزئي';
      case 'SENT': return 'مرسلة';
      case 'OVERDUE': return 'متأخرة';
      case 'DRAFT': return 'مسودة';
      case 'CANCELLED': return 'ملغاة';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-700 border-green-200';
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'OVERDUE': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const downloadReport = () => {
    if (filteredInvoices.length === 0) {
      toast({
        title: "لا توجد مبيعات",
        description: "لا توجد مبيعات لتصديرها في الفترة المحددة",
        variant: "destructive",
      });
      return;
    }

    const doc = new jsPDF();
    doc.setFont("helvetica");
    
    doc.setFontSize(20);
    doc.text("Sales Report", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    const dateRangeText = dateFrom && dateTo 
      ? `From: ${dateFrom} - To: ${dateTo}`
      : dateFrom 
        ? `From: ${dateFrom}` 
        : dateTo 
          ? `To: ${dateTo}` 
          : "All Dates";
    doc.text(dateRangeText, 105, 30, { align: "center" });
    doc.text(`Generated: ${format(new Date(), "yyyy-MM-dd HH:mm")}`, 105, 37, { align: "center" });
    
    doc.setFontSize(11);
    doc.text(`Total Invoices: ${filteredInvoices.length}`, 20, 50);
    doc.text(`Total Sales: ${totalSales.toFixed(2)} SAR`, 20, 57);
    doc.text(`Total Paid: ${totalPaid.toFixed(2)} SAR`, 20, 64);
    doc.text(`Total Pending: ${totalPending.toFixed(2)} SAR`, 20, 71);
    
    let y = 85;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(9);
    doc.text("Invoice #", 17, y);
    doc.text("Date", 45, y);
    doc.text("Customer", 75, y);
    doc.text("Type", 115, y);
    doc.text("Amount", 140, y);
    doc.text("Paid", 160, y);
    doc.text("Status", 180, y);
    
    y += 10;
    filteredInvoices.forEach((inv) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const customerName = inv.client?.name || inv.company?.name || "-";
      doc.text((inv.invoiceNumber || "-").substring(0, 12), 17, y);
      doc.text(format(new Date(inv.date), "yyyy-MM-dd"), 45, y);
      doc.text(customerName.substring(0, 18), 75, y);
      doc.text(inv.invoiceType === "B2B" ? "B2B" : "B2C", 115, y);
      doc.text(parseFloat(inv.totalAmount || "0").toFixed(2), 140, y);
      doc.text(parseFloat(inv.paidAmount || "0").toFixed(2), 160, y);
      doc.text(inv.status || "-", 180, y);
      y += 7;
    });
    
    doc.save(`sales-report-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast({
      title: "تم تحميل التقرير",
      description: `تم تصدير ${filteredInvoices.length} فاتورة`,
    });
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Receipt className="w-7 h-7 text-primary" />
            تقرير المبيعات
          </h1>
          <p className="text-muted-foreground mt-1">استعراض جميع المبيعات حسب الفترة الزمنية</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">من:</span>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-40"
            data-testid="input-date-from"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">إلى:</span>
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="w-40"
            data-testid="input-date-to"
          />
        </div>
        <Button
          variant="outline"
          onClick={downloadReport}
          className="gap-2"
          data-testid="button-download-report"
        >
          <FileDown className="h-4 w-4" />
          تحميل التقرير PDF
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100/50 dark:from-blue-950/20 dark:to-blue-900/10 border-blue-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">عدد الفواتير</p>
              <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                {filteredInvoices.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 border-green-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">إجمالي المبيعات</p>
              <p className="text-2xl font-bold text-green-700 dark:text-green-300 mt-1">
                {totalSales.toLocaleString()} ر.س
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100/50 dark:from-emerald-950/20 dark:to-emerald-900/10 border-emerald-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">المدفوع</p>
              <p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300 mt-1">
                {totalPaid.toLocaleString()} ر.س
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-amber-50 to-amber-100/50 dark:from-amber-950/20 dark:to-amber-900/10 border-amber-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-amber-600 dark:text-amber-400 font-medium">المعلق</p>
              <p className="text-2xl font-bold text-amber-700 dark:text-amber-300 mt-1">
                {totalPending.toLocaleString()} ر.س
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            قائمة المبيعات
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">رقم الفاتورة</TableHead>
                  <TableHead className="text-right">التاريخ</TableHead>
                  <TableHead className="text-right">العميل/الشركة</TableHead>
                  <TableHead className="text-right">النوع</TableHead>
                  <TableHead className="text-left">المبلغ</TableHead>
                  <TableHead className="text-left">المدفوع</TableHead>
                  <TableHead className="text-center">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInvoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                    <TableCell>{format(new Date(invoice.date), "yyyy-MM-dd")}</TableCell>
                    <TableCell>{invoice.client?.name || invoice.company?.name || "-"}</TableCell>
                    <TableCell>
                      <Badge variant="outline">
                        {invoice.invoiceType === "B2B" ? "شركات" : "أفراد"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-left font-bold">
                      {parseFloat(invoice.totalAmount || "0").toLocaleString()} ر.س
                    </TableCell>
                    <TableCell className="text-left text-green-600">
                      {parseFloat(invoice.paidAmount || "0").toLocaleString()} ر.س
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={getStatusColor(invoice.status)}>
                        {getStatusLabel(invoice.status)}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredInvoices.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="h-32 text-center text-muted-foreground">
                      لا توجد مبيعات في هذه الفترة
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
