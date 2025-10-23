'use client';

import { ReactNode } from 'react';
import { ATMScreenContent } from './ATMScreenContent';
import { ATMButtonPanel, ATMOption } from './ATMButtonPanel';

export type { ATMOption };

interface ATMScreenWrapperProps {
  children?: ReactNode;
  options?: ATMOption[];
  buttonMode?: 'slotted' | 'non-slotted';
}

export const ATMScreenWrapper: React.FC<ATMScreenWrapperProps> = ({
  children,
  options = [],
  buttonMode = 'slotted'
}) => {
  if (buttonMode === 'slotted') {
    return (
      <div className="atm-screen-wrapper">
        <div className="flex-1 flex items-center justify-center px-4">
          <ATMScreenContent>
            {children}
          </ATMScreenContent>
        </div>

        <div className="flex items-stretch overflow-visible">
          <div className="flex-1 flex flex-col justify-around py-4 overflow-visible">
            {[1, 2, 3, 4].map((slot) => {
              const option = options.find(opt => opt.position === 'left' && opt.slot === slot);
              return (
                <div key={`left-${slot}`} className="relative flex items-center justify-start h-16 overflow-visible">
                  {option && (
                    <button
                      onClick={option.onClick}
                      className="atm-physical-button -left-20"
                      aria-label={option.label}
                    >
                      <div className="atm-button-indicator"></div>
                      <div className="atm-button-connector"></div>
                    </button>
                  )}

                  {option ? (
                    <div className="px-3 py-2 text-2xl font-bold text-left whitespace-nowrap">
                      {option.label}
                    </div>
                  ) : (
                    <div className="w-full"></div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex-1 flex flex-col justify-around py-4 overflow-visible">
            {[1, 2, 3, 4].map((slot) => {
              const option = options.find(opt => opt.position === 'right' && opt.slot === slot);
              return (
                <div key={`right-${slot}`} className="relative flex items-center justify-end h-16 overflow-visible">
                  {option ? (
                    <div className="px-3 py-2 text-2xl font-bold text-right whitespace-nowrap">
                      {option.label}
                    </div>
                  ) : (
                    <div className="w-full"></div>
                  )}

                  {option && (
                    <button
                      onClick={option.onClick}
                      className="atm-physical-button -right-20"
                      aria-label={option.label}
                    >
                      <div className="atm-button-connector"></div>
                      <div className="atm-button-indicator"></div>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex-1 flex items-center justify-center">
          {children}
      </div>

      {options.length > 0 && (
        <div className="h-auto">
          <ATMButtonPanel options={options} mode="non-slotted" />
        </div>
      )}
    </div>
  );
};
