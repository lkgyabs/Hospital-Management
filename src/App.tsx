import { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Contracts from './pages/Contracts';
import Payments from './pages/Payments';
import Layout from './components/Layout';

type AuthPage = 'login' | 'register';
type AppPage = 'dashboard' | 'contracts' | 'payments';

function AppContent() {
  const { state } = useApp();
  const [authPage, setAuthPage] = useState<AuthPage>('login');
  const [currentPage, setCurrentPage] = useState<AppPage>('dashboard');

  // Not authenticated → show auth pages
  if (!state.isAuthenticated) {
    if (authPage === 'register') {
      return <Register onSwitchToLogin={() => setAuthPage('login')} />;
    }
    return <Login onSwitchToRegister={() => setAuthPage('register')} />;
  }

  // Authenticated → show portal
  return (
    <Layout currentPage={currentPage} onNavigate={(page) => setCurrentPage(page as AppPage)}>
      {currentPage === 'dashboard' && <Dashboard onNavigate={(page) => setCurrentPage(page as AppPage)} />}
      {currentPage === 'contracts' && <Contracts />}
      {currentPage === 'payments' && <Payments />}
    </Layout>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
