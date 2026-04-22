import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { MedicineProvider } from './context/MedicineContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import CalendarPage from './pages/CalendarPage';
import Reminders from './pages/Reminders';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';

function AppShell() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [authPage, setAuthPage] = useState<'login' | 'signup'>('login');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-sky-50 to-cyan-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg animate-pulse">
            <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-gray-500 text-sm font-medium">Loading MedTracker...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (authPage === 'signup') {
      return <SignUpPage onNavigateToLogin={() => setAuthPage('login')} />;
    }
    return <LoginPage onNavigateToSignup={() => setAuthPage('signup')} />;
  }

  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard isAddModalOpen={isAddModalOpen} onCloseAddModal={() => setIsAddModalOpen(false)} />;
      case 'calendar':
        return <CalendarPage />;
      case 'reminders':
        return <Reminders />;
      case 'reports':
        return <Reports />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard isAddModalOpen={isAddModalOpen} onCloseAddModal={() => setIsAddModalOpen(false)} />;
    }
  };

  return (
    <MedicineProvider userId={user.id}>
      <div className="min-h-screen flex bg-gray-50 dark:bg-[#080c14] transition-colors duration-300">
        <Sidebar
          onAddMedicine={() => setIsAddModalOpen(true)}
          onPageChange={setCurrentPage}
          currentPage={currentPage}
        />
        <main className="flex-1 p-6 lg:p-8 overflow-auto">
          <div className="max-w-7xl mx-auto">
            {renderPage()}
          </div>
        </main>
      </div>
    </MedicineProvider>
  );
}

function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

export default App;
