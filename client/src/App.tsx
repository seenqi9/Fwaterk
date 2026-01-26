import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/Dashboard";
import Clients from "@/pages/Clients";
import Companies from "@/pages/Companies";
import Products from "@/pages/Products";
import Invoices from "@/pages/Invoices";
import Quotes from "@/pages/Quotes";
import InvoicesB2C from "@/pages/InvoicesB2C";
import InvoicesB2B from "@/pages/InvoicesB2B";
import Expenses from "@/pages/Expenses";
import Reports from "@/pages/Reports";
import TopSelling from "@/pages/TopSelling";
import UsersPage from "@/pages/Users";
import Settings from "@/pages/Settings";
import { Layout } from "@/components/Layout";

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard}/>
        <Route path="/clients" component={Clients}/>
        <Route path="/companies" component={Companies}/>
        <Route path="/products" component={Products}/>
        <Route path="/top-selling" component={TopSelling}/>
        <Route path="/invoices" component={Invoices}/>
        <Route path="/quotes" component={Quotes}/>
        <Route path="/invoices-b2c" component={InvoicesB2C}/>
        <Route path="/invoices-b2b" component={InvoicesB2B}/>
        <Route path="/expenses" component={Expenses}/>
        <Route path="/reports" component={Reports}/>
        <Route path="/users" component={UsersPage}/>
        <Route path="/settings" component={Settings}/>
        {/* Fallback to 404 */}
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
