import { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useTranslation } from "react-i18next";
import { 
  LayoutDashboard, 
  Users, 
  User,
  Building2,
  Package, 
  Receipt, 
  Wallet, 
  LogOut,
  Menu,
  X,
  UserCog,
  Boxes,
  Settings,
  BarChart3,
  Award,
  ChevronDown,
  FileText,
  FileCheck,
  FilePlus
} from "lucide-react";
import { useState } from "react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [location] = useLocation();
  const { user, logoutMutation } = useAuth();
  const { t, i18n } = useTranslation();
  const isRTL = i18n.language === 'ar';
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [productsExpanded, setProductsExpanded] = useState(
    location === "/products" || location === "/top-selling"
  );
  const [clientsExpanded, setClientsExpanded] = useState(
    location === "/clients" || location === "/companies"
  );
  const [invoicesExpanded, setInvoicesExpanded] = useState(
    location === "/quotes" || location === "/invoices-b2c" || location === "/invoices-b2b" || location === "/invoices"
  );
  const [reportsExpanded, setReportsExpanded] = useState(
    location === "/reports" || location === "/sales-report" || location === "/inventory-report"
  );

  const navItems = [
    { href: "/", label: t('nav.dashboard'), icon: LayoutDashboard, key: "dashboard" },
    { 
      href: "/invoices", 
      label: t('nav.invoices'), 
      icon: Receipt, 
      key: "invoices",
      expandedState: "invoices",
      subItems: [
        { href: "/quotes", label: t('nav.quotes'), icon: FilePlus },
        { href: "/invoices-b2c", label: t('nav.invoicesB2C'), icon: FileText },
        { href: "/invoices-b2b", label: t('nav.invoicesB2B'), icon: FileCheck },
      ]
    },
    { 
      href: "/clients", 
      label: t('clients.title') + ' ' + t('common.and', { defaultValue: '&' }) + ' ' + t('companies.title'), 
      icon: Users, 
      key: "clients",
      expandedState: "clients",
      subItems: [
        { href: "/clients", label: t('clients.title'), icon: User },
        { href: "/companies", label: t('companies.title'), icon: Building2 },
      ]
    },
    { 
      href: "/products", 
      label: t('products.title'), 
      icon: Boxes, 
      key: "products",
      expandedState: "products",
      subItems: [
        { href: "/products", label: t('products.title'), icon: Package },
        { href: "/top-selling", label: t('products.topSelling', { defaultValue: 'Top Selling' }), icon: Award },
      ]
    },
    { href: "/expenses", label: t('expenses.title'), icon: Wallet, key: "expenses" },
    { 
      href: "/reports", 
      label: t('reports.title'), 
      icon: BarChart3, 
      key: "reports",
      expandedState: "reports",
      subItems: [
        { href: "/reports", label: t('reports.overview', { defaultValue: 'Overview' }), icon: BarChart3 },
        { href: "/sales-report", label: t('reports.salesReport'), icon: Receipt },
        { href: "/inventory-report", label: t('reports.inventoryReport', { defaultValue: 'Inventory Report' }), icon: Package },
      ]
    },
    { href: "/users", label: t('nav.users'), icon: UserCog, key: "users" },
    { href: "/settings", label: t('nav.settings'), icon: Settings, key: "settings" },
  ];

  const NavContent = () => {
    const permissions = user?.permissions as Record<string, boolean> | undefined;
    
    const filteredNavItems = navItems.filter(item => {
      // If user is admin (has all permissions) or specific permission is true
      if (!permissions) return true; // Default to showing if no permissions set
      if (item.key === "dashboard") return true; // Always show dashboard
      return permissions[item.key] !== false;
    });

    return (
      <div className="flex flex-col h-full" dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="p-6 border-b border-border/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/20">
              <Receipt className="text-white w-6 h-6" />
            </div>
            <span className="font-display font-bold text-xl tracking-tight">{t('common.appName', { defaultValue: 'فواتيرك' })}</span>
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1">
          {filteredNavItems.map((item) => {
            const hasSubItems = 'subItems' in item && item.subItems;
            const isActive = location === item.href;
            const isSubActive = hasSubItems && item.subItems?.some(sub => location === sub.href);
            
            if (hasSubItems) {
              const expandedState = (item as any).expandedState;
              const isExpanded = expandedState === "products" ? productsExpanded : 
                                expandedState === "clients" ? clientsExpanded : 
                                expandedState === "reports" ? reportsExpanded : invoicesExpanded;
              const toggleExpand = () => {
                if (expandedState === "products") {
                  setProductsExpanded(!productsExpanded);
                } else if (expandedState === "clients") {
                  setClientsExpanded(!clientsExpanded);
                } else if (expandedState === "reports") {
                  setReportsExpanded(!reportsExpanded);
                } else {
                  setInvoicesExpanded(!invoicesExpanded);
                }
              };
              
              return (
                <div key={item.key}>
                  <button
                    onClick={toggleExpand}
                    className={cn(
                      "w-full flex items-center justify-between gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                      isSubActive
                        ? "bg-primary/10 text-primary" 
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className={cn("w-5 h-5 ml-3", isSubActive ? "text-primary" : "text-muted-foreground group-hover:text-foreground")} />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    <ChevronDown className={cn(
                      "w-4 h-4 transition-transform",
                      isExpanded ? "rotate-180" : ""
                    )} />
                  </button>
                  {isExpanded && (
                    <div className="mr-4 mt-1 space-y-1 border-r-2 border-border pr-3">
                      {item.subItems?.map((subItem) => {
                        const isSubItemActive = location === subItem.href;
                        return (
                          <Link 
                            key={subItem.href} 
                            href={subItem.href}
                            className={cn(
                              "flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200 group",
                              isSubItemActive 
                                ? "bg-primary text-primary-foreground shadow-md shadow-primary/25" 
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                            )}
                          >
                            <subItem.icon className={cn("w-4 h-4", isSubItemActive ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
                            <span className="text-sm font-medium">{subItem.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            }
            
            return (
              <Link key={item.href} href={item.href} className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-primary-foreground shadow-md shadow-primary/25" 
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              )}>
                <item.icon className={cn("w-5 h-5 ml-3", isActive ? "text-white" : "text-muted-foreground group-hover:text-foreground")} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className={cn("flex items-center gap-3 mb-4 px-2", isRTL ? "flex-row" : "flex-row-reverse")}>
            <LanguageSwitcher />
            <div className="flex-1 min-w-0">
              <p className={cn("text-sm font-semibold truncate", isRTL ? "text-right" : "text-left")}>{user?.firstName} {user?.lastName}</p>
              <p className={cn("text-xs text-muted-foreground truncate", isRTL ? "text-right" : "text-left")}>{user?.email}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              {user?.firstName?.[0] || 'U'}
            </div>
          </div>
          <button 
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-md border border-red-100 text-red-600 hover:text-red-700 hover:bg-red-50 transition-colors"
            onClick={() => logoutMutation.mutate()}
            data-testid="button-logout"
          >
            <LogOut className={cn("w-4 h-4", isRTL ? "ml-2" : "mr-2")} />
            <span>{t('common.logout')}</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className={cn("min-h-screen bg-gray-50/50 flex", isRTL ? "flex-row-reverse" : "flex-row")} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Desktop Sidebar */}
      <aside className={cn("hidden lg:block w-72 bg-card h-screen sticky top-0 overflow-y-auto", isRTL ? "border-l" : "border-r", "border-border")}>
        <NavContent />
      </aside>

      {/* Mobile Header */}
      <div className={cn("lg:hidden fixed top-0 left-0 right-0 h-16 bg-card border-b border-border flex items-center justify-between px-4 z-40", isRTL ? "flex-row-reverse" : "flex-row")} dir={isRTL ? 'rtl' : 'ltr'}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Receipt className="text-white w-5 h-5" />
          </div>
          <span className="font-display font-bold text-lg">{t('common.appName', { defaultValue: 'فواتيرك' })}</span>
        </div>
        <div className={cn("flex items-center gap-2", isRTL ? "flex-row-reverse" : "flex-row")}>
          <Sheet open={isMobileOpen} onOpenChange={setIsMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                <Menu className="w-6 h-6" />
              </Button>
            </SheetTrigger>
            <SheetContent side={isRTL ? "right" : "left"} className="p-0 w-72">
              <NavContent />
            </SheetContent>
          </Sheet>
          <LanguageSwitcher />
        </div>
      </div>

      {/* Main Content */}
      <main className={cn("flex-1 pt-16 lg:pt-0 overflow-x-hidden", isRTL ? "text-right" : "text-left")}>
        <div className="container mx-auto p-4 md:p-8 max-w-7xl animate-in fade-in duration-500">
          {children}
        </div>
      </main>
    </div>
  );
}
