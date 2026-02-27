import { useCreateInvoice } from "@/hooks/use-invoices";
import { useClients } from "@/hooks/use-clients";
import { useCompanies } from "@/hooks/use-companies";
import { useProducts } from "@/hooks/use-products";
import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const quoteFormSchema = insertInvoiceSchema.extend({
  items: z.array(z.object({
    productId: z.number().nullable(),
    description: z.string().min(1, "الوصف مطلوب"),
    quantity: z.number().min(1, "الكمية يجب أن تكون 1 على الأقل"),
    price: z.string().min(1, "السعر مطلوب"),
  }))
});

type QuoteFormValues = z.infer<typeof quoteFormSchema>;

export default function CreateQuote() {
  const [, navigate] = useLocation();
  const { data: clients } = useClients();
  const { data: companies } = useCompanies();
  const { data: products } = useProducts();
  const createInvoice = useCreateInvoice();
  const { toast } = useToast();

  const { data: nextQuoteData } = useQuery<{invoiceNumber: string}>({
    queryKey: ["/api/invoices/next-number/QUOTE"],
  });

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

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const onSubmit = (data: QuoteFormValues) => {
    createInvoice.mutate({ ...data, invoiceType: "QUOTE" }, {
      onSuccess: () => {
        toast({ title: "نجاح", description: "تم إنشاء عرض السعر بنجاح" });
        navigate("/quotes");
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

  const handleProductChange = (index: number, value: string) => {
    if (value === "custom") {
      form.setValue(`items.${index}.productId`, null);
      form.setValue(`items.${index}.description`, "");
      form.setValue(`items.${index}.price`, "0");
    } else {
      const product = products?.find(p => p.id === parseInt(value));
      if (product) {
        form.setValue(`items.${index}.productId`, product.id);
        form.setValue(`items.${index}.description`, product.name);
        form.setValue(`items.${index}.price`, product.price);
      }
    }
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate("/quotes")} data-testid="button-back">
          <ArrowRight className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">إنشاء عرض سعر جديد</h1>
          <p className="text-muted-foreground">عرض سعر للعملاء والشركات</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      <FormLabel className={index > 0 ? "sr-only" : ""}>المنتج / الخدمة</FormLabel>
                      <Select onValueChange={(value) => handleProductChange(index, value)}>
                        <SelectTrigger data-testid={`select-product-${index}`}>
                          <SelectValue placeholder="اختر أو اكتب أدناه" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="custom">كتابة يدوية</SelectItem>
                          {products?.map(product => (
                            <SelectItem key={product.id} value={product.id.toString()}>
                              {product.name} - {product.price} ر.س
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-3">
                      <FormField
                        control={form.control}
                        name={`items.${index}.description`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel className={index > 0 ? "sr-only" : ""}>الوصف</FormLabel>
                            <FormControl>
                              <Input placeholder="اسم المنتج أو الخدمة" {...field} data-testid={`input-description-${index}`} />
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
                              <Input type="number" min={1} {...field} onChange={e => field.onChange(parseInt(e.target.value) || 1)} data-testid={`input-quantity-${index}`} />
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
                              <Input type="number" step="0.01" placeholder="0.00" {...field} data-testid={`input-price-${index}`} />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="col-span-1">
                      {fields.length > 1 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} data-testid={`button-remove-item-${index}`}>
                          ×
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-3 pt-4 border-t">
                <Button type="submit" disabled={createInvoice.isPending} data-testid="button-save-quote">
                  {createInvoice.isPending ? "جاري الحفظ..." : "حفظ عرض السعر"}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("/quotes")} data-testid="button-cancel">
                  إلغاء
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
