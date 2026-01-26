import { useClients, useCreateClient, useDeleteClient, useUpdateClient } from "@/hooks/use-clients";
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
import { Plus, Search, MoreHorizontal, User, Mail, Phone, MapPin, Pencil, Trash2 } from "lucide-react";
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuTrigger 
} from "@/components/ui/dropdown-menu";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertClientSchema } from "@shared/schema";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";

export default function Clients() {
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const { data: clients, isLoading } = useClients();
  const [search, setSearch] = useState("");
  const { toast } = useToast();
  const createClient = useCreateClient();
  const deleteClient = useDeleteClient();
  const updateClient = useUpdateClient();
  const [editingClient, setEditingClient] = useState<any>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const form = useForm({
    resolver: zodResolver(insertClientSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      address: "",
    },
  });

  const onSubmit = (data: any) => {
    if (editingClient) {
      updateClient.mutate({ id: editingClient.id, ...data }, {
        onSuccess: () => {
          toast({ title: t('common.success'), description: t('messages.updateSuccess') });
          setIsDialogOpen(false);
          setEditingClient(null);
          form.reset();
        }
      });
    } else {
      createClient.mutate(data, {
        onSuccess: () => {
          toast({ title: t('common.success'), description: t('messages.createSuccess') });
          setIsDialogOpen(false);
          form.reset();
        }
      });
    }
  };

  const filteredClients = clients?.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className={isRTL ? "text-right" : "text-left"}>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('clients.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('clients.subtitle')}</p>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={(open) => {
          setIsDialogOpen(open);
          if (!open) {
            setEditingClient(null);
            form.reset({ name: "", email: "", phone: "", address: "" });
          }
        }}>
          <DialogTrigger asChild>
            <Button className="gap-2 shadow-lg shadow-primary/20">
              <Plus className="w-4 h-4" />
              {t('clients.newClient')}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]" dir={isRTL ? 'rtl' : 'ltr'}>
            <DialogHeader>
              <DialogTitle className={isRTL ? "text-right" : "text-left"}>{editingClient ? t('common.edit') : t('clients.newClient')}</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('clients.clientName')}</FormLabel>
                      <FormControl>
                        <Input placeholder="شركة المثال" {...field} className={isRTL ? "text-right" : "text-left"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('clients.email')}</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="contact@example.com" {...field} value={field.value || ''} className={isRTL ? "text-right" : "text-left"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('clients.phone')}</FormLabel>
                      <FormControl>
                        <Input placeholder="+966..." {...field} value={field.value || ''} className={isRTL ? "text-right" : "text-left"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="address"
                  render={({ field }) => (
                    <FormItem className={isRTL ? "text-right" : "text-left"}>
                      <FormLabel>{t('clients.address')}</FormLabel>
                      <FormControl>
                        <Input placeholder="الرياض، المملكة العربية السعودية" {...field} value={field.value || ''} className={isRTL ? "text-right" : "text-left"} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <DialogFooter className="pt-4 flex-row-reverse">
                  <Button type="submit" className="w-full" disabled={createClient.isPending || updateClient.isPending}>
                    {editingClient ? t('common.edit') : t('common.save')}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative">
        <Search className={`absolute ${isRTL ? 'right-3' : 'left-3'} top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground`} />
        <Input 
          className={`${isRTL ? 'pr-10' : 'pl-10'} bg-card border-border/50 max-w-md ${isRTL ? 'text-right' : 'text-left'}`} 
          placeholder={t('common.search')} 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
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
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('clients.clientName')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('common.actions')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('clients.address')}</TableHead>
                <TableHead className="w-[100px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredClients?.map((client) => (
                <TableRow key={client.id} className="hover:bg-muted/30 transition-colors group">
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className={`flex items-center gap-3 ${isRTL ? 'flex-row-reverse' : 'flex-row'}`}>
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                        {client.name[0]}
                      </div>
                      <span className="font-semibold">{client.name}</span>
                    </div>
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className="space-y-1">
                      {client.email && (
                        <div className={`flex items-center gap-2 text-sm text-muted-foreground ${isRTL ? 'justify-end' : 'justify-start'}`}>
                          <span>{client.email}</span>
                          <Mail className="w-3 h-3" />
                        </div>
                      )}
                      {client.phone && (
                        <div className={`flex items-center gap-2 text-sm text-muted-foreground ${isRTL ? 'justify-end' : 'justify-start'}`}>
                          <span>{client.phone}</span>
                          <Phone className="w-3 h-3" />
                        </div>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className={`flex items-center gap-2 text-sm text-muted-foreground ${isRTL ? 'justify-end' : 'justify-start'}`}>
                      <span>{client.address || t('common.noData')}</span>
                      <MapPin className="w-3 h-3" />
                    </div>
                  </TableCell>
                  <TableCell className="text-left">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100 transition-opacity">
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => {
                          setEditingClient(client);
                          form.reset({
                            name: client.name,
                            email: client.email || "",
                            phone: client.phone || "",
                            address: client.address || "",
                          });
                          setIsDialogOpen(true);
                        }} className={isRTL ? "text-right" : "text-left"}>
                          <Pencil className="w-4 h-4 ml-2" />
                          {t('common.edit')}
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          className={`text-red-600 focus:text-red-600 ${isRTL ? "text-right" : "text-left"}`}
                          onClick={() => {
                            if (confirm(t('clients.deleteConfirm'))) {
                              deleteClient.mutate(client.id);
                            }
                          }}
                        >
                          <Trash2 className="w-4 h-4 ml-2" />
                          {t('common.delete')}
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filteredClients?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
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