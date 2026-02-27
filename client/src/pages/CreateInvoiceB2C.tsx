import { useCreateInvoice } from "@/hooks/use-invoices";
import { useClients, useCreateClient } from "@/hooks/use-clients";
import { useProducts } from "@/hooks/use-products";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Plus, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertInvoiceSchema } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const invoiceFormSchema = insertInvoiceSchema.extend({
  items: z.array(z.object({
    productId: z.number().nullable(),
    description: z.string().min(1, "الوصف مطلوب"),
    quantity: z.number().min(1, "الكمية يجب أن تكون 1 على الأقل"),
    price: z.string().min(1, "السعر مطلوب"),
  }))
});

type InvoiceFormValues = z.infer<typeof invoiceFormSchema>;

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

export default function CreateInvoiceB2C() {
  const [, navigate] = useLocation();
  const { data: clients, refetch: refetchClients } = useClients();
  const { data: products } = useProducts();
  const createInvoice = useCreateInvoice();
  const createClient = useCreateClient();
  const { toast } = useToast();

  const [isNewClient, setIsNewClient] = useState(false);
  const [newClientName, setNewClientName] = useState("");
  const [newClientPhone, setNewClientPhone] = useState("");

  const sellerSettings = getSellerSettings();

  const { data: nextInvoiceData } = useQuery<{invoiceNumber: string}>({
    queryKey: ["/api/invoices/next-number/B2C"],
  });

  const form = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: {
      clientId: null as any,
      invoiceNumber: "",
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      invoiceType: "B2C",
      vatRate: "15",
      discountType: "fixed" as "fixed" | "percentage",
      discountAmount: "0",
      sellerName: sellerSettings.sellerName,
      sellerVatNumber: sellerSettings.sellerVatNumber,
      sellerAddress: sellerSettings.sellerAddress,
      items: [{ productId: null, description: "", quantity: 1, price: "0" }]
    },
  });

  useEffect(() => {
    if (nextInvoiceData?.invoiceNumber) {
      form.setValue("invoiceNumber", nextInvoiceData.invoiceNumber);
    }
  }, [nextInvoiceData, form]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "items"
  });

  const onSubmit = async (data: InvoiceFormValues) => {
    try {
      let clientId = data.clientId;

      if (isNewClient && newClientName.trim()) {
        const newClient = await createClient.mutateAsync({
          name: newClientName.trim(),
          phone: newClientPhone.trim() || null,
          email: null,
          address: null,
        });
        clientId = newClient.id;
        refetchClients();
      }

      createInvoice.mutate({
        ...data,
        clientId,
        invoiceType: "B2C",
        sellerName: sellerSettings.sellerName,
        sellerVatNumber: sellerSettings.sellerVatNumber,
        sellerAddress: sellerSettings.sellerAddress,
      }, {
        onSuccess: () => {
          toast({ title: "نجاح", description: "تم إنشاء الفاتورة بنجاح" });
          navigate("/invoices-b2c");
        },
        onError: () => {
          toast({
            title: "خطأ",
            description: "حدث خطأ أثناء حفظ الفاتورة",
            variant: "destructive"
          });
        }
      });
    } catch (error) {
      toast({ title: "خطأ", description: "حدث خطأ غير متوقع", variant: "destructive" });
    }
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
        <Button variant="ghost" size="icon" onClick={() => navigate("/invoices-b2c")} data-testid="button-back">
          <ArrowRight className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold" data-testid="text-page-title">إنشاء فاتورة ضريبية مبسطة</h1>
          <p className="text-muted-foreground">فاتورة للعملاء الأفراد - متوافقة مع زاتكا</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium">رقم الفاتورة</label>
                  <Input value={nextInvoiceData?.invoiceNumber || "..."} disabled className="bg-muted mt-1" data-testid="input-invoice-number" />
                  <p className="text-xs text-muted-foreground mt-1">يُولّد تلقائياً</p>
                </div>
                <div>
                  <label className="text-sm font-medium">العميل</label>
                  <div className="mt-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <Button type="button" variant={!isNewClient ? "default" : "outline"} size="sm" onClick={() => setIsNewClient(false)} data-testid="button-existing-client">
                        اختيار عميل
                      </Button>
                      <Button type="button" variant={isNewClient ? "default" : "outline"} size="sm" onClick={() => setIsNewClient(true)} data-testid="button-new-client">
                        عميل جديد
                      </Button>
                    </div>
                    {!isNewClient ? (
                      <Select onValueChange={(value) => form.setValue("clientId", parseInt(value))}>
                        <SelectTrigger data-testid="select-invoice-client">
                          <SelectValue placeholder="عميل نقدي" />
                        </SelectTrigger>
                        <SelectContent>
                          {clients?.map(client => (
                            <SelectItem key={client.id} value={client.id.toString()}>
                              {client.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="grid grid-cols-2 gap-2">
                        <Input placeholder="اسم العميل" value={newClientName} onChange={(e) => setNewClientName(e.target.value)} data-testid="input-new-client-name" />
                        <Input placeholder="رقم الجوال (05xxxxxxxx)" value={newClientPhone} onChange={(e) => setNewClientPhone(e.target.value)} data-testid="input-new-client-phone" />
                      </div>
                    )}
                  </div>
                </div>
              </div>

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
                      <div className="space-y-1">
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
                <Button type="submit" disabled={createInvoice.isPending} data-testid="button-save-invoice">
                  {createInvoice.isPending ? "جاري الحفظ..." : "حفظ الفاتورة"}
                </Button>
                <Button type="button" variant="outline" onClick={() => navigate("/invoices-b2c")} data-testid="button-cancel">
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
