import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { ProtectedRoute } from "@/lib/protected-route";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Clients from "@/pages/Clients";
import Companies from "@/pages/Companies";
import Products from "@/pages/Products";
import Invoices from "@/pages/Invoices";
import Quotes from "@/pages/Quotes";
import InvoicesB2C from "@/pages/InvoicesB2C";
import InvoicesB2B from "@/pages/InvoicesB2B";
import CreateInvoiceB2C from "@/pages/CreateInvoiceB2C";
import CreateInvoiceB2B from "@/pages/CreateInvoiceB2B";
import CreateQuote from "@/pages/CreateQuote";
import Expenses from "@/pages/Expenses";
import Reports from "@/pages/Reports";
import SalesReport from "@/pages/SalesReport";
import InventoryReport from "@/pages/InventoryReport";
import TopSelling from "@/pages/TopSelling";
import UsersPage from "@/pages/Users";
import Settings from "@/pages/Settings";
import AuthPage from "@/pages/auth-page";
import { Layout } from "@/components/Layout";
import { Loader2 } from "lucide-react";

function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <Layout>{children}</Layout>;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <ProtectedRoute path="/" component={() => <ProtectedLayout><Dashboard /></ProtectedLayout>} />
      <ProtectedRoute path="/clients" component={() => <ProtectedLayout><Clients /></ProtectedLayout>} />
      <ProtectedRoute path="/companies" component={() => <ProtectedLayout><Companies /></ProtectedLayout>} />
      <ProtectedRoute path="/products" component={() => <ProtectedLayout><Products /></ProtectedLayout>} />
      <ProtectedRoute path="/top-selling" component={() => <ProtectedLayout><TopSelling /></ProtectedLayout>} />
      <ProtectedRoute path="/invoices" component={() => <ProtectedLayout><Invoices /></ProtectedLayout>} />
      <ProtectedRoute path="/quotes" component={() => <ProtectedLayout><Quotes /></ProtectedLayout>} />
      <ProtectedRoute path="/quotes/create" component={() => <ProtectedLayout><CreateQuote /></ProtectedLayout>} />
      <ProtectedRoute path="/invoices-b2c" component={() => <ProtectedLayout><InvoicesB2C /></ProtectedLayout>} />
      <ProtectedRoute path="/invoices-b2c/create" component={() => <ProtectedLayout><CreateInvoiceB2C /></ProtectedLayout>} />
      <ProtectedRoute path="/invoices-b2b" component={() => <ProtectedLayout><InvoicesB2B /></ProtectedLayout>} />
      <ProtectedRoute path="/invoices-b2b/create" component={() => <ProtectedLayout><CreateInvoiceB2B /></ProtectedLayout>} />
      <ProtectedRoute path="/expenses" component={() => <ProtectedLayout><Expenses /></ProtectedLayout>} />
      <ProtectedRoute path="/reports" component={() => <ProtectedLayout><Reports /></ProtectedLayout>} />
      <ProtectedRoute path="/sales-report" component={() => <ProtectedLayout><SalesReport /></ProtectedLayout>} />
      <ProtectedRoute path="/inventory-report" component={() => <ProtectedLayout><InventoryReport /></ProtectedLayout>} />
      <ProtectedRoute path="/users" component={() => <ProtectedLayout><UsersPage /></ProtectedLayout>} />
      <ProtectedRoute path="/settings" component={() => <ProtectedLayout><Settings /></ProtectedLayout>} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
