import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/layout/Navbar';
import { Sidebar, TabType } from './components/layout/Sidebar';
import { LoginForm } from './components/auth/LoginForm';
import { AdminDashboard } from './components/dashboard/AdminDashboard';
import { DigitadorDashboard } from './components/dashboard/DigitadorDashboard';
import { QuickSearch } from './components/search/QuickSearch';
import { LeadersView } from './components/leaders/LeadersView';
import { ReportsView } from './components/reports/ReportsView';
import { UsersManager } from './components/admin/UsersManager';
import { BarriosManager } from './components/admin/BarriosManager';
import { AuditLogView } from './components/admin/AuditLogView';
import { BackupModal } from './components/admin/BackupModal';

const MainAppContent: React.FC = () => {
  const { currentUser, hasAdminRole } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [isBackupOpen, setIsBackupOpen] = useState(false);
  const [isNewLeaderModalOpen, setIsNewLeaderModalOpen] = useState(false);

  if (!currentUser) {
    return <LoginForm />;
  }

  const handleOpenNewLeader = () => {
    setActiveTab('leaders');
    setIsNewLeaderModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-900 antialiased">
      {/* Header Bar */}
      <Navbar onOpenBackup={() => setIsBackupOpen(true)} />

      {/* Main Layout Body */}
      <div className="flex-1 max-w-7xl w-full mx-auto flex flex-col md:flex-row">
        {/* Left Sidebar */}
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Main View Container */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto min-w-0">
          {activeTab === 'dashboard' && (
            hasAdminRole ? (
              <AdminDashboard
                setActiveTab={setActiveTab}
                onOpenNewLeaderModal={handleOpenNewLeader}
              />
            ) : (
              <DigitadorDashboard
                setActiveTab={setActiveTab}
                onOpenNewLeaderModal={handleOpenNewLeader}
              />
            )
          )}

          {activeTab === 'search' && <QuickSearch />}

          {activeTab === 'leaders' && (
            <LeadersView
              isNewLeaderModalOpen={isNewLeaderModalOpen}
              setIsNewLeaderModalOpen={setIsNewLeaderModalOpen}
            />
          )}

          {activeTab === 'reports' && <ReportsView />}

          {activeTab === 'users' && hasAdminRole && <UsersManager />}

          {activeTab === 'barrios' && hasAdminRole && <BarriosManager />}

          {activeTab === 'audit' && hasAdminRole && <AuditLogView />}
        </main>
      </div>

      {/* Backup & Restore Modal */}
      <BackupModal
        isOpen={isBackupOpen}
        onClose={() => setIsBackupOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainAppContent />
    </AuthProvider>
  );
}
