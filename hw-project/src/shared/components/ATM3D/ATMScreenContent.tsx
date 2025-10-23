'use client';

import { ReactNode } from 'react';

interface ATMScreenContentProps {
  children: ReactNode;
}

export const ATMScreenContent: React.FC<ATMScreenContentProps> = ({ children }) => {
  return (
    <div className="w-full h-full flex items-center justify-center">
      {children}
    </div>
  );
};
