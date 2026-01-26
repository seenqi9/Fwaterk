import { useExpenses, useCreateExpense, useDeleteExpense } from "@/hooks/use-expenses";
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
import { Plus, Search, Wallet, Trash2, Calendar as CalendarIcon, FileDown } from "lucide-react";
import { jsPDF } from "jspdf";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertExpenseSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function Expenses() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const { data: expenses, isLoading } = useExpenses();
  const [search, setSearch] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const { toast } = useToast();
  const createExpense = useCreateExpense();
  const deleteExpense = useDeleteExpense();
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const categoryKeys = ["rent", "utilities", "salaries", "supplies", "marketing", "other"];
  const categories = categoryKeys.map(key => ({
    key,
    label: t(`expenses.categories.${key}`)
  }));

  const form = useForm({
    resolver: zodResolver(insertExpenseSchema),
    defaultValues: {
      description: "",
      amount: "",
      category: "other",
      date: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = (data: any) => {
    createExpense.mutate(data, {
      onSuccess: () => {
        toast({ title: t('common.success'), description: t('messages.createSuccess') });
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  const filteredExpenses = expenses?.filter(e => {
    const matchesSearch = e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    
    const expenseDate = new Date(e.date);
    const matchesDateFrom = !dateFrom || expenseDate >= new Date(dateFrom);
    const matchesDateTo = !dateTo || expenseDate <= new Date(dateTo);
    
    return matchesSearch && matchesDateFrom && matchesDateTo;
  });

  const downloadReport = () => {
    if (!filteredExpenses || filteredExpenses.length === 0) {
      toast({
        title: t('expenses.title'),
        description: "No expenses to export",
        variant: "destructive",
      });
      return;
    }

    const doc = new jsPDF();
    doc.setFont("helvetica");
    
    doc.setFontSize(20);
    doc.text("Expenses Report", 105, 20, { align: "center" });
    
    doc.setFontSize(12);
    const dateRangeText = dateFrom && dateTo 
      ? `From: ${dateFrom} - To: ${dateTo}`
      : dateFrom 
        ? `From: ${dateFrom}` 
        : dateTo 
          ? `To: ${dateTo}` 
          : "All Dates";
    doc.text(dateRangeText, 105, 30, { align: "center" });
    
    const totalAmount = filteredExpenses.reduce((sum, exp) => sum + parseFloat(exp.amount || "0"), 0);
    doc.setFontSize(11);
    doc.text(`Total Expenses: ${filteredExpenses.length}`, 20, 45);
    doc.text(`Total Amount: ${totalAmount.toFixed(2)} SAR`, 20, 52);
    
    let y = 70;
    doc.setFillColor(240, 240, 240);
    doc.rect(15, y - 5, 180, 8, "F");
    doc.setFontSize(10);
    doc.text("Description", 20, y);
    doc.text("Category", 80, y);
    doc.text("Date", 120, y);
    doc.text("Amount", 160, y);
    
    y += 10;
    filteredExpenses.forEach((exp) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text((exp.description || "-").substring(0, 25), 20, y);
      doc.text((exp.category || "-").substring(0, 15), 80, y);
      doc.text(format(new Date(exp.date), "yyyy-MM-dd"), 120, y);
      doc.text(`${parseFloat(exp.amount || "0").toFixed(2)}`, 160, y);
      y += 7;
    });
    
    doc.save(`expenses-report-${format(new Date(), "yyyy-MM-dd")}.pdf`);
    toast({
      title: t('common.success'),
      description: `Exported ${filteredExpenses.length} expenses`,
    });
  };

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className={isRTL ? "text-right" : "text-left"}>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('expenses.title')}</h1>
          <p className="text-muted-foreground mt-1">Track your business expenses.</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              {t('expenses.newExpense')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]" dir={isRTL ? 'rtl' : 'ltr'}>
            <DialogHeader>
              <DialogTitle className={isRTL ? "text-right" : "text-left"}>{t('expenses.newExpense')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('common.description')}</FormLabel>
                      <FormControl>
                        <Input placeholder="Office supplies, rent, etc." {...field} className={isRTL ? "text-right" : "text-left"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="amount"
                    render={({ field }) => (
                      <FormItem className={isRTL ? "text-right" : "text-left"}>
                        <FormLabel>{t('common.amount')} (SAR)</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" placeholder="0.00" {...field} className={isRTL ? "text-right" : "text-left"} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem className={isRTL ? "text-right" : "text-left"}>
                        <FormLabel>{t('expenses.category')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger dir={isRTL ? "rtl" : "ltr"}>
                              <SelectValue placeholder={t('expenses.category')} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent dir={isRTL ? "rtl" : "ltr"}>
                            {categories.map(cat => (
                              <SelectItem key={cat.key} value={cat.key}>{cat.label}</SelectItem>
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
                  name="date"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('common.date')}</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} className={isRTL ? "text-right" : "text-left"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter className={`pt-4 ${isRTL ? "flex-row-reverse" : ""}`}>
                  <Button type="submit" className="w-full" disabled={createExpense.isPending}>
                    {t('common.save')}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-4">
        <div className="relative max-w-xs">
          <Search className={`absolute ${isRTL ? "right-3" : "left-3"} top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground`} />
          <Input
            placeholder={t('common.search')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className={isRTL ? "pr-9" : "pl-9"}
            data-testid="input-search-expense"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t('common.from')}:</span>
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="w-40"
            data-testid="input-date-from"
          />
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">{t('common.to')}:</span>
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
          Download Report
        </Button>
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
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('common.description')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('expenses.category')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('common.date')}</TableHead>
                <TableHead className={isRTL ? "text-left" : "text-right"}>{t('common.amount')}</TableHead>
                <TableHead className="w-[80px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredExpenses?.map((expense) => (
                <TableRow key={expense.id} className="hover:bg-muted/30 transition-colors group">
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    {expense.description}
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded-md border border-border/50">
                      {t(`expenses.categories.${expense.category}`)}
                    </span>
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    {format(new Date(expense.date), "MMM d, yyyy")}
                  </TableCell>
                  <TableCell className={isRTL ? "text-left" : "text-right"}>
                    <span className="font-bold text-red-600">-{Number(expense.amount).toFixed(2)} SAR</span>
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <Button 
                      variant="ghost" size="icon" 
                      className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      onClick={() => {
                        if (confirm(t('messages.confirmDelete'))) {
                          deleteExpense.mutate(expense.id);
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredExpenses?.length === 0 && (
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