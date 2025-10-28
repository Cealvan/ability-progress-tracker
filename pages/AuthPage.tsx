import React, { useState, useMemo } from 'react';
import { UserRole } from '../types';
import { LogoIcon } from '../components/icons/LogoIcon';
import { AbilityInnovationsLogo } from '../components/icons/AbilityInnovationsLogo';

interface AuthPageProps {
    onLogin: (email: string, passwordAttempt: string) => Promise<boolean>;
    onSignUp: (email: string, password_new: string, role: UserRole) => Promise<{ success: boolean, message: string }>;
    onVerify: (email: string, role: UserRole) => Promise<{ success: boolean, message: string }>;
}

const PasswordRequirement: React.FC<{isValid: boolean; text: string;}> = ({ isValid, text }) => (
    <div className={`flex items-center transition-colors ${isValid ? 'text-emerald-600' : 'text-slate-500'}`}>
        <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
        <span>{text}</span>
    </div>
);


const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onSignUp, onVerify }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    
    // Form state
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.Clinician);
    
    // UI flow state
    const [isVerified, setIsVerified] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [verificationMessage, setVerificationMessage] = useState('');

    const passwordValidations = useMemo(() => ({
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password),
        special: /[!@#$%^&*(),.?":{}|<>]/.test(password),
    }), [password]);

    const isPasswordStrong = Object.values(passwordValidations).every(Boolean);
    const passwordsMatch = password && password === confirmPassword;

    const resetForm = () => {
        setEmail('');
        setPassword('');
        setConfirmPassword('');
        setRole(UserRole.Clinician);
        setError('');
        setIsVerified(false);
        setVerificationMessage('');
    };

    const handleLoginSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        const success = await onLogin(email, password);
        if (!success) {
            setError('Invalid email or password.');
        }
        setIsLoading(false);
    };

    const handleVerifySubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setVerificationMessage('');
        setIsLoading(true);
        const result = await onVerify(email, role);
        if (result.success) {
            setIsVerified(true);
            setVerificationMessage(result.message);
        } else {
            setError(result.message);
        }
        setIsLoading(false);
    };
    
    const handleSignUpSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!isPasswordStrong || !passwordsMatch) {
            setError('Please ensure your password is strong and passwords match.');
            return;
        }
        setIsLoading(true);
        const result = await onSignUp(email, password, role);
        if (!result.success) {
            setError(result.message);
        }
        setIsLoading(false);
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        resetForm();
    };

    return (
        <div className="flex flex-col justify-between min-h-screen bg-gradient-to-br from-sky-50 via-purple-50 to-white p-4">
            <main className="flex-grow flex items-center justify-center">
                <div className="w-full max-w-sm">
                    <div className="text-center mb-6">
                        <LogoIcon className="h-12 w-12 text-rose-500 mx-auto" />
                        <h1 className="text-2xl font-bold text-slate-800 mt-2">Ability Progress Tracker</h1>
                    </div>
                    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg p-8 border border-slate-200/80">
                        <h2 className="text-xl font-bold text-center text-slate-700 mb-6">{isLoginView ? 'Sign In' : 'Create Account'}</h2>

                        {/* LOGIN FORM */}
                        {isLoginView && (
                             <form onSubmit={handleLoginSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-slate-700 text-sm font-medium mb-1" htmlFor="login-email">Email</label>
                                    <input id="login-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2 px-3 text-slate-700" />
                                </div>
                                <div>
                                    <label className="block text-slate-700 text-sm font-medium mb-1" htmlFor="login-password">Password</label>
                                    <input id="login-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2 px-3 text-slate-700" />
                                </div>
                                {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                                <div className="pt-2"><button type="submit" disabled={isLoading} className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 px-4 rounded-lg shadow-md disabled:bg-slate-400">{isLoading ? 'Signing in...' : 'Sign In'}</button></div>
                             </form>
                        )}

                        {/* SIGN UP FORMS */}
                        {!isLoginView && !isVerified && (
                            <form onSubmit={handleVerifySubmit} className="space-y-4">
                                <p className="text-xs text-center text-slate-500">Step 1: Verify your email and role.</p>
                                 <div>
                                    <label className="block text-slate-700 text-sm font-medium mb-1" htmlFor="signup-email">Email</label>
                                    <input id="signup-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2 px-3 text-slate-700" />
                                </div>
                                 <div>
                                    <label className="block text-slate-700 text-sm font-medium mb-1" htmlFor="role">I am a...</label>
                                    <select id="role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2 px-3 text-slate-700">
                                        <option value={UserRole.Admin}>Admin</option>
                                        <option value={UserRole.Clinician}>Clinician</option>
                                        <option value={UserRole.Parent}>Parent</option>
                                    </select>
                                </div>
                                {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                                <div className="pt-2"><button type="submit" disabled={isLoading} className="w-full bg-sky-500 hover:bg-sky-600 text-white font-bold py-2 px-4 rounded-lg shadow-md disabled:bg-slate-400">{isLoading ? 'Verifying...' : 'Verify Email'}</button></div>
                            </form>
                        )}

                        {!isLoginView && isVerified && (
                            <form onSubmit={handleSignUpSubmit} className="space-y-4 animate-fade-in">
                                <p className="text-xs text-center text-emerald-600 font-semibold bg-emerald-50 p-2 rounded-md">{verificationMessage}</p>
                                <div>
                                    <label className="block text-slate-700 text-sm font-medium mb-1" htmlFor="signup-password">Create Password</label>
                                    <input id="signup-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2 px-3 text-slate-700" />
                                </div>
                                <div className="text-xs space-y-1">
                                    <PasswordRequirement isValid={passwordValidations.length} text="At least 8 characters" />
                                    <PasswordRequirement isValid={passwordValidations.uppercase} text="Contains an uppercase letter" />
                                    <PasswordRequirement isValid={passwordValidations.lowercase} text="Contains a lowercase letter" />
                                    <PasswordRequirement isValid={passwordValidations.number} text="Contains a number" />
                                    <PasswordRequirement isValid={passwordValidations.special} text="Contains a special character (!@#...)" />
                                </div>
                                <div>
                                    <label className="block text-slate-700 text-sm font-medium mb-1" htmlFor="confirm-password">Confirm Password</label>
                                    <input id="confirm-password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="shadow-sm appearance-none border border-slate-300 rounded-lg w-full py-2 px-3 text-slate-700" />
                                </div>
                                {error && <p className="text-xs text-red-500 text-center">{error}</p>}
                                <div className="pt-2"><button type="submit" disabled={!isPasswordStrong || !passwordsMatch || isLoading} className="w-full bg-rose-500 hover:bg-rose-600 text-white font-bold py-2 px-4 rounded-lg shadow-md disabled:bg-slate-400 disabled:cursor-not-allowed">{isLoading ? 'Creating Account...' : 'Create Account'}</button></div>
                            </form>
                        )}

                        <p className="text-center text-xs text-slate-500 mt-6">
                            {isLoginView ? "Don't have an account?" : "Already have an account?"}
                            <button onClick={toggleView} className="font-semibold text-rose-500 hover:text-rose-700 ml-1">
                                {isLoginView ? 'Sign Up' : 'Sign In'}
                            </button>
                        </p>
                    </div>
                </div>
            </main>
            <footer className="w-full py-6 text-center text-slate-500">
                <div className="flex justify-center items-center">
                    <p className="text-xs mr-2">Powered by</p>
                    <AbilityInnovationsLogo className="h-12" />
                </div>
            </footer>
        </div>
    );
};

export default AuthPage;