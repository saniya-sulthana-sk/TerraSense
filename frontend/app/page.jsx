'use client';

import { Redirect, Route, Router, Switch, useLocation } from 'wouter';
import dynamic from 'next/dynamic';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from '@/hooks/useLanguage';
import AppShell from '@/components/layout/AppShell';
import Dashboard from '@/screens/Dashboard';
import Analyze from '@/screens/Analyze';
import Fields from '@/screens/Fields';
import Crops from '@/screens/Crops';
import Fertilizers from '@/screens/Fertilizers';
import Reports from '@/screens/Reports';
import Assistant from '@/screens/Assistant';
import Profile from '@/screens/Profile';
import Login from '@/screens/Login';
import Register from '@/screens/Register';
import AnalysisDetail from '@/screens/AnalysisDetail';
import Landing from '@/screens/Landing';

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30000, refetchOnWindowFocus: false, retry: 1 } },
});

function AnalysisRoute({ params }) {
  return <AnalysisDetail analysisId={params?.id} />;
}

function SiteRoutes() {
  const [location, setLocation] = useLocation();
  const isAuthPage = location === '/login' || location === '/register';
  const isSignedIn = typeof window !== 'undefined' && Boolean(localStorage.getItem('farm_id'));
  const owner = typeof window !== 'undefined' ? localStorage.getItem('owner_name') || 'Farmer' : 'Farmer';
  const logout = () => {
    localStorage.removeItem('farm_id');
    localStorage.removeItem('owner_name');
    setLocation('/login');
  };

  if (isAuthPage) {
    return <Switch><Route path="/login" component={Login} /><Route path="/register" component={Register} /></Switch>;
  }

  if (!isSignedIn) {
    return <Switch>
      <Route path="/" component={Landing} />
      <Redirect to="/" />
    </Switch>;
  }

  return <AppShell owner={owner} onLogout={logout}>
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/analyze" component={Analyze} />
      <Route path="/fields" component={Fields} />
      <Route path="/crops" component={Crops} />
      <Route path="/fertilizers" component={Fertilizers} />
      <Route path="/reports" component={Reports} />
      <Route path="/analysis/:id" component={AnalysisRoute} />
      <Route path="/assistant" component={Assistant} />
      <Route path="/profile" component={Profile} />
      <Redirect to="/" />
    </Switch>
  </AppShell>;
}

function SitePage() {
  return <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <Router><SiteRoutes /></Router>
    </LanguageProvider>
  </QueryClientProvider>;
}

const ClientSite = dynamic(() => Promise.resolve(SitePage), { ssr: false });

export default function Page() {
  return <ClientSite />;
}
