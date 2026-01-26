import { useCompanies, useCreateCompany, useDeleteCompany, useUpdateCompany } from "@/hooks/use-companies";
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
import { Plus, Search, MoreHorizontal, Building2, Mail, Phone, MapPin, Pencil, Trash2, FileText, User } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCompanySchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Companies() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const { data: companies, isLoading } = useCompanies();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const createCompany = useCreateCompany();
  const deleteCompany = useDeleteCompany();
  const updateCompany = useUpdateCompany();
  const [editingCompany, setEditingCompany] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertCompanySchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
      taxNumber: "",
      commercialRegister: "",
      contactPerson: "",
    },
  });

  const onSubmit = async (data: any) => {
    try {
      if (editingCompany) {
        await updateCompany.mutateAsync({ id: editingCompany.id, ...data });
        toast({ title: t('messages.updateSuccess') });
      } else {
        await createCompany.mutateAsync(data);
        toast({ title: t('messages.createSuccess') });
      }
      form.reset();
      setEditingCompany(null);
      setIsDialogOpen(false);
    } catch (error) {
      toast({ title: t('messages.error'), variant: "destructive" });
    }
  };

  const handleEdit = (company: any) => {
    setEditingCompany(company);
    form.reset({
      name: company.name || "",
      email: company.email || "",
      phone: company.phone || "",
      address: company.address || "",
      taxNumber: company.taxNumber || "",
      commercialRegister: company.commercialRegister || "",
      contactPerson: company.contactPerson || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteCompany.mutateAsync(id);
      toast({ title: t('messages.deleteSuccess') });
    } catch (error) {
      toast({ title: t('messages.error'), variant: "destructive" });
    }
  };

  const filteredCompanies = companies?.filter(company => 
    company.name.toLowerCase().includes(search.toLowerCase()) ||
    company.email?.toLowerCase().includes(search.toLowerCase()) ||
    company.phone?.includes(search)
  ) || [];

  return (
    <div className="p-6 space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t('companies.title')}</h1>
          <p className="text-muted-foreground">{t('companies.subtitle')}</p>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingCompany(null);
            form.reset();
          }
        }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-company">
              <Plus className="w-4 h-4 ml-2" />
              {t('companies.newCompany')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]" dir={isRTL ? 'rtl' : 'ltr'}>
            <DialogHeader>
              <DialogTitle>{editingCompany ? t('companies.editTitle') : t('companies.addTitle')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('companies.companyName')} *</FormLabel>
                      <FormControl>
                        <Input placeholder={t('companies.companyName')} {...field} data-testid="input-company-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('companies.email')}</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="email@company.com" {...field} data-testid="input-company-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('companies.phone')}</FormLabel>
                        <FormControl>
                          <Input placeholder="05xxxxxxxx" {...field} data-testid="input-company-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('companies.address')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('companies.address')} {...field} data-testid="input-company-address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="taxNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('companies.vatNumber')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('companies.vatNumber')} {...field} data-testid="input-company-tax" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="commercialRegister"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('companies.commercialReg')}</FormLabel>
                        <FormControl>
                          <Input placeholder={t('companies.commercialReg')} {...field} data-testid="input-company-cr" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="contactPerson"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('companies.contactPerson')}</FormLabel>
                      <FormControl>
                        <Input placeholder={t('companies.contactPerson')} {...field} data-testid="input-company-contact" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter>
                  <Button type="submit" disabled={createCompany.isPending || updateCompany.isPending} data-testid="button-save-company">
                    {createCompany.isPending || updateCompany.isPending ? t('messages.saving') : editingCompany ? t('common.edit') : t('common.add')}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground`} />
        <Input
          placeholder={t('common.search')}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className={isRTL ? 'pr-9' : 'pl-9'}
          data-testid="input-search-company"
        />
      </div>

      <div className="border rounded-lg overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className={isRTL ? 'text-right' : 'text-left'}>{t('companies.companyName')}</TableHead>
              <TableHead className={isRTL ? 'text-right' : 'text-left'}>{t('companies.email')}</TableHead>
              <TableHead className={isRTL ? 'text-right' : 'text-left'}>{t('companies.phone')}</TableHead>
              <TableHead className={isRTL ? 'text-right' : 'text-left'}>{t('companies.vatNumber')}</TableHead>
              <TableHead className={isRTL ? 'text-right' : 'text-left'}>{t('companies.contactPerson')}</TableHead>
              <TableHead className="w-[70px]"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-40" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                  <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
              ))
            ) : filteredCompanies.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  {t('companies.noCompanies')}
                </TableCell>
              </TableRow>
            ) : (
              filteredCompanies.map((company) => (
                <TableRow key={company.id} data-testid={`row-company-${company.id}`}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Building2 className="w-4 h-4 text-primary" />
                      </div>
                      <span className="font-medium">{company.name}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    {company.email && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Mail className="w-3 h-3" />
                        {company.email}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {company.phone && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <Phone className="w-3 h-3" />
                        {company.phone}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {company.taxNumber && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <FileText className="w-3 h-3" />
                        {company.taxNumber}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {company.contactPerson && (
                      <div className="flex items-center gap-1 text-muted-foreground">
                        <User className="w-3 h-3" />
                        {company.contactPerson}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" data-testid={`button-menu-company-${company.id}`}>
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleEdit(company)} data-testid={`button-edit-company-${company.id}`}>
                          <Pencil className="w-4 h-4 ml-2" />
                          {t('common.edit')}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleDelete(company.id)}
                          className="text-destructive"
                          data-testid={`button-delete-company-${company.id}`}
                        >
                          <Trash2 className="w-4 h-4 ml-2" />
                          {t('common.delete')}
                        </DropdownMenuItem>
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
