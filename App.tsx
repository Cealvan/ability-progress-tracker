import React, { useState, useEffect } from 'react';
import { User, UserRole, Child, TherapyType } from './types';
import AuthPage from './pages/AuthPage';
import MainApp from './MainApp';
import * as fb from './services/firebaseService';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [children, setChildren] = useState<Child[]>([]);
  const [preApprovedAdmins, setPreApprovedAdmins] = useState<string[]>([]);
  const [preApprovedClinicians, setPreApprovedClinicians] = useState<string[]>([]);
  
  const [isLoading, setIsLoading] = useState(true); // Manages initial auth check

  useEffect(() => {
    // Firebase auth listener
    const unsubscribe = fb.onAuthChange(async (firebaseUser) => {
      if (firebaseUser && firebaseUser.email) {
        // User is signed in, fetch their profile and data
        setIsLoading(true);
        try {
            // FIX: Correctly fetch the user profile on session restore, instead of trying to log in again.
            const userProfile = await fb.fbGetUserProfile(firebaseUser.uid); 
            setCurrentUser(userProfile);
            
            // Fetch all necessary data after confirming user profile
            const [
              { users, preApprovedAdmins, preApprovedClinicians },
              children
            ] = await Promise.all([
                userProfile.role === UserRole.Admin ? fb.fbGetAllUsersAndPreApproved() : Promise.resolve({users: [], preApprovedAdmins: [], preApprovedClinicians: []}),
                fb.fbGetChildren(userProfile)
            ]);

            setUsers(users);
            setChildren(children);
            setPreApprovedAdmins(preApprovedAdmins);
            setPreApprovedClinicians(preApprovedClinicians);

        } catch (error) {
            console.error("Error fetching user data:", error);
            handleLogout(); // Log out if there's an error fetching data
        } finally {
            setIsLoading(false);
        }
      } else {
        // User is signed out
        setCurrentUser(null);
        setIsLoading(false);
      }
    });

    return () => unsubscribe(); // Cleanup subscription on unmount
  }, []);

  const handleLogin = async (email: string, passwordAttempt: string): Promise<boolean> => {
    try {
        await fb.fbLogin(email, passwordAttempt);
        // Auth state listener will handle the rest
        return true;
    } catch (error) {
        console.error("Login failed:", error);
        return false;
    }
  };
  
  const handlePreApproveUser = async (email: string, role: UserRole) => {
      await fb.fbPreApproveUser(email, role);
      // Re-fetch the lists to stay in sync
      const { preApprovedAdmins, preApprovedClinicians } = await fb.fbGetAllUsersAndPreApproved();
      setPreApprovedAdmins(preApprovedAdmins);
      setPreApprovedClinicians(preApprovedClinicians);
  };

  const handleVerifySignUp = async (email: string, role: UserRole): Promise<{ success: boolean, message: string }> => {
      return await fb.fbVerifySignUp(email, role);
  };

  const handleSignUp = async (email: string, password_new: string, role: UserRole): Promise<{ success: boolean, message: string }> => {
    try {
        await fb.fbSignUp(email, password_new, role);
        // Auth state listener will handle setting the new user
        return { success: true, message: '' };
    } catch (error: any) {
        return { success: false, message: error.message || 'An unexpected error occurred.' };
    }
  };

  const handleLogout = () => {
    fb.fbLogout();
    // Auth state listener will clear user state
  };
  
  const handleUpdateChild = async (updatedChild: Child) => {
    const savedChild = await fb.fbUpdateChild(updatedChild);
    setChildren(prevChildren => 
      prevChildren.map(c => c.id === savedChild.id ? savedChild : c)
    );
  };

  const handleAddNewChild = async (newChildData: { name: string; dob: string; therapies: TherapyType[] }) => {
    if (!currentUser || currentUser.role !== UserRole.Clinician) {
      throw new Error("Cannot add child: No clinician is logged in.");
    }
    const newChild = await fb.fbAddNewChild(newChildData, currentUser.email);
    setChildren(prevChildren => [newChild, ...prevChildren]);
  };


  if (isLoading) {
    return (
        <div className="flex items-center justify-center min-h-screen bg-slate-50">
            <div className="text-xl font-semibold text-slate-600">Authenticating...</div>
        </div>
    );
  }

  return (
    <>
      {currentUser ? (
        <MainApp 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          users={users}
          children={children}
          onUpdateChild={handleUpdateChild}
          onAddNewChild={handleAddNewChild}
          onPreApproveUser={handlePreApproveUser}
          preApprovedAdmins={preApprovedAdmins}
          preApprovedClinicians={preApprovedClinicians}
        />
      ) : (
        <AuthPage onLogin={handleLogin} onSignUp={handleSignUp} onVerify={handleVerifySignUp} />
      )}
    </>
  );
};

export default App;