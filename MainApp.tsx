import React, { useState, useEffect } from 'react';
import { UserRole, Child, ParentStatus, User, TherapyType } from './types';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { ClinicianDashboard } from './pages/ClinicianDashboard';
import { ParentDashboard } from './pages/ParentDashboard';
import { ChildProfile } from './pages/ChildProfile';
import { AdminDashboard } from './pages/AdminDashboard';
import { useIdleTimer } from './hooks/useIdleTimer';
import { SessionTimeoutModal } from './components/SessionTimeoutModal';

interface MainAppProps {
    currentUser: User;
    onLogout: () => void;
    users: User[];
    children: Child[];
    onUpdateChild: (updatedChild: Child) => Promise<void>;
    onAddNewChild: (newChildData: { name: string; dob: string; therapies: TherapyType[] }) => Promise<void>;
    onPreApproveUser: (email: string, role: UserRole) => Promise<void>;
    preApprovedAdmins: string[];
    preApprovedClinicians: string[];
}

const MainApp: React.FC<MainAppProps> = ({ 
    currentUser, onLogout, users, children, onUpdateChild, onAddNewChild,
    onPreApproveUser, preApprovedAdmins, preApprovedClinicians
}) => {
  const [selectedChildId, setSelectedChildId] = useState<string | null>(null);
  const [isIdle, setIsIdle] = useState(false);

  const userRole = currentUser.role;

  const handleIdle = () => {
    setIsIdle(true);
  };

  const { resetTimer } = useIdleTimer(handleIdle, 15 * 60 * 1000); // 15 minutes

  const handleStay = () => {
    setIsIdle(false);
    resetTimer();
  };


  const handleSelectChild = (childId: string) => {
    setSelectedChildId(childId);
  };

  const handleBackToDashboard = () => {
    setSelectedChildId(null);
  };
  
  const selectedChild = children.find(c => c.id === selectedChildId);
  
  // When a child is selected, ensure they are viewable by the current user.
  useEffect(() => {
    if (selectedChild) {
      if (userRole === UserRole.Parent && selectedChild.parentEmail?.toLowerCase() !== currentUser.email.toLowerCase()) {
          setSelectedChildId(null);
      }
      if (userRole === UserRole.Clinician && selectedChild.clinicianEmail !== currentUser.email) {
          setSelectedChildId(null);
      }
    }
  }, [selectedChild, userRole, currentUser.email]);

  const childrenForClinician = userRole === UserRole.Clinician 
    ? children.filter(c => c.clinicianEmail === currentUser.email) 
    : [];

  const renderDashboard = () => {
    switch (userRole) {
      case UserRole.Admin:
        return (
          <AdminDashboard 
            users={users} 
            allChildren={children} 
            onPreApproveUser={onPreApproveUser}
            preApprovedAdmins={preApprovedAdmins}
            preApprovedClinicians={preApprovedClinicians}
          />
        );
      case UserRole.Clinician:
        return (
          <ClinicianDashboard 
            children={childrenForClinician} 
            onSelectChild={handleSelectChild}
            onUpdateChild={onUpdateChild}
            onAddNewChild={onAddNewChild}
          />
        );
      case UserRole.Parent:
        return (
          <ParentDashboard 
            allChildren={children}
            currentUser={currentUser}
            onSelectChild={handleSelectChild} 
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800">
      <Header 
        onBack={selectedChildId ? handleBackToDashboard : undefined}
        userRole={userRole}
        onLogout={onLogout}
      />
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedChild ? (
          <ChildProfile 
            child={selectedChild} 
            userRole={userRole} 
            onBack={handleBackToDashboard}
            onUpdateChild={onUpdateChild}
          />
        ) : (
          renderDashboard()
        )}
      </main>
      <Footer />
      <SessionTimeoutModal
        isOpen={isIdle}
        onLogout={onLogout}
        onStay={handleStay}
      />
    </div>
  );
};

export default MainApp;