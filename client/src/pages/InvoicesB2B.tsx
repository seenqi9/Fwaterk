import { useInvoices, useUpdateInvoiceStatus } from "@/hooks/use-invoices";
import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Plus, Search, FileText, Download, MoreHorizontal, CheckCircle, Clock, Building2, FileDown, MessageCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

function getSellerSettings() {
  try {
    const invoiceSettings = localStorage.getItem('invoiceSettings');
    const taxSettings = localStorage.getItem('taxSettings');
    const invoice = invoiceSettings ? JSON.parse(invoiceSettings) : {};
    const tax = taxSettings ? JSON.parse(taxSettings) : {};
    return {
      sellerName: invoice.companyName || "",
      sellerVatNumber: tax.taxNumber || "",
      sellerAddress: invoice.companyAddress || "",
    };
  } catch {
    return { sellerName: "", sellerVatNumber: "", sellerAddress: "" };
  }
}

export default function InvoicesB2B() {
  const { data: invoices, isLoading } = useInvoices("B2B");
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [isPartialPaymentOpen, setIsPartialPaymentOpen] = useState(false);
  const [partialAmount, setPartialAmount] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const updateStatus = useUpdateInvoiceStatus();
  const { toast } = useToast();
  
  const sellerSettings = getSellerSettings();

  const filteredInvoices = invoices?.filter(inv => {
    // Text search
    const matchesSearch = inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      (inv.company?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (inv.buyerName || "").toLowerCase().includes(search.toLowerCase());
    
    // Date range filter
    const invoiceDate = new Date(inv.date);
    const matchesDateFrom = !dateFrom || invoiceDate >= new Date(dateFrom);
    const matchesDateTo = !dateTo || invoiceDate <= new Date(dateTo);
    
    // Status filter
    const matchesStatus = !statusFilter || inv.status === statusFilter;
    
    return matchesSearch && matchesDateFrom && matchesDateTo && matchesStatus;
  });

  const downloadReport = () => {
    if (!filteredInvoices || filteredInvoices.length === 0) {
      toast({
        title: "لا توجد فواتير",
        description: "لا توجد فواتير لتصديرها في الفترة المحددة",
        variant: "destructive",
      });
      return;
    }

    const doc = new jsPDF();
    doc.setFont("helvetica");
    
    // Title
    doc.setFontSize(20);
    doc.text("Invoice Report - B2B", 105, 20, { align: "center" });
    
    // Date range
    doc.setFontSize(12);
    const dateRangeText = dateFrom && dateTo 
      ? `From: ${dateFrom} - To: ${dateTo}`
      : dateFrom 
        ? `From: ${dateFrom}` 
        : dateTo 
          ? `To: ${dateTo}` 
          : "All Dates";
    doc.text(dateRangeText, 105, 30, { align: "center" });
    
    // Summary
    const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.totalAmount || "0"), 0);
    const paidAmount = filteredInvoices.reduce((sum, inv) => sum + parseFloat(inv.paidAmount || "0"), 0);
    const pendingAmount = totalRevenue - paidAmount;
    
    doc.setFontSize(11);
    doc.text(`Total Invoices: ${filteredInvoices.length}`, 20, 45);
    doc.text(`Total Amount: ${totalRevenue.toFixed(2)} SAR`, 20, 52);
    doc.text(`Paid Amount: ${paidAmount.toFixed(2)} SAR`, 20, 59);
    doc.text(`Pending Amount: ${pendingAmount.toFixed(2)} SAR`, 20, 66);
    
    // Table header
    let y = 80;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(10);
    doc.text("Invoice #", 20, y);
    doc.text("Date", 50, y);
    doc.text("Company", 80, y);
    doc.text("Amount", 130, y);
    doc.text("Status", 165, y);
    
    // Table rows
    y += 10;
    filteredInvoices.forEach((inv) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(inv.invoiceNumber || "-", 20, y);
      doc.text(format(new Date(inv.date), "yyyy-MM-dd"), 50, y);
      doc.text((inv.company?.name || inv.buyerName || "-").substring(0, 20), 80, y);
      doc.text(`${parseFloat(inv.totalAmount || "0").toFixed(2)}`, 130, y);
      doc.text(inv.status || "-", 165, y);
      y += 7;
    });
    
    doc.save(`invoices-report-b2b-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast({
      title: "تم تحميل التقرير",
      description: `تم تصدير ${filteredInvoices.length} فاتورة`,
    });
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PAID': return 'مدفوعة';
      case 'PARTIAL': return 'مدفوع جزئيا';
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

  const handlePayment = (invoice: any) => {
    setSelectedInvoice(invoice);
    const remaining = parseFloat(invoice.totalAmount) - parseFloat(invoice.paidAmount || "0");
    setPartialAmount(remaining.toString());
    setIsPartialPaymentOpen(true);
  };

  const submitPayment = () => {
    if (!selectedInvoice) return;
    
    const newPaidAmount = parseFloat(selectedInvoice.paidAmount || "0") + parseFloat(partialAmount);
    const totalAmount = parseFloat(selectedInvoice.totalAmount);
    const status = newPaidAmount >= totalAmount ? "PAID" : "PARTIAL";
    
    updateStatus.mutate(
      { id: selectedInvoice.id, status, paidAmount: newPaidAmount.toString() },
      {
        onSuccess: () => {
          toast({ title: "نجاح", description: "تم تسجيل الدفع بنجاح" });
          setIsPartialPaymentOpen(false);
          setSelectedInvoice(null);
        }
      }
    );
  };

  const downloadPDF = async (invoice: any) => {
    if (!printRef.current) return;
    
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch invoice details");
      const fullInvoice = await res.json();
      setSelectedInvoice(fullInvoice);
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const canvas = await html2canvas(printRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      
      const blob = pdf.output('blob');
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `invoice-${fullInvoice?.invoiceNumber || 'document'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      
      toast({ title: "نجاح", description: "تم تحميل الفاتورة بنجاح" });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({ title: "خطأ", description: "فشل في تحميل الفاتورة", variant: "destructive" });
    }
  };

  const generateAndUploadPDF = async (invoice: any): Promise<string | null> => {
    if (!printRef.current) return null;
    try {
      const res = await fetch(`/api/invoices/${invoice.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch invoice details");
      const fullInvoice = await res.json();
      setSelectedInvoice(fullInvoice);
      await new Promise(resolve => setTimeout(resolve, 300));

      const safeNumber = (fullInvoice.invoiceNumber || 'document').replace(/[^a-zA-Z0-9\-_]/g, '');
      const checkRes = await fetch('/api/pdfs/check', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType: 'invoice', docNumber: safeNumber })
      });
      const checkData = await checkRes.json();
      if (checkData.exists) {
        return `${window.location.origin}${checkData.url}`;
      }

      const canvas = await html2canvas(printRef.current, {
        scale: 2, useCORS: true, allowTaint: true, backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      const blob = pdf.output('blob');
      const formData = new FormData();
      formData.append('pdf', blob, `${safeNumber}.pdf`);
      formData.append('docType', 'invoice');
      formData.append('docNumber', safeNumber);

      const uploadRes = await fetch('/api/pdfs/upload', { method: 'POST', credentials: 'include', body: formData });
      if (!uploadRes.ok) throw new Error("Failed to upload PDF");
      const { url } = await uploadRes.json();
      return `${window.location.origin}${url}`;
    } catch (error) {
      console.error('PDF generation/upload error:', error);
      return null;
    }
  };

  const sendWhatsApp = async (invoice: any) => {
    const phone = invoice.company?.phone;
    if (!phone) {
      toast({ title: "خطأ", description: "لا يوجد رقم جوال للشركة", variant: "destructive" });
      return;
    }
    let normalized = phone.replace(/[\s\-\(\)\+]/g, '');
    if (normalized.startsWith('05')) normalized = '966' + normalized.slice(1);
    else if (normalized.startsWith('5') && normalized.length === 9) normalized = '966' + normalized;
    else if (normalized.startsWith('00966')) normalized = normalized.slice(2);

    toast({ title: "جاري التحضير", description: "جاري إنشاء ملف PDF..." });
    const pdfUrl = await generateAndUploadPDF(invoice);

    let messageText = `مرحباً،\n\nمرفق فاتورتكم:\nالرقم: ${invoice.invoiceNumber}\nالمبلغ: ${parseFloat(invoice.totalAmount).toFixed(2)} ر.س`;
    if (pdfUrl) {
      messageText += `\n\nتحميل PDF:\n${pdfUrl}`;
    }

    const message = encodeURIComponent(messageText);
    window.open(`https://wa.me/${normalized}?text=${message}`, '_blank');
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="fixed left-[-9999px] top-0">
        <div ref={printRef} className="p-8 text-right bg-white text-black w-[210mm] min-h-[297mm]" dir="rtl" style={{ fontFamily: 'Cairo, sans-serif' }}>
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold">{selectedInvoice?.sellerName || sellerSettings.sellerName || "فواتيرك"}</h2>
            <h1 className="text-xl font-bold text-primary mt-2">فاتورة ضريبية</h1>
            <p className="text-sm text-gray-500">Tax Invoice</p>
          </div>

          <div className="border rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm"><strong>رقم الفاتورة:</strong> {selectedInvoice?.invoiceNumber}</p>
                <p className="text-sm"><strong>التاريخ:</strong> {selectedInvoice?.date}</p>
                <p className="text-sm"><strong>الوقت:</strong> {selectedInvoice?.invoiceTime || "-"}</p>
              </div>
              <div>
                <p className="text-sm"><strong>الفرع:</strong> {selectedInvoice?.sellerName || sellerSettings.sellerName || "-"}</p>
                <p className="text-sm"><strong>العميل:</strong> {selectedInvoice?.buyerName || selectedInvoice?.company?.name || "-"}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="border rounded-lg p-3">
              <h3 className="font-bold text-sm mb-2">بيانات البائع (Seller)</h3>
              <p className="text-sm"><strong>الاسم:</strong> {selectedInvoice?.sellerName || sellerSettings.sellerName || "-"}</p>
              <p className="text-sm"><strong>العنوان:</strong> {selectedInvoice?.sellerAddress || sellerSettings.sellerAddress || "-"}</p>
              <p className="text-sm"><strong>الرقم الضريبي:</strong> {selectedInvoice?.sellerVatNumber || sellerSettings.sellerVatNumber || "-"}</p>
            </div>
            <div className="border rounded-lg p-3">
              <h3 className="font-bold text-sm mb-2">بيانات المشتري (Buyer)</h3>
              <p className="text-sm"><strong>الاسم:</strong> {selectedInvoice?.buyerName || selectedInvoice?.company?.name || "-"}</p>
              <p className="text-sm"><strong>العنوان:</strong> {selectedInvoice?.buyerAddress || selectedInvoice?.company?.address || "-"}</p>
              <p className="text-sm"><strong>الرقم الضريبي:</strong> {selectedInvoice?.buyerVatNumber || selectedInvoice?.company?.taxNumber || "-"}</p>
            </div>
          </div>

          <table className="w-full border-collapse mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-right text-sm">المنتج</th>
                <th className="border p-2 text-center text-sm">الكمية</th>
                <th className="border p-2 text-center text-sm">السعر</th>
                <th className="border p-2 text-center text-sm">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {selectedInvoice?.items?.map((item: any, i: number) => (
                <tr key={i}>
                  <td className="border p-2 text-sm">{item.description}</td>
                  <td className="border p-2 text-center text-sm">{item.quantity}</td>
                  <td className="border p-2 text-center text-sm">{parseFloat(item.price).toFixed(2)} ر.س</td>
                  <td className="border p-2 text-center text-sm">{(item.quantity * parseFloat(item.price)).toFixed(2)} ر.س</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-1/2 border p-4">
              <div className="flex justify-between mb-2 text-sm">
                <span>المجموع الفرعي (Subtotal):</span>
                <span>{parseFloat(selectedInvoice?.subtotal || "0").toFixed(2)} ر.س</span>
              </div>
              {parseFloat(selectedInvoice?.discountAmount || "0") > 0 && (
                <div className="flex justify-between mb-2 text-sm text-red-600">
                  <span>الخصم {selectedInvoice?.discountType === "percentage" ? `(${selectedInvoice.discountAmount}%)` : ""} (Discount):</span>
                  <span>- {(() => {
                    const sub = parseFloat(selectedInvoice?.subtotal || "0");
                    const disc = parseFloat(selectedInvoice?.discountAmount || "0");
                    return selectedInvoice?.discountType === "percentage" ? (sub * disc / 100).toFixed(2) : disc.toFixed(2);
                  })()} ر.س</span>
                </div>
              )}
              <div className="flex justify-between mb-2 text-sm">
                <span>ضريبة القيمة المضافة ({selectedInvoice?.vatRate || 15}%) (VAT):</span>
                <span>{parseFloat(selectedInvoice?.vatAmount || "0").toFixed(2)} ر.س</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>الإجمالي (Total):</span>
                <span>{parseFloat(selectedInvoice?.totalAmount || "0").toFixed(2)} ر.س</span>
              </div>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <img id="b2b-qrcode" alt="ZATCA QR" style={{ width: '120px', height: '120px' }} />
          </div>

          <div className="mt-4 pt-4 border-t text-center text-xs text-gray-500">
            <p>فاتورة ضريبية صادرة وفقاً لمتطلبات هيئة الزكاة والضريبة والجمارك (ZATCA)</p>
          </div>
        </div>
      </div>

      <Dialog open={isPartialPaymentOpen} onOpenChange={setIsPartialPaymentOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تسجيل دفعة</DialogTitle>
            <DialogDescription>أدخل المبلغ المدفوع للفاتورة</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p>إجمالي الفاتورة: {parseFloat(selectedInvoice?.totalAmount || "0").toFixed(2)} ر.س</p>
            <p>المدفوع سابقاً: {parseFloat(selectedInvoice?.paidAmount || "0").toFixed(2)} ر.س</p>
            <p>المتبقي: {(parseFloat(selectedInvoice?.totalAmount || "0") - parseFloat(selectedInvoice?.paidAmount || "0")).toFixed(2)} ر.س</p>
            <Input
              type="number"
              step="0.01"
              value={partialAmount}
              onChange={(e) => setPartialAmount(e.target.value)}
              placeholder="المبلغ"
              data-testid="input-payment-amount"
            />
          </div>
          <DialogFooter>
            <Button onClick={submitPayment} disabled={updateStatus.isPending} data-testid="button-confirm-payment">
              {updateStatus.isPending ? "جاري الحفظ..." : "تأكيد الدفع"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">فواتير الشركات</h1>
          <p className="text-muted-foreground">فواتير للشركات والمؤسسات - متوافقة مع زاتكا</p>
        </div>
        <Button onClick={() => navigate("/invoices-b2b/create")} data-testid="button-add-b2b-invoice">
          <Plus className="w-4 h-4 ml-2" />
          فاتورة جديدة
        </Button>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <div className="relative max-w-xs">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="بحث..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pr-9"
              data-testid="input-search-invoice"
            />
          </div>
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
            size="sm"
            onClick={downloadReport}
            className="gap-2"
            data-testid="button-download-report"
          >
            <FileDown className="h-4 w-4" />
            تحميل التقرير
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={statusFilter === null ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(null)}
            data-testid="button-filter-all"
          >
            الكل
          </Button>
          <Button
            variant={statusFilter === "DRAFT" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(statusFilter === "DRAFT" ? null : "DRAFT")}
            className={statusFilter === "DRAFT" ? "bg-gray-500 hover:bg-gray-600" : "border-gray-400 text-gray-600"}
            data-testid="button-filter-draft"
          >
            مسودة
          </Button>
          <Button
            variant={statusFilter === "PARTIAL" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(statusFilter === "PARTIAL" ? null : "PARTIAL")}
            className={statusFilter === "PARTIAL" ? "bg-orange-500 hover:bg-orange-600" : "border-orange-400 text-orange-600"}
            data-testid="button-filter-partial"
          >
            جزئي
          </Button>
          <Button
            variant={statusFilter === "PAID" ? "default" : "outline"}
            size="sm"
            onClick={() => setStatusFilter(statusFilter === "PAID" ? null : "PAID")}
            className={statusFilter === "PAID" ? "bg-green-500 hover:bg-green-600" : "border-green-400 text-green-600"}
            data-testid="button-filter-paid"
          >
            مدفوعة
          </Button>
        </div>
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">رقم الفاتورة</TableHead>
              <TableHead className="text-right">الشركة</TableHead>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">الاستحقاق</TableHead>
              <TableHead className="text-right">الإجمالي</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-16" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : filteredInvoices?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  لا توجد فواتير
                </TableCell>
              </TableRow>
            ) : (
              filteredInvoices?.map((invoice) => (
                <TableRow key={invoice.id} data-testid={`row-invoice-${invoice.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      {invoice.invoiceNumber}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-muted-foreground" />
                      {invoice.company?.name || invoice.buyerName || "-"}
                    </div>
                  </TableCell>
                  <TableCell>{format(new Date(invoice.date), 'yyyy-MM-dd')}</TableCell>
                  <TableCell>{format(new Date(invoice.dueDate), 'yyyy-MM-dd')}</TableCell>
                  <TableCell className="font-medium">{parseFloat(invoice.totalAmount).toFixed(2)} ر.س</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(invoice.status)}>
                      {getStatusLabel(invoice.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-menu-invoice-${invoice.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => downloadPDF(invoice)}>
                          <Download className="w-4 h-4 ml-2" />
                          تحميل PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => sendWhatsApp(invoice)} data-testid={`button-whatsapp-invoice-${invoice.id}`}>
                          <MessageCircle className="w-4 h-4 ml-2" />
                          إرسال عبر واتساب
                        </DropdownMenuItem>
                        {invoice.status !== 'PAID' && invoice.status !== 'CANCELLED' && (
                          <DropdownMenuItem onClick={() => handlePayment(invoice)}>
                            <CheckCircle className="w-4 h-4 ml-2" />
                            تسجيل دفعة
                          </DropdownMenuItem>
                        )}
                        {invoice.status === 'DRAFT' && (
                          <DropdownMenuItem onClick={() => updateStatus.mutate({ id: invoice.id, status: "SENT" })}>
                            <Clock className="w-4 h-4 ml-2" />
                            إرسال
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
