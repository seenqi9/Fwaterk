import { useInvoices, useUpdateInvoiceStatus, useCreateInvoice } from "@/hooks/use-invoices";
import { useClients } from "@/hooks/use-clients";
import { useProducts } from "@/hooks/use-products";
import { useState } from "react";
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
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { z } from "zod";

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
  const updateStatus = useUpdateInvoiceStatus();
  const createInvoice = useCreateInvoice();
  const { toast } = useToast();

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      clientId: 0,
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
    createInvoice.mutate(data, {
      onSuccess: () => {
        toast({ title: "نجاح", description: "تم إنشاء الفاتورة بنجاح" });
        setIsDialogOpen(false);
        form.reset();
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
      case 'SENT': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'OVERDUE': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'PAID': return 'مدفوعة';
      case 'SENT': return 'مرسلة';
      case 'OVERDUE': return 'متأخرة';
      case 'DRAFT': return 'مسودة';
      case 'CANCELLED': return 'ملغاة';
      default: return status;
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-3xl font-display font-bold text-foreground">الفواتير</h1>
          <p className="text-muted-foreground mt-1">إنشاء وإدارة فواتير المبيعات الخاصة بك.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              فاتورة جديدة
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto" dir="rtl">
            <DialogHeader>
              <DialogTitle className="text-right">إنشاء فاتورة جديدة</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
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

                <div className="grid grid-cols-2 gap-4">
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
                    <div key={field.id} className="grid grid-cols-12 gap-2 items-end border-b pb-4">
                      <div className="col-span-4">
                        <FormField
                          control={form.control}
                          name={`items.${index}.productId`}
                          render={({ field: productField }) => (
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only" : ""}>المنتج</FormLabel>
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
                      <div className="col-span-4">
                        <FormField
                          control={form.control}
                          name={`items.${index}.description`}
                          render={({ field }) => (
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only" : ""}>الوصف</FormLabel>
                              <FormControl>
                                <Input {...field} className="text-right" />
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
                            <FormItem className="text-right">
                              <FormLabel className={index > 0 ? "sr-only" : ""}>الكمية</FormLabel>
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

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-4">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-right">رقم الفاتورة</TableHead>
                <TableHead className="text-right">العميل</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-left">الإجمالي</TableHead>
                <TableHead className="w-[80px]"></TableHead>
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
                    {Number(invoice.totalAmount).toFixed(2)} ر.س
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" dir="rtl">
                        <DropdownMenuItem className="text-right">
                          <FileText className="w-4 h-4 ml-2" /> عرض التفاصيل
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-right">
                          <Printer className="w-4 h-4 ml-2" /> طباعة
                        </DropdownMenuItem>
                        <DropdownMenuItem className="text-right">
                          <Download className="w-4 h-4 ml-2" /> تحميل PDF
                        </DropdownMenuItem>
                        {invoice.status !== 'PAID' && (
                          <DropdownMenuItem onClick={() => updateStatus.mutate({ id: invoice.id, status: 'PAID' })} className="text-right">
                            تحديد كمدفوعة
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
        )}
      </div>
    </div>
  );
}
