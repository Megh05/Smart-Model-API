import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SidebarProvider } from "@/components/ui/sidebar";
import { Layout } from "@/components/layout";
import Dashboard from "@/pages/dashboard";
import ScansList from "@/pages/scans/list";
import NewScan from "@/pages/scans/new";
import ConfigsList from "@/pages/configs/list";
import NewConfig from "@/pages/configs/new";
import EditConfig from "@/pages/configs/edit";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/scans" component={ScansList} />
        <Route path="/scans/new" component={NewScan} />
        <Route path="/configs" component={ConfigsList} />
        <Route path="/configs/new" component={NewConfig} />
        <Route path="/configs/:id" component={EditConfig} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <SidebarProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </SidebarProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
