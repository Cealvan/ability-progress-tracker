import React from 'react';
import { AbilityInnovationsLogo } from './icons/AbilityInnovationsLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-transparent mt-12 py-6">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center text-slate-500">
        <div className="flex justify-center items-center mb-4">
            <p className="text-xs mr-2">Powered by</p>
            <AbilityInnovationsLogo className="h-12" />
        </div>
        <p className="text-sm font-semibold mb-2">
          HIPAA Compliance
        </p>
        <p className="text-xs max-w-3xl mx-auto">
          This application is designed for HIPAA compliance, leveraging services such as the Google Cloud Healthcare API to ensure Protected Health Information (PHI) is handled securely.
        </p>
        <p className="text-xs mt-4">
          © {new Date().getFullYear()} Ability Progress Tracker. All Rights Reserved.
        </p>
      </div>
    </footer>
  );
};
