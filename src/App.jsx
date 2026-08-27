import { ThemeProvider } from 'next-themes'
import { Toaster } from "@/components/ui/toaster"
import { Toaster as Sonner } from "@/components/ui/sonner"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';

import AppLayout from '@/components/layout/AppLayout';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import Landing from '@/pages/Landing';
import Login from '@/pages/Login';
import ResumeBuilder from '@/pages/ResumeBuilder';
import AtsAnalyzer from '@/pages/AtsAnalyzer';
import AppTracker from '@/pages/AppTracker';
import AutoApply from '@/pages/AutoApply';
import ResumeEditor from '@/pages/ResumeEditor';
import Pricing from '@/pages/Pricing';
import Account from '@/pages/Account';

const AuthenticatedApp = () => {
  const { isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-border border-t-primary rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<AppLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/ats" element={<AtsAnalyzer />} />
        <Route path="/pricing" element={<Pricing />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/builder" element={<ResumeBuilder />} />
          <Route path="/tracker" element={<AppTracker />} />
          <Route path="/auto-apply" element={<AutoApply />} />
          <Route path="/resume-editor" element={<ResumeEditor />} />
          <Route path="/account" element={<Account />} />
        </Route>
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
          <Sonner />
        </QueryClientProvider>
      </AuthProvider>
    </ThemeProvider>
  )
}

export default App
