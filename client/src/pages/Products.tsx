import { useProducts, useCreateProduct, useDeleteProduct, useUpdateProduct } from "@/hooks/use-products";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from "@/components/ui/dialog";
import { Plus, Search, Package, Trash2, Pencil, Wrench, Box } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

type Product = {
  id: number;
  name: string;
  description: string | null;
  price: string;
  stockQuantity: number;
  isInventoryTracked: boolean;
};

export default function Products() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const { data: products, isLoading } = useProducts();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const createProduct = useCreateProduct();
  const updateProduct = useUpdateProduct();
  const deleteProduct = useDeleteProduct();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      stockQuantity: 0,
      isInventoryTracked: false,
    },
  });

  const editForm = useForm({
    resolver: zodResolver(insertProductSchema),
    defaultValues: {
      name: "",
      description: "",
      price: "",
      stockQuantity: 0,
      isInventoryTracked: false,
    },
  });

  const onSubmit = (data: any) => {
    createProduct.mutate(data, {
      onSuccess: () => {
        toast({ title: t('common.success'), description: t('messages.createSuccess') });
        setIsDialogOpen(false);
        form.reset();
      },
      onError: (err) => {
        console.error("Product submission error:", err);
        toast({ 
          title: t('common.error'), 
          description: t('messages.error'),
          variant: "destructive"
        });
      }
    });
  };

  const onEditSubmit = (data: any) => {
    if (!editingProduct) return;
    updateProduct.mutate({ id: editingProduct.id, data }, {
      onSuccess: () => {
        toast({ title: t('common.success'), description: t('messages.updateSuccess') });
        setIsEditDialogOpen(false);
        setEditingProduct(null);
        editForm.reset();
      },
      onError: (err) => {
        console.error("Product update error:", err);
        toast({ 
          title: t('common.error'), 
          description: t('messages.error'),
          variant: "destructive"
        });
      }
    });
  };

  const openEditDialog = (product: Product) => {
    setEditingProduct(product);
    editForm.reset({
      name: product.name,
      description: product.description || "",
      price: product.price,
      stockQuantity: product.stockQuantity,
      isInventoryTracked: product.isInventoryTracked,
    });
    setIsEditDialogOpen(true);
  };

  const filteredProducts = products?.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className={isRTL ? "text-right" : "text-left"}>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('products.title')}</h1>
          <p className="text-muted-foreground mt-1">إدارة المخزون وقائمة الخدمات والمنتجات الخاصة بك.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20" data-testid="button-add-product">
              <Plus className="w-4 h-4" />
              {t('products.newProduct')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]" dir={isRTL ? 'rtl' : 'ltr'}>
            <DialogHeader>
              <DialogTitle className={isRTL ? "text-right" : "text-left"}>{t('products.newProduct')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('products.productName')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('products.productName')} {...field} className={isRTL ? "text-right" : "text-left"} data-testid="input-product-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('common.description')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder={t('common.description')} 
                          className={`resize-none ${isRTL ? "text-right" : "text-left"}`}
                          {...field} 
                          value={field.value || ''} 
                          data-testid="input-product-description"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('common.price')}</FormLabel>
                      <FormControl>
                        <Input type="number" step="0.01" placeholder="0.00" {...field} className={isRTL ? "text-right" : "text-left"} data-testid="input-product-price" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="isInventoryTracked"
                  render={({ field }) => (
                    <FormItem className="flex flex-row-reverse items-start space-x-3 space-x-reverse space-y-0 rounded-md border p-4">
                      <FormControl>
                        <Checkbox
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          data-testid="checkbox-inventory-tracked"
                        />
                      </FormControl>
                      <div className={`space-y-1 leading-none ${isRTL ? "text-right" : "text-left"}`}>
                        <FormLabel>{t('products.inventoryTracked')}</FormLabel>
                        <FormDescription>
                          فعّل هذا الخيار إذا كان منتجاً ماديّاً يحتاج لتتبع الكمية. اتركه معطّلاً للخدمات.
                        </FormDescription>
                      </div>
                    </FormItem>
                  )}
                />
                {form.watch("isInventoryTracked") && (
                  <FormField
                    control={form.control}
                    name="stockQuantity"
                    render={({ field }) => (
                      <FormItem className={isRTL ? "text-right" : "text-left"}>
                        <FormLabel>{t('products.stock')}</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            {...field} 
                            onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                            className={isRTL ? "text-right" : "text-left"} 
                            data-testid="input-product-stock"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                <DialogFooter className="pt-4 flex-row-reverse">
                  <Button type="submit" className="w-full" disabled={createProduct.isPending} data-testid="button-save-product">
                    {t('common.save')}
                  </Button>
                  {Object.keys(form.formState.errors).length > 0 && (
                    <div className={`text-red-500 text-xs mt-2 ${isRTL ? "text-right" : "text-left"} w-full`}>
                      يرجى التحقق من صحة البيانات المدخلة
                    </div>
                  )}
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[425px]" dir={isRTL ? 'rtl' : 'ltr'}>
          <DialogHeader>
            <DialogTitle className={isRTL ? "text-right" : "text-left"}>{t('common.edit')}</DialogTitle>
          </DialogHeader>
          <Form {...editForm}>
            <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
              <FormField
                control={editForm.control}
                name="name"
                render={({ field }) => (
                  <FormItem className={isRTL ? "text-right" : "text-left"}>
                    <FormLabel>{t('products.productName')}</FormLabel>
                    <FormControl>
                      <Input placeholder={t('products.productName')} {...field} className={isRTL ? "text-right" : "text-left"} data-testid="input-edit-product-name" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="description"
                render={({ field }) => (
                  <FormItem className={isRTL ? "text-right" : "text-left"}>
                    <FormLabel>{t('common.description')}</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder={t('common.description')} 
                        className={`resize-none ${isRTL ? "text-right" : "text-left"}`}
                        {...field} 
                        value={field.value || ''} 
                        data-testid="input-edit-product-description"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="price"
                render={({ field }) => (
                  <FormItem className={isRTL ? "text-right" : "text-left"}>
                    <FormLabel>{t('common.price')}</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} className={isRTL ? "text-right" : "text-left"} data-testid="input-edit-product-price" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={editForm.control}
                name="isInventoryTracked"
                render={({ field }) => (
                  <FormItem className="flex flex-row-reverse items-start space-x-3 space-x-reverse space-y-0 rounded-md border p-4">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                        data-testid="checkbox-edit-inventory-tracked"
                      />
                    </FormControl>
                    <div className={`space-y-1 leading-none ${isRTL ? "text-right" : "text-left"}`}>
                      <FormLabel>{t('products.inventoryTracked')}</FormLabel>
                      <FormDescription>
                        فعّل هذا الخيار إذا كان منتجاً ماديّاً يحتاج لتتبع الكمية. اتركه معطّلاً للخدمات.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              {editForm.watch("isInventoryTracked") && (
                <FormField
                  control={editForm.control}
                  name="stockQuantity"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('products.stock')}</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={e => field.onChange(parseInt(e.target.value) || 0)} 
                          className={isRTL ? "text-right" : "text-left"} 
                          data-testid="input-edit-product-stock"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
              <DialogFooter className="pt-4 flex-row-reverse">
                <Button type="submit" className="w-full" disabled={updateProduct.isPending} data-testid="button-update-product">
                  {t('common.save')}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <div className="relative">
        <Search className={`absolute ${isRTL ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground`} />
        <Input 
          className={`${isRTL ? "pr-10" : "pl-10"} bg-card border-border/50 max-w-md ${isRTL ? "text-right" : "text-left"}`} 
          placeholder={t('common.search')} 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          data-testid="input-search-product"
        />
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
                <TableHead className={isRTL ? "text-right" : "text-left"}>البند</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>النوع</TableHead>
                <TableHead className="text-center">المخزون</TableHead>
                <TableHead className={isRTL ? "text-left" : "text-right"}>السعر</TableHead>
                <TableHead className="w-[120px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredProducts?.map((product) => (
                <TableRow key={product.id} className="hover:bg-muted/30 transition-colors group" data-testid={`row-product-${product.id}`}>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className={`flex items-center gap-3 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                      <div className={cn(
                        "w-10 h-10 rounded-xl flex items-center justify-center",
                        product.isInventoryTracked 
                          ? "bg-orange-50 text-orange-600" 
                          : "bg-blue-50 text-blue-600"
                      )}>
                        {product.isInventoryTracked ? <Box className="w-5 h-5" /> : <Wrench className="w-5 h-5" />}
                      </div>
                      <div>
                        <span className="font-semibold">{product.name}</span>
                        {product.description && (
                          <p className="text-xs text-muted-foreground truncate max-w-xs">{product.description}</p>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <Badge variant={product.isInventoryTracked ? "default" : "secondary"}>
                      {product.isInventoryTracked ? t('products.trackedProduct') : t('products.service')}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center">
                    {product.isInventoryTracked ? (
                      <span className={cn(
                        "px-2 py-1 rounded-full text-xs font-bold",
                        (product.stockQuantity || 0) > 10 ? "bg-green-100 text-green-700" : 
                        (product.stockQuantity || 0) > 0 ? "bg-yellow-100 text-yellow-700" : 
                        "bg-red-100 text-red-700"
                      )}>
                        {product.stockQuantity || 0}
                      </span>
                    ) : (
                      <span className="text-muted-foreground text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell className={isRTL ? "text-left" : "text-right"} style={{fontWeight: "bold"}}>
                    {Number(product.price).toFixed(2)} ر.س
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className={`flex items-center gap-1 ${isRTL ? "justify-end" : "justify-start"}`}>
                      <Button 
                        variant="ghost" 
                        size="icon"
                        onClick={() => openEditDialog(product as Product)}
                        data-testid={`button-edit-product-${product.id}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                        onClick={() => {
                          if (confirm(`${t('common.delete')}؟`)) {
                            deleteProduct.mutate(product.id);
                          }
                        }}
                        data-testid={`button-delete-product-${product.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {filteredProducts?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                    {t('common.noData')}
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
