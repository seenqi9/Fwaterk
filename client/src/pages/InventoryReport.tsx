import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { Package, FileDown, AlertTriangle, CheckCircle, XCircle } from "lucide-react";
import { jsPDF } from "jspdf";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Product {
  id: number;
  name: string;
  description: string | null;
  price: string;
  stock: number;
  isInventoryTracked: boolean;
}

export default function InventoryReport() {
  const { toast } = useToast();

  const { data: products = [], isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const trackedProducts = products.filter(p => p.isInventoryTracked);
  const totalStock = trackedProducts.reduce((sum, p) => sum + (p.stock || 0), 0);
  const lowStockProducts = trackedProducts.filter(p => p.stock > 0 && p.stock < 10);
  const outOfStockProducts = trackedProducts.filter(p => p.stock === 0);
  const healthyStockProducts = trackedProducts.filter(p => p.stock >= 10);

  const getStockStatus = (stock: number) => {
    if (stock === 0) return { label: "نفد", color: "bg-red-100 text-red-700 border-red-200", icon: XCircle };
    if (stock < 10) return { label: "منخفض", color: "bg-orange-100 text-orange-700 border-orange-200", icon: AlertTriangle };
    return { label: "متوفر", color: "bg-green-100 text-green-700 border-green-200", icon: CheckCircle };
  };

  const downloadReport = () => {
    if (trackedProducts.length === 0) {
      toast({
        title: "لا توجد منتجات",
        description: "لا توجد منتجات مخزونة لتصديرها",
        variant: "destructive",
      });
      return;
    }

    const doc = new jsPDF();
    doc.setFont("helvetica");
    
    doc.setFontSize(20);
    doc.text("Inventory Report", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    doc.text(`Generated: ${format(new Date(), "yyyy-MM-dd HH:mm")}`, 105, 30, { align: "center" });
    
    doc.setFontSize(11);
    doc.text(`Total Tracked Products: ${trackedProducts.length}`, 20, 45);
    doc.text(`Total Stock Units: ${totalStock}`, 20, 52);
    doc.text(`Low Stock Products: ${lowStockProducts.length}`, 20, 59);
    doc.text(`Out of Stock Products: ${outOfStockProducts.length}`, 20, 66);
    doc.text(`Healthy Stock Products: ${healthyStockProducts.length}`, 20, 73);
    
    let y = 88;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(10);
    doc.text("Product Name", 20, y);
    doc.text("Price (SAR)", 100, y);
    doc.text("Stock Qty", 140, y);
    doc.text("Status", 170, y);
    
    y += 10;
    trackedProducts.forEach((product) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      const status = getStockStatus(product.stock);
      doc.text(product.name.substring(0, 35), 20, y);
      doc.text(parseFloat(product.price).toLocaleString(), 100, y);
      doc.text(`${product.stock}`, 140, y);
      doc.text(product.stock === 0 ? "Out" : product.stock < 10 ? "Low" : "OK", 170, y);
      y += 7;
    });
    
    doc.save(`inventory-report-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast({
      title: "تم تحميل التقرير",
      description: `تم تصدير ${trackedProducts.length} منتج`,
    });
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-right">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Package className="w-7 h-7 text-primary" />
            تقرير المخزون
          </h1>
          <p className="text-muted-foreground mt-1">استعراض كميات المخزون الحالية</p>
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
              <p className="text-sm text-blue-600 dark:text-blue-400 font-medium">المنتجات المتابعة</p>
              <p className="text-3xl font-bold text-blue-700 dark:text-blue-300 mt-1">
                {trackedProducts.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-950/20 dark:to-green-900/10 border-green-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-green-600 dark:text-green-400 font-medium">إجمالي الوحدات</p>
              <p className="text-3xl font-bold text-green-700 dark:text-green-300 mt-1">
                {totalStock.toLocaleString()}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-orange-100/50 dark:from-orange-950/20 dark:to-orange-900/10 border-orange-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-orange-600 dark:text-orange-400 font-medium">مخزون منخفض</p>
              <p className="text-3xl font-bold text-orange-700 dark:text-orange-300 mt-1">
                {lowStockProducts.length}
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-red-50 to-red-100/50 dark:from-red-950/20 dark:to-red-900/10 border-red-200/50">
          <CardContent className="pt-6">
            <div className="text-center">
              <p className="text-sm text-red-600 dark:text-red-400 font-medium">نفد من المخزون</p>
              <p className="text-3xl font-bold text-red-700 dark:text-red-300 mt-1">
                {outOfStockProducts.length}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5 text-primary" />
            قائمة المنتجات والمخزون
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
                  <TableHead className="text-right">اسم المنتج</TableHead>
                  <TableHead className="text-right">الوصف</TableHead>
                  <TableHead className="text-left">السعر</TableHead>
                  <TableHead className="text-center">الكمية</TableHead>
                  <TableHead className="text-center">الحالة</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trackedProducts.map((product) => {
                  const status = getStockStatus(product.stock);
                  const StatusIcon = status.icon;
                  return (
                    <TableRow key={product.id}>
                      <TableCell className="font-medium">{product.name}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {product.description?.substring(0, 30) || "-"}
                      </TableCell>
                      <TableCell className="text-left font-bold">
                        {parseFloat(product.price).toLocaleString()} ر.س
                      </TableCell>
                      <TableCell className="text-center">
                        <span className={`font-bold ${product.stock === 0 ? 'text-red-600' : product.stock < 10 ? 'text-orange-600' : 'text-green-600'}`}>
                          {product.stock}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={`${status.color} gap-1`}>
                          <StatusIcon className="w-3 h-3" />
                          {status.label}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })}
                {trackedProducts.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">
                      لا توجد منتجات مخزونة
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
