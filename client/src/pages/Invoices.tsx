import { useInvoices, useUpdateInvoiceStatus, useCreateInvoice } from "@/hooks/use-invoices";
import { useClients } from "@/hooks/use-clients";
import { useProducts } from "@/hooks/use-products";
import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Plus, Search, FileText, Download, Printer, MoreHorizontal, Trash2 } from "lucide-react";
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
  DialogTrigger,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { z } from "zod";
import { useReactToPrint } from "react-to-print";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

// Create a schema that matches what the backend expects for CreateInvoiceRequest
const invoiceFormSchema = insertInvoiceSchema.extend({
  items: z.array(z.object({
    productId: z.number().nullable(),
    description: z.string().min(1, "الوصف مطلوب"),
    quantity: z.number().min(1, "الكمية يجب أن تكون 1 على الأقل"),
    price: z.string().min(1, "السعر مطلوب"),
  }))
});

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

export default function Invoices() {
  const { data: invoices, isLoading } = useInvoices();
  const { data: clients } = useClients();
  const { data: products } = useProducts();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isPartialPaymentOpen, setIsPartialPaymentOpen] = useState(false);
  const [partialAmount, setPartialAmount] = useState("");
  const [selectedInvoice, setSelectedInvoice] = useState<any>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const updateStatus = useUpdateInvoiceStatus();
  const createInvoice = useCreateInvoice();
  const { toast } = useToast();

  const handlePrint = useReactToPrint({
    content: () => printRef.current,
  });

  const downloadPDF = async (invoice: any) => {
    if (!printRef.current) return;
    
    try {
      // Fetch full invoice with items
      const url = `/api/invoices/${invoice.id}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch invoice details");
      const fullInvoice = await res.json();
      
      // Update selected invoice with full data including items
      setSelectedInvoice(fullInvoice);
      
      // Wait for content to render with items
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
      
      // Use blob for more reliable download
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

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      clientId: undefined as any,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ productId: null, description: "", quantity: 1, price: "0" }]
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const onSubmit = (data: InvoiceFormValues) => {
    console.log("Submitting invoice data:", data);
    createInvoice.mutate(data, {
      onSuccess: () => {
        toast({ title: "نجاح", description: "تم إنشاء الفاتورة بنجاح" });
        setIsDialogOpen(false);
        form.reset();
      },
      onError: (error) => {
        console.error("Submission error:", error);
        toast({ 
          title: "خطأ", 
          description: "حدث خطأ أثناء حفظ الفاتورة. تأكد من إدخال جميع البيانات بشكل صحيح.",
          variant: "destructive" 
        });
      }
    });
  };

  const filteredInvoices = invoices?.filter(inv => 
    inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    inv.client.name.toLowerCase().includes(search.toLowerCase())
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PAID': return 'bg-green-100 text-green-700 border-green-200';
      case 'PARTIAL': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'OVERDUE': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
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

  return (
    <div className="space-y-6" dir="rtl">
      {/* Print area - positioned off-screen for PDF capture */}
      <div className="fixed left-[-9999px] top-0">
        <div ref={printRef} className="p-8 text-right bg-white text-black w-[210mm] min-h-[297mm]" dir="rtl" style={{ fontFamily: 'Cairo, sans-serif' }}>
          <div className="flex justify-between items-start mb-12">
            <div>
              <h1 className="text-4xl font-bold text-primary mb-2">فاتورة ضريبية</h1>
              <p className="text-xl">رقم: {selectedInvoice?.invoiceNumber}</p>
            </div>
            <div className="text-left">
               <h2 className="text-2xl font-bold">فواتيرك</h2>
               <p>المملكة العربية السعودية</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 mb-12">
            <div>
              <h3 className="text-lg font-bold border-b mb-2 pb-1">إلى:</h3>
              <p className="text-xl font-bold">{selectedInvoice?.client?.name}</p>
              <p>{selectedInvoice?.client?.email}</p>
              <p>{selectedInvoice?.client?.phone}</p>
            </div>
            <div>
              <h3 className="text-lg font-bold border-b mb-2 pb-1">تفاصيل الفاتورة:</h3>
              <p>تاريخ الفاتورة: {selectedInvoice?.date && format(new Date(selectedInvoice.date), "yyyy-MM-dd")}</p>
              <p>تاريخ الاستحقاق: {selectedInvoice?.dueDate && format(new Date(selectedInvoice.dueDate), "yyyy-MM-dd")}</p>
            </div>
          </div>

          <table className="w-full mb-12 border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b-2 border-primary">
                <th className="p-3 text-right">الوصف</th>
                <th className="p-3 text-center">الكمية</th>
                <th className="p-3 text-left">السعر</th>
                <th className="p-3 text-left">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {selectedInvoice?.items?.map((item: any, i: number) => (
                <tr key={i} className="border-b">
                  <td className="p-3 text-right">{item.description}</td>
                  <td className="p-3 text-center">{item.quantity}</td>
                  <td className="p-3 text-left">{Number(item.price).toFixed(2)} ر.س</td>
                  <td className="p-3 text-left">{(item.quantity * Number(item.price)).toFixed(2)} ر.س</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex justify-end">
            <div className="w-64 space-y-2 border-t pt-4">
              <div className="flex justify-between font-bold text-2xl text-primary">
                <span>الإجمالي:</span>
                <span>{Number(selectedInvoice?.totalAmount || 0).toFixed(2)} ر.س</span>
              </div>
            </div>
          </div>
          
          <div className="mt-20 text-center text-sm text-gray-500">
            شكرًا لتعاملكم معنا!
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-3xl font-display font-bold text-foreground">الفواتير</h1>
          <p className="text-muted-foreground mt-1">إنشاء وإدارة فواتير المبيعات الخاصة بك.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20 w-full md:w-auto">
              <Plus className="w-4 h-4" />
              فاتورة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto w-[95vw]" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">إنشاء فاتورة جديدة</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>العميل</FormLabel>
                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value ? field.value.toString() : ""}>
                          <FormControl>
                            <SelectTrigger dir="rtl">
                              <SelectValue placeholder="اختر العميل" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent dir="rtl">
                            {clients?.map(c => (
                              <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="invoiceNumber"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>رقم الفاتورة</FormLabel>
                        <FormControl>
                          <Input {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="date"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>التاريخ</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field }) => (
                      <FormItem className="text-right">
                        <FormLabel>تاريخ الاستحقاق</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} className="text-right" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between flex-row-reverse">
                    <h3 className="font-bold">البنود</h3>
                    <Button type="button" variant="outline" size="sm" onClick={() => append({ productId: null, description: "", quantity: 1, price: "0" })}>
                      إضافة بند
                    </Button>
                  </div>
                  {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end border-b pb-4">
                      <div className="col-span-1 md:col-span-4">
                        <FormField
                          control={form.control}
                          name={`items.${index}.productId`}
                          render={({ field: productField }) => (
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only md:not-sr-only" : ""}>المنتج</FormLabel>
                              <Select onValueChange={(val) => {
                                const prodId = parseInt(val);
                                const prod = products?.find(p => p.id === prodId);
                                productField.onChange(prodId);
                                if (prod) {
                                  form.setValue(`items.${index}.description`, prod.name);
                                  form.setValue(`items.${index}.price`, prod.price);
                                }
                              }} value={productField.value ? productField.value.toString() : ""}>
                                <FormControl>
                                  <SelectTrigger dir="rtl">
                                    <SelectValue placeholder="اختر المنتج" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent dir="rtl">
                                  {products?.map(p => (
                                    <SelectItem key={p.id} value={p.id.toString()}>{p.name}</SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-1 md:col-span-3">
                        <FormField
                          control={form.control}
                          name={`items.${index}.description`}
                          render={({ field }) => (
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only md:not-sr-only" : ""}>الوصف</FormLabel>
                              <FormControl>
                                <Input {...field} className="text-right" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-1 md:col-span-2">
                        <FormField
                          control={form.control}
                          name={`items.${index}.price`}
                          render={({ field }) => (
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only md:not-sr-only" : ""}>السعر</FormLabel>
                              <FormControl>
                                <Input 
                                  {...field} 
                                  className="text-right" 
                                  onChange={(e) => field.onChange(e.target.value)}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-1 md:col-span-2">
                        <FormField
                          control={form.control}
                          name={`items.${index}.quantity`}
                          render={({ field }) => (
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only md:not-sr-only" : ""}>الكمية</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value))} className="text-right" />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-1">
                        <Button type="button" variant="ghost" size="icon" className="text-red-500" onClick={() => remove(index)}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <DialogFooter className="flex-row-reverse gap-2">
                  <Button type="submit" disabled={createInvoice.isPending}>حفظ الفاتورة</Button>
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>إلغاء</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            className="pr-10 bg-card border-border/50 text-right" 
            placeholder="بحث برقم الفاتورة أو العميل..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-x-auto">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <div className="min-w-[800px] md:min-w-full">
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-right">رقم الفاتورة</TableHead>
                <TableHead className="text-right">العميل</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-left">الإجمالي</TableHead>
                <TableHead className="w-[120px] text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredInvoices?.map((invoice) => (
                <TableRow key={invoice.id} className="hover:bg-muted/30 transition-colors group">
                  <TableCell className="font-mono text-sm font-semibold text-primary text-right">
                    {invoice.invoiceNumber}
                  </TableCell>
                  <TableCell className="font-medium text-right">
                    {invoice.client.name}
                  </TableCell>
                  <TableCell className="text-muted-foreground text-sm text-right">
                    {format(new Date(invoice.date), "yyyy-MM-dd")}
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant="outline" className={cn("rounded-md px-2 py-0.5 font-medium border", getStatusColor(invoice.status))}>
                      {getStatusLabel(invoice.status)}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-left font-bold">
                    <div className="flex flex-col items-start">
                      <span>{Number(invoice.totalAmount).toFixed(2)} ر.س</span>
                      {Number(invoice.paidAmount || 0) > 0 && Number(invoice.paidAmount) < Number(invoice.totalAmount) && (
                        <span className="text-xs text-muted-foreground">
                          المتبقي: {(Number(invoice.totalAmount) - Number(invoice.paidAmount)).toFixed(2)} ر.س
                        </span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-right flex gap-1 justify-end">
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => {
                        setSelectedInvoice(invoice);
                        setTimeout(() => handlePrint(), 100);
                      }}
                    >
                      <Printer className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="h-8 w-8"
                      onClick={() => downloadPDF(invoice)}
                    >
                      <Download className="w-4 h-4" />
                    </Button>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start">
                        <DropdownMenuItem className="text-right">
                          <FileText className="w-4 h-4 ml-2" /> عرض التفاصيل
                        </DropdownMenuItem>
                        {invoice.status !== 'PAID' && (
                          <DropdownMenuItem onClick={() => updateStatus.mutate({ id: invoice.id, status: 'PAID' })} className="text-right">
                            تحديد كمدفوعة
                          </DropdownMenuItem>
                        )}
                        {invoice.status !== 'PAID' && (
                          <DropdownMenuItem 
                            onClick={() => {
                              setSelectedInvoice(invoice);
                              setPartialAmount("");
                              setIsPartialPaymentOpen(true);
                            }} 
                            className="text-right"
                          >
                            دفع جزئي
                          </DropdownMenuItem>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredInvoices?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                    لا توجد فواتير.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          </div>
        )}
      </div>

      <Dialog open={isPartialPaymentOpen} onOpenChange={setIsPartialPaymentOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-right">تسجيل دفع جزئي</DialogTitle>
            <DialogDescription className="text-right">
              أدخل المبلغ الذي دفعه العميل للفاتورة رقم {selectedInvoice?.invoiceNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="flex flex-col gap-2 p-3 bg-muted rounded-lg text-sm text-right">
              <div className="flex justify-between">
                <span className="text-muted-foreground">إجمالي الفاتورة:</span>
                <span className="font-bold">{(() => {
                  const currentInv = invoices?.find(i => i.id === selectedInvoice?.id);
                  const val = currentInv?.totalAmount || selectedInvoice?.totalAmount || "0";
                  return parseFloat(val.toString()).toFixed(2);
                })()} ر.س</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">المبلغ المدفوع سابقاً:</span>
                <span className="font-bold text-blue-600">
                  {(() => {
                    const currentInv = invoices?.find(i => i.id === selectedInvoice?.id);
                    const val = currentInv?.paidAmount || selectedInvoice?.paidAmount || "0";
                    return parseFloat(val.toString()).toFixed(2);
                  })()} ر.س
                </span>
              </div>
              <div className="flex justify-between border-t border-border/50 pt-2 mt-1">
                <span className="text-muted-foreground font-bold">المتبقي:</span>
                <span className="font-bold text-red-600">
                  {(() => {
                    const currentInv = invoices?.find(i => i.id === selectedInvoice?.id);
                    const total = parseFloat((currentInv?.totalAmount || selectedInvoice?.totalAmount || "0").toString());
                    const paid = parseFloat((currentInv?.paidAmount || selectedInvoice?.paidAmount || "0").toString());
                    return (total - paid).toFixed(2);
                  })()} ر.س
                </span>
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium block text-right">المبلغ الجديد المدفوع</label>
              <Input 
                type="number" 
                className="text-right" 
                value={partialAmount} 
                onChange={(e) => setPartialAmount(e.target.value)}
                placeholder="0.00"
              />
            </div>
          </div>
          <DialogFooter className="flex-row-reverse gap-2">
            <Button 
              onClick={() => {
                const currentInvoice = invoices?.find(i => i.id === selectedInvoice?.id);
                if (!currentInvoice || !partialAmount || isNaN(parseFloat(partialAmount))) return;
                const newPaidAmount = (Number(currentInvoice.paidAmount || 0) + parseFloat(partialAmount)).toString();
                const newStatus = Number(newPaidAmount) >= Number(currentInvoice.totalAmount) ? 'PAID' : 'PARTIAL';
                updateStatus.mutate({ 
                  id: currentInvoice.id, 
                  status: newStatus as "PAID" | "PARTIAL",
                  paidAmount: newPaidAmount
                }, {
                  onSuccess: () => {
                    setIsPartialPaymentOpen(false);
                    setPartialAmount("");
                    toast({ title: "نجاح", description: "تم تحديث مبلغ الدفع" });
                  }
                });
              }}
              disabled={!partialAmount || parseFloat(partialAmount) <= 0}
            >
              حفظ الدفعة
            </Button>
            <Button variant="outline" onClick={() => setIsPartialPaymentOpen(false)}>إلغاء</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
