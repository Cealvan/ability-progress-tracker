import React, { useState, useEffect } from 'react';

interface SessionTimeoutModalProps {
  isOpen: boolean;
  onLogout: () => void;
  onStay: () => void;
}

export const SessionTimeoutModal: React.FC<SessionTimeoutModalProps> = ({ isOpen, onLogout, onStay }) => {
  const [countdown, setCountdown] = useState(60);

  useEffect(() => {
    if (!isOpen) {
      setCountdown(60); // Reset countdown when modal is not open
      return;
    }

    // Set up the interval when the modal opens
    const intervalId = setInterval(() => {
      setCountdown(prevCountdown => prevCountdown - 1);
    }, 1000);

    // Clear interval on cleanup
    return () => clearInterval(intervalId);
  }, [isOpen]);

  useEffect(() => {
    // Automatically log out when countdown reaches zero
    if (countdown <= 0) {
      onLogout();
    }
  }, [countdown, onLogout]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex justify-center items-center p-4 animate-fade-in">
        <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-md relative animate-slide-in-up text-center">
            <h2 className="text-2xl font-bold text-slate-800 mb-4">Session Timeout</h2>
            <p className="text-slate-600 mb-6">
                You've been inactive for a while. For your security, you will be logged out in...
            </p>
            <div className="text-5xl font-bold text-rose-500 mb-8" aria-live="assertive">
                {countdown}
            </div>
            <div className="flex justify-center space-x-4">
                <button 
                    onClick={onLogout} 
                    className="px-6 py-2 text-sm font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                >
                    Logout Now
                </button>
                <button 
                    onClick={onStay} 
                    className="px-6 py-2 text-sm font-medium text-white bg-rose-500 rounded-lg hover:bg-rose-600 shadow-md hover:shadow-lg transition-all"
                >
                    Stay Logged In
                </button>
            </div>
        </div>
    </div>
  );
};
