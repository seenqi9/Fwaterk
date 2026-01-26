import { useAuth } from "@/hooks/use-auth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useTranslation } from "react-i18next";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ShieldCheck, UserPlus, Trash2, Loader2, FileText, Package, Users, Wallet, Building2, BarChart3, Settings, ArrowRight, Power } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

type UserData = {
  id: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  email: string | null;
  ownerId: string | null;
  isActive: boolean;
  permissions: {
    invoices: boolean;
    products: boolean;
    clients: boolean;
    companies: boolean;
    expenses: boolean;
    reports: boolean;
    settings: boolean;
    users: boolean;
  } | null;
};

export default function UsersPage() {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [showAddForm, setShowAddForm] = useState(false);
  const { toast } = useToast();
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  const [permissions, setPermissions] = useState({
    invoices: true,
    products: true,
    clients: true,
    companies: true,
    expenses: true,
    reports: true,
    settings: false,
    users: false
  });

  const { data: users, isLoading } = useQuery<UserData[]>({
    queryKey: ["/api/users"],
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/users", data);
      return await res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: t('common.success'),
        description: t('users.createSuccess'),
      });
      setShowAddForm(false);
      resetForm();
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error'),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/users/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: t('common.success'),
        description: t('users.deleteSuccess'),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error'),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiRequest("PATCH", `/api/users/${id}/toggle-active`);
      return await res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: t('common.success'),
        description: data.isActive ? t('users.userActivated') : t('users.userDeactivated'),
      });
    },
    onError: (error: Error) => {
      toast({
        title: t('common.error'),
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const resetForm = () => {
    setUsername("");
    setPassword("");
    setFirstName("");
    setLastName("");
    setEmail("");
    setIsAdmin(false);
    setPermissions({
      invoices: true,
      products: true,
      clients: true,
      companies: true,
      expenses: true,
      reports: true,
      settings: false,
      users: false
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createUserMutation.mutate({
      username,
      password,
      firstName,
      lastName,
      email,
      isAdmin,
      permissions
    });
  };

  const permissionConfig = [
    { key: "invoices", icon: FileText },
    { key: "products", icon: Package },
    { key: "clients", icon: Users },
    { key: "companies", icon: Building2 },
    { key: "expenses", icon: Wallet },
    { key: "reports", icon: BarChart3 },
    { key: "settings", icon: Settings },
    { key: "users", icon: Users },
  ];

  const isSuperAdmin = (user as any)?.isSuperAdmin === true;

  if (showAddForm) {
    return (
      <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => { setShowAddForm(false); resetForm(); }}
            className="gap-2"
            data-testid="button-back"
          >
            <ArrowRight className="w-4 h-4" />
            {t('users.back')}
          </Button>
          <div>
            <h1 className="text-2xl font-bold">{t('users.addNewUser')}</h1>
            <p className="text-muted-foreground">{t('users.enterUserData')}</p>
          </div>
        </div>

        <Card>
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="username" className={`${isRTL ? "text-right" : "text-left"} block`}>{t('auth.username')} *</Label>
                  <Input 
                    id="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={isRTL ? "text-right" : "text-left"} 
                    placeholder={t('auth.username')} 
                    data-testid="input-username"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="password" className={`${isRTL ? "text-right" : "text-left"} block`}>{t('auth.password')} *</Label>
                  <Input 
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={isRTL ? "text-right" : "text-left"} 
                    placeholder={isRTL ? "6 أحرف على الأقل" : "At least 6 characters"} 
                    data-testid="input-password"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="firstName" className={`${isRTL ? "text-right" : "text-left"} block`}>{t('users.firstName')}</Label>
                  <Input 
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className={isRTL ? "text-right" : "text-left"} 
                    data-testid="input-firstName"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="lastName" className={`${isRTL ? "text-right" : "text-left"} block`}>{t('users.lastName')}</Label>
                  <Input 
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className={isRTL ? "text-right" : "text-left"} 
                    data-testid="input-lastName"
                  />
                </div>
                
                <div className="space-y-2 md:col-span-2">
                  <Label htmlFor="email" className={`${isRTL ? "text-right" : "text-left"} block`}>{t('users.email')}</Label>
                  <Input 
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={isRTL ? "text-right" : "text-left"} 
                    data-testid="input-email"
                  />
                </div>
              </div>

              {isSuperAdmin && (
                <div className={`flex ${isRTL ? "flex-row-reverse" : "flex-row"} items-center justify-end gap-3 rounded-lg border p-4 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800`}>
                  <Checkbox
                    id="isAdmin"
                    checked={isAdmin}
                    onCheckedChange={(checked) => setIsAdmin(checked as boolean)}
                    data-testid="checkbox-is-admin"
                  />
                  <div className={`space-y-0.5 ${isRTL ? "text-right" : "text-left"}`}>
                    <Label htmlFor="isAdmin" className="font-medium cursor-pointer text-blue-700 dark:text-blue-300">{t('users.independentAdmin')}</Label>
                    <p className="text-sm text-blue-600 dark:text-blue-400">{t('users.independentAdminDesc')}</p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <p className={`${isRTL ? "text-right" : "text-left"} text-base font-semibold`}>{t('users.permissions')}</p>
                <div className="rounded-lg border bg-card">
                  {permissionConfig.map((perm, index) => {
                    const Icon = perm.icon;
                    const permKey = perm.key as keyof typeof permissions;
                    return (
                      <div 
                        key={perm.key} 
                        className={`flex items-center gap-3 p-3 ${index > 0 ? 'border-t' : ''}`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm">{t(`users.permissionsList.${perm.key}`)}</p>
                          <p className="text-xs text-muted-foreground">{t(`users.permissionsDescriptions.${perm.key}`)}</p>
                        </div>
                        <Switch
                          checked={permissions[permKey]}
                          onCheckedChange={(checked) => setPermissions(prev => ({ ...prev, [permKey]: checked }))}
                          data-testid={`switch-permission-${perm.key}`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={`flex ${isRTL ? "flex-row-reverse" : "flex-row"} gap-3 pt-4`}>
                <Button type="submit" disabled={createUserMutation.isPending} className="gap-2" data-testid="button-submit-user">
                  {createUserMutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                  {t('users.addUser')}
                </Button>
                <Button type="button" variant="outline" onClick={() => { setShowAddForm(false); resetForm(); }}>
                  {t('common.cancel')}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className={isRTL ? "text-right" : "text-left"}>
          <h1 className="text-3xl font-display font-bold text-foreground">{t('users.title')}</h1>
          <p className="text-muted-foreground mt-1">{t('users.subtitle')}</p>
        </div>

        <Button className="gap-2 shadow-lg shadow-primary/20" onClick={() => setShowAddForm(true)} data-testid="button-add-user">
          <UserPlus className="w-4 h-4" />
          {t('users.newUser')}
        </Button>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-4">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('users.userName')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('users.loginName')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('users.email')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('users.role')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('common.status')}</TableHead>
                <TableHead className={isRTL ? "text-right" : "text-left"}>{t('users.actions')}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users?.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className={`flex items-center gap-3 ${isRTL ? "flex-row-reverse" : "flex-row"}`}>
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold">
                        {u.firstName?.[0] || u.username?.[0]?.toUpperCase()}
                      </div>
                      <span className="font-semibold">{u.firstName} {u.lastName}</span>
                    </div>
                  </TableCell>
                  <TableCell className={`${isRTL ? "text-right" : "text-left"} font-mono text-muted-foreground`}>{u.username}</TableCell>
                  <TableCell className={`${isRTL ? "text-right" : "text-left"} text-muted-foreground`}>{u.email || "-"}</TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    {!u.ownerId ? (
                      <div className={`flex items-center gap-2 ${isRTL ? "justify-end" : "justify-start"} text-blue-600 font-medium`}>
                        <span>{t('users.admin')}</span>
                        <ShieldCheck className="w-4 h-4" />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">{t('users.employee')}</span>
                    )}
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    {u.isActive !== false ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-500"></span>
                        {t('users.active')}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-100 text-red-700 text-sm">
                        <span className="w-2 h-2 rounded-full bg-red-500"></span>
                        {t('users.inactive')}
                      </span>
                    )}
                  </TableCell>
                  <TableCell className={isRTL ? "text-right" : "text-left"}>
                    <div className={`flex items-center gap-1 ${isRTL ? "justify-end" : "justify-start"}`}>
                      {isSuperAdmin && u.id !== user?.id && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => toggleActiveMutation.mutate(u.id)}
                          disabled={toggleActiveMutation.isPending}
                          data-testid={`button-toggle-user-${u.id}`}
                          title={u.isActive !== false ? t('users.disable') : t('users.enable')}
                        >
                          <Power className={`w-4 h-4 ${u.isActive !== false ? 'text-orange-500' : 'text-green-500'}`} />
                        </Button>
                      )}
                      {u.id !== user?.id && u.ownerId === user?.id && (
                        <Button 
                          variant="ghost" 
                          size="icon"
                          onClick={() => deleteUserMutation.mutate(u.id)}
                          disabled={deleteUserMutation.isPending}
                          data-testid={`button-delete-user-${u.id}`}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}
