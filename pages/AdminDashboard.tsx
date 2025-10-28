import React, { useState, useMemo } from 'react';
import { Child, User, UserRole, ParentStatus } from '../types';
import { calculateAge } from '../utils/ageCalculator';
import { AddUserModal } from '../components/AddUserModal';

interface AdminDashboardProps {
  users: User[];
  allChildren: Child[];
  onPreApproveUser: (email: string, role: UserRole) => void;
  preApprovedAdmins: string[];
  preApprovedClinicians: string[];
}

const getRoleClass = (role: UserRole) => {
    switch(role) {
        case UserRole.Admin: return 'bg-purple-100 text-purple-800';
        case UserRole.Clinician: return 'bg-sky-100 text-sky-800';
        case UserRole.Parent: return 'bg-rose-100 text-rose-800';
        default: return 'bg-slate-100 text-slate-800';
    }
}

const getStatusClass = (status: 'Active' | 'Pending' | 'Invited') => {
    switch(status) {
        case 'Active': return 'bg-emerald-100 text-emerald-800';
        case 'Pending': return 'bg-amber-100 text-amber-800';
        case 'Invited': return 'bg-amber-100 text-amber-800';
        default: return 'bg-slate-100 text-slate-800';
    }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ users, allChildren, onPreApproveUser, preApprovedAdmins, preApprovedClinicians }) => {
    const [isAddingUser, setIsAddingUser] = useState(false);
    
    const formatAgeCompact = (dob: string): string => {
        const { years, months } = calculateAge(dob);
        const parts = [];
        if (years > 0) parts.push(`${years}y`);
        if (months > 0) parts.push(`${months}m`);
        if (parts.length === 0 && years === 0) return `${months}m`; // for babies under 1y
        if (parts.length === 0) return '0m'
        return parts.join(' ');
    };
    
    const handleSaveNewUser = (email: string, role: UserRole) => {
        onPreApproveUser(email, role);
        setIsAddingUser(false);
    };

    const allUsersForDisplay = useMemo(() => {
        const registeredEmails = new Set(users.map(u => u.email.toLowerCase()));
        
        const activeUsers = users.map(user => ({
            ...user,
            status: 'Active' as 'Active'
        }));

        const pendingAdmins = preApprovedAdmins
            .filter(email => !registeredEmails.has(email.toLowerCase()))
            .map(email => ({ email, role: UserRole.Admin, status: 'Pending' as 'Pending' }));

        const pendingClinicians = preApprovedClinicians
            .filter(email => !registeredEmails.has(email.toLowerCase()))
            .map(email => ({ email, role: UserRole.Clinician, status: 'Pending' as 'Pending' }));

        const invitedParents = allChildren
            .filter(child => child.parentStatus === ParentStatus.Invited && child.parentEmail && !registeredEmails.has(child.parentEmail.toLowerCase()))
            .map(child => ({ email: child.parentEmail!, role: UserRole.Parent, status: 'Invited' as 'Invited' }));

        // De-duplicate invited parents in case multiple children have the same invited parent
        const uniqueInvitedParents = Array.from(new Map(invitedParents.map(item => [item.email.toLowerCase(), item])).values());

        return [...activeUsers, ...pendingAdmins, ...pendingClinicians, ...uniqueInvitedParents].sort((a, b) => a.email.localeCompare(b.email));
    }, [users, preApprovedAdmins, preApprovedClinicians, allChildren]);


    return (
        <div>
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-800">Admin Dashboard</h1>
                <p className="text-lg text-slate-600">System-wide overview and management.</p>
            </div>

            <div className="grid grid-cols-1 gap-8">
                {/* User Management */}
                <div className="bg-white/70 p-6 rounded-xl shadow-md border border-slate-200/80">
                    <div className="flex justify-between items-center mb-4">
                        <h2 className="text-xl font-bold text-slate-700">User Management</h2>
                         <button 
                            onClick={() => setIsAddingUser(true)}
                            className="px-3 py-1.5 text-xs font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-sm"
                        >
                            + Add User
                        </button>
                    </div>
                    <div className="overflow-x-auto max-h-[500px]">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Email</th>
                                    <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Role</th>
                                    <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {allUsersForDisplay.map((user) => (
                                    <tr key={user.email}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-slate-800">{user.email}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-slate-500">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleClass(user.role)}`}>
                                              {user.role}
                                            </span>
                                        </td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-slate-500">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusClass(user.status)}`}>
                                              {user.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
                
                {/* All Children Overview */}
                <div className="bg-white/70 p-6 rounded-xl shadow-md border border-slate-200/80">
                    <h2 className="text-xl font-bold text-slate-700 mb-4">All Children</h2>
                     <div className="overflow-x-auto max-h-96">
                        <table className="min-w-full divide-y divide-slate-200">
                            <thead className="bg-slate-50 sticky top-0">
                                <tr>
                                    <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                                    <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Age</th>
                                    <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Assigned Clinician</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-slate-200">
                                {allChildren.map((child) => (
                                    <tr key={child.id}>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm font-medium text-slate-800">{child.name}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-slate-500">{formatAgeCompact(child.dob)}</td>
                                        <td className="px-4 py-2 whitespace-nowrap text-sm text-slate-500">{child.clinicianEmail}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {isAddingUser && (
                <AddUserModal 
                    onClose={() => setIsAddingUser(false)}
                    onSave={handleSaveNewUser}
                />
            )}
        </div>
    );
};