import { useInvoices, useUpdateInvoiceStatus, useCreateInvoice, useConvertQuoteToInvoice } from "@/hooks/use-invoices";
import { useClients } from "@/hooks/use-clients";
import { useCompanies } from "@/hooks/use-companies";
import { useProducts } from "@/hooks/use-products";
import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Plus, Search, FileText, Download, MoreHorizontal, ArrowRight, MessageCircle } from "lucide-react";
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

const quoteFormSchema = insertInvoiceSchema.extend({
  items: z.array(z.object({
    productId: z.number().nullable(),
    description: z.string().min(1, "الوصف مطلوب"),
    quantity: z.number().min(1, "الكمية يجب أن تكون 1 على الأقل"),
    price: z.string().min(1, "السعر مطلوب"),
  }))
});

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export default function Quotes() {
  const { data: quotes, isLoading } = useInvoices("QUOTE");
  const { data: clients } = useClients();
  const { data: companies } = useCompanies();
  const { data: products } = useProducts();
  const [search, setSearch] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isConvertDialogOpen, setIsConvertDialogOpen] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<any>(null);
  const [quoteToConvert, setQuoteToConvert] = useState<any>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const createInvoice = useCreateInvoice();
  const convertQuote = useConvertQuoteToInvoice();
  const { toast } = useToast();

  const { data: nextQuoteData, refetch: refetchNextNumber } = useQuery<{invoiceNumber: string}>({
    queryKey: ["/api/invoices/next-number/QUOTE"],
  });

  const handleConvertQuote = (quote: any) => {
    setQuoteToConvert(quote);
    setIsConvertDialogOpen(true);
  };

  const submitConvert = (invoiceType: "B2C" | "B2B") => {
    if (!quoteToConvert) return;
    
    convertQuote.mutate(
      { id: quoteToConvert.id, invoiceType },
      {
        onSuccess: () => {
          toast({ title: "نجاح", description: `تم تحويل عرض السعر إلى ${invoiceType === "B2C" ? "فاتورة" : "فاتورة شركة"} بنجاح` });
          setIsConvertDialogOpen(false);
          setQuoteToConvert(null);
        },
        onError: (error) => {
          toast({ title: "خطأ", description: error.message, variant: "destructive" });
        }
      }
    );
  };

  const form = useForm<QuoteFormValues>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      clientId: null as any,
      companyId: null as any,
      invoiceNumber: "",
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      invoiceType: "QUOTE",
      vatRate: "15",
      discountType: "fixed" as "fixed" | "percentage",
      discountAmount: "0",
      items: [{ productId: null, description: "", quantity: 1, price: "0" }]
    },
  });

  useEffect(() => {
    if (nextQuoteData?.invoiceNumber) {
      form.setValue("invoiceNumber", nextQuoteData.invoiceNumber);
    }
  }, [nextQuoteData, form]);

  useEffect(() => {
    if (isDialogOpen) {
      refetchNextNumber();
    }
  }, [isDialogOpen, refetchNextNumber]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const onSubmit = (data: QuoteFormValues) => {
    createInvoice.mutate({ ...data, invoiceType: "QUOTE" }, {
      onSuccess: () => {
        toast({ title: "نجاح", description: "تم إنشاء عرض السعر بنجاح" });
        setIsDialogOpen(false);
        form.reset();
        refetchNextNumber();
      },
      onError: () => {
        toast({ 
          title: "خطأ", 
          description: "حدث خطأ أثناء حفظ عرض السعر",
          variant: "destructive" 
        });
      }
    });
  };

  const filteredQuotes = quotes?.filter(q => 
    q.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
    (q.client?.name || "").toLowerCase().includes(search.toLowerCase()) ||
    (q.company?.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'DRAFT': return 'مسودة';
      case 'SENT': return 'مرسل';
      case 'CANCELLED': return 'ملغى';
      default: return status;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'CANCELLED': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const downloadPDF = async (quote: any) => {
    if (!printRef.current) return;
    
    try {
      const res = await fetch(`/api/invoices/${quote.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch quote details");
      const fullQuote = await res.json();
      setSelectedQuote(fullQuote);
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
      link.download = `quote-${fullQuote?.invoiceNumber || 'document'}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
      
      toast({ title: "نجاح", description: "تم تحميل عرض السعر بنجاح" });
    } catch (error) {
      console.error('PDF generation error:', error);
      toast({ title: "خطأ", description: "فشل في تحميل عرض السعر", variant: "destructive" });
    }
  };

  const generateAndUploadPDF = async (quote: any): Promise<string | null> => {
    if (!printRef.current) return null;
    try {
      const res = await fetch(`/api/invoices/${quote.id}`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch quote details");
      const fullQuote = await res.json();
      setSelectedQuote(fullQuote);
      await new Promise(resolve => setTimeout(resolve, 300));

      const safeNumber = (fullQuote.invoiceNumber || 'document').replace(/[^a-zA-Z0-9\-_]/g, '');
      const checkRes = await fetch('/api/pdfs/check', {
        method: 'POST', credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType: 'quotation', docNumber: safeNumber })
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
      formData.append('docType', 'quotation');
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

  const sendWhatsApp = async (quote: any) => {
    const phone = quote.client?.phone || quote.company?.phone;
    if (!phone) {
      toast({ title: "خطأ", description: "لا يوجد رقم جوال للعميل", variant: "destructive" });
      return;
    }
    let normalized = phone.replace(/[\s\-\(\)\+]/g, '');
    if (normalized.startsWith('05')) normalized = '966' + normalized.slice(1);
    else if (normalized.startsWith('5') && normalized.length === 9) normalized = '966' + normalized;
    else if (normalized.startsWith('00966')) normalized = normalized.slice(2);

    toast({ title: "جاري التحضير", description: "جاري إنشاء ملف PDF..." });
    const pdfUrl = await generateAndUploadPDF(quote);

    let messageText = `مرحباً،\n\nمرفق عرض سعركم:\nالرقم: ${quote.invoiceNumber}\nالمبلغ: ${parseFloat(quote.totalAmount).toFixed(2)} ر.س`;
    if (pdfUrl) {
      messageText += `\n\nتحميل PDF:\n${pdfUrl}`;
    }

    const message = encodeURIComponent(messageText);
    window.open(`https://wa.me/${normalized}?text=${message}`, '_blank');
  };

  return (
    <div className="space-y-6" dir="rtl">
      <Dialog open={isConvertDialogOpen} onOpenChange={setIsConvertDialogOpen}>
        <DialogContent dir="rtl">
          <DialogHeader>
            <DialogTitle>تحويل عرض السعر إلى فاتورة</DialogTitle>
            <DialogDescription>
              اختر نوع الفاتورة التي تريد إنشاءها من عرض السعر رقم: {quoteToConvert?.invoiceNumber}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Button 
                onClick={() => submitConvert("B2C")} 
                disabled={convertQuote.isPending}
                className="h-24 flex flex-col gap-2"
                variant="outline"
                data-testid="button-convert-b2c"
              >
                <FileText className="w-8 h-8" />
                <span>فاتورة (للأفراد)</span>
              </Button>
              <Button 
                onClick={() => submitConvert("B2B")} 
                disabled={convertQuote.isPending}
                className="h-24 flex flex-col gap-2"
                variant="outline"
                data-testid="button-convert-b2b"
              >
                <FileText className="w-8 h-8" />
                <span>فاتورة شركة</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <div className="fixed left-[-9999px] top-0">
        <div ref={printRef} className="p-8 text-right bg-white text-black w-[210mm] min-h-[297mm]" dir="rtl" style={{ fontFamily: 'Cairo, sans-serif' }}>
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold">{selectedQuote?.sellerName || "فواتيرك"}</h2>
            <h1 className="text-xl font-bold text-primary mt-2">عرض سعر</h1>
            <p className="text-sm text-gray-500">Price Quotation</p>
          </div>

          <div className="border rounded-lg p-4 mb-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm"><strong>رقم العرض:</strong> {selectedQuote?.invoiceNumber}</p>
                <p className="text-sm"><strong>التاريخ:</strong> {selectedQuote?.date}</p>
                <p className="text-sm"><strong>صالح حتى:</strong> {selectedQuote?.dueDate}</p>
              </div>
              <div>
                <p className="text-sm"><strong>العميل:</strong> {selectedQuote?.client?.name || selectedQuote?.company?.name || "-"}</p>
                <p className="text-sm"><strong>الجوال:</strong> {selectedQuote?.client?.phone || selectedQuote?.company?.phone || "-"}</p>
                <p className="text-sm"><strong>العنوان:</strong> {selectedQuote?.client?.address || selectedQuote?.company?.address || "-"}</p>
              </div>
            </div>
          </div>

          <table className="w-full border-collapse mb-6">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2 text-right text-sm">المنتج / الخدمة</th>
                <th className="border p-2 text-center text-sm">الكمية</th>
                <th className="border p-2 text-center text-sm">السعر</th>
                <th className="border p-2 text-center text-sm">الإجمالي</th>
              </tr>
            </thead>
            <tbody>
              {selectedQuote?.items?.map((item: any, i: number) => (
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
                <span>المجموع الفرعي:</span>
                <span>{parseFloat(selectedQuote?.subtotal || "0").toFixed(2)} ر.س</span>
              </div>
              {parseFloat(selectedQuote?.discountAmount || "0") > 0 && (
                <div className="flex justify-between mb-2 text-sm text-red-600">
                  <span>الخصم {selectedQuote?.discountType === "percentage" ? `(${selectedQuote.discountAmount}%)` : ""}:</span>
                  <span>- {(() => {
                    const sub = parseFloat(selectedQuote?.subtotal || "0");
                    const disc = parseFloat(selectedQuote?.discountAmount || "0");
                    return selectedQuote?.discountType === "percentage" ? (sub * disc / 100).toFixed(2) : disc.toFixed(2);
                  })()} ر.س</span>
                </div>
              )}
              <div className="flex justify-between mb-2 text-sm">
                <span>ضريبة القيمة المضافة ({selectedQuote?.vatRate || 15}%):</span>
                <span>{parseFloat(selectedQuote?.vatAmount || "0").toFixed(2)} ر.س</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t pt-2">
                <span>الإجمالي:</span>
                <span>{parseFloat(selectedQuote?.totalAmount || "0").toFixed(2)} ر.س</span>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t text-center text-xs text-gray-500">
            <p>هذا عرض سعر وليس فاتورة ضريبية</p>
            <p>This is a price quotation, not a tax invoice</p>
          </div>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">عروض الأسعار</h1>
          <p className="text-muted-foreground">إدارة عروض الأسعار للعملاء</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-quote">
              <Plus className="w-4 h-4 ml-2" />
              عرض سعر جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle>إنشاء عرض سعر جديد</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">رقم عرض السعر</label>
                    <Input value={nextQuoteData?.invoiceNumber || "..."} disabled className="bg-muted mt-1" data-testid="input-quote-number" />
                    <p className="text-xs text-muted-foreground mt-1">يُولّد تلقائياً</p>
                  </div>
                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>العميل</FormLabel>
                        <Select 
                          onValueChange={(value) => {
                            if (value.startsWith('client-')) {
                              field.onChange(parseInt(value.replace('client-', '')));
                              form.setValue('companyId', null as any);
                            } else if (value.startsWith('company-')) {
                              form.setValue('companyId', parseInt(value.replace('company-', '')));
                              field.onChange(null);
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger data-testid="select-quote-customer">
                              <SelectValue placeholder="اختر العميل" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {clients?.map(client => (
                              <SelectItem key={`client-${client.id}`} value={`client-${client.id}`}>
                                {client.name} (عميل)
                              </SelectItem>
                            ))}
                            {companies?.map(company => (
                              <SelectItem key={`company-${company.id}`} value={`company-${company.id}`}>
                                {company.name} (شركة)
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="dueDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>صالح حتى</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-quote-valid-until" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-3 gap-4 p-3 border rounded-lg bg-muted/30">
                  <div>
                    <label className="text-sm font-medium">نوع الخصم</label>
                    <Select value={form.watch("discountType") || "fixed"} onValueChange={(v) => form.setValue("discountType", v as "fixed" | "percentage")}>
                      <SelectTrigger className="mt-1" data-testid="select-discount-type">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fixed">مبلغ ثابت</SelectItem>
                        <SelectItem value="percentage">نسبة %</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">قيمة الخصم</label>
                    <Input type="number" step="0.01" min="0" value={form.watch("discountAmount") || "0"} onChange={(e) => form.setValue("discountAmount", e.target.value)} className="mt-1" data-testid="input-discount-amount" />
                  </div>
                  <div className="flex items-end">
                    <p className="text-sm text-muted-foreground pb-2">{form.watch("discountType") === "percentage" ? "% من المجموع الفرعي" : "ر.س"}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold">البنود</h3>
                    <Button type="button" variant="outline" size="sm" onClick={() => append({ productId: null, description: "", quantity: 1, price: "0" })}>
                      <Plus className="w-4 h-4 ml-1" />
                      إضافة بند
                    </Button>
                  </div>
                  {fields.map((field, index) => (
                    <div key={field.id} className="grid grid-cols-12 gap-2 items-end">
                      <div className="col-span-4">
                        <FormField
                          control={form.control}
                          name={`items.${index}.productId`}
                          render={({ field: productField }) => (
                            <FormItem>
                              <FormLabel className={index > 0 ? "sr-only" : ""}>المنتج</FormLabel>
                              <Select 
                                onValueChange={(value) => {
                                  if (value === "custom") {
                                    productField.onChange(null);
                                  } else {
                                    const product = products?.find(p => p.id === parseInt(value));
                                    if (product) {
                                      productField.onChange(product.id);
                                      form.setValue(`items.${index}.description`, product.name);
                                      form.setValue(`items.${index}.price`, product.price);
                                    }
                                  }
                                }}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="اختر منتج" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="custom">بند مخصص</SelectItem>
                                  {products?.map(product => (
                                    <SelectItem key={product.id} value={product.id.toString()}>
                                      {product.name}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-3">
                        <FormField
                          control={form.control}
                          name={`items.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className={index > 0 ? "sr-only" : ""}>الوصف</FormLabel>
                              <FormControl>
                                <Input placeholder="الوصف" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-2">
                        <FormField
                          control={form.control}
                          name={`items.${index}.quantity`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className={index > 0 ? "sr-only" : ""}>الكمية</FormLabel>
                              <FormControl>
                                <Input type="number" min={1} {...field} onChange={e => field.onChange(parseInt(e.target.value) || 1)} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-2">
                        <FormField
                          control={form.control}
                          name={`items.${index}.price`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className={index > 0 ? "sr-only" : ""}>السعر</FormLabel>
                              <FormControl>
                                <Input type="number" step="0.01" placeholder="0.00" {...field} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="col-span-1">
                        {fields.length > 1 && (
                          <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                            ×
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                <DialogFooter>
                  <Button type="submit" disabled={createInvoice.isPending} data-testid="button-save-quote">
                    {createInvoice.isPending ? "جاري الحفظ..." : "حفظ عرض السعر"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="بحث..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pr-9"
          data-testid="input-search-quote"
        />
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">رقم العرض</TableHead>
              <TableHead className="text-right">العميل/الشركة</TableHead>
              <TableHead className="text-right">التاريخ</TableHead>
              <TableHead className="text-right">صالح حتى</TableHead>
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
            ) : filteredQuotes?.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  لا توجد عروض أسعار
                </TableCell>
              </TableRow>
            ) : (
              filteredQuotes?.map((quote) => (
                <TableRow key={quote.id} data-testid={`row-quote-${quote.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-muted-foreground" />
                      {quote.invoiceNumber}
                    </div>
                  </TableCell>
                  <TableCell>{quote.client?.name || quote.company?.name || "-"}</TableCell>
                  <TableCell>{format(new Date(quote.date), 'yyyy-MM-dd')}</TableCell>
                  <TableCell>{format(new Date(quote.dueDate), 'yyyy-MM-dd')}</TableCell>
                  <TableCell className="font-medium">{parseFloat(quote.totalAmount).toFixed(2)} ر.س</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={getStatusColor(quote.status)}>
                      {getStatusLabel(quote.status)}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-menu-quote-${quote.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => downloadPDF(quote)}>
                          <Download className="w-4 h-4 ml-2" />
                          تحميل PDF
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => sendWhatsApp(quote)} data-testid={`button-whatsapp-quote-${quote.id}`}>
                          <MessageCircle className="w-4 h-4 ml-2" />
                          إرسال عبر واتساب
                        </DropdownMenuItem>
                        {quote.status !== 'CANCELLED' && (
                          <DropdownMenuItem onClick={() => handleConvertQuote(quote)}>
                            <ArrowRight className="w-4 h-4 ml-2" />
                            تحويل لفاتورة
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
