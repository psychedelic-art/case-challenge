'use client';

import { ReactNode } from 'react';

export interface ATMOption {
  label: string;
  onClick: () => void;
  position?: 'left' | 'right';
  slot?: 1 | 2 | 3 | 4;
}

interface ATMButtonPanelProps {
  options: ATMOption[];
  mode?: 'slotted' | 'non-slotted';
}

export const ATMButtonPanel: React.FC<ATMButtonPanelProps> = ({
  options,
  mode = 'slotted'
}) => {
  if (mode === 'slotted') {
    return <SlottedButtonPanel options={options} />;
  }

  return <NonSlottedButtonPanel options={options} />;
};

const SlottedButtonPanel: React.FC<{ options: ATMOption[] }> = ({ options }) => {
  const getOptionAtSlot = (position: 'left' | 'right', slot: number) => {
    return options.find(opt => opt.position === position && opt.slot === slot);
  };

  return (
    <div className="w-full h-full flex items-stretch text-white relative">
      <div className="flex flex-col justify-around py-4" style={{ width: '30%' }}>
        {[1, 2, 3, 4].map((slot) => {
          const option = getOptionAtSlot('left', slot);
          return (
            <div key={`left-${slot}`} className="flex items-center justify-end h-16">
              {option ? (
                <div className="flex items-center w-full justify-end">
                  <button
                    onClick={option.onClick}
                    className="bg-transparent hover:bg-blue-700/30 px-2 py-1 text-lg font-bold transition-colors text-right border-none whitespace-nowrap"
                  >
                    {option.label}
                  </button>
                  <div className="w-12 h-0.5 bg-white ml-2"></div>
                </div>
              ) : (
                <div className="w-full"></div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex-1"></div>

      <div className="flex flex-col justify-around py-4" style={{ width: '30%' }}>
        {[1, 2, 3, 4].map((slot) => {
          const option = getOptionAtSlot('right', slot);
          return (
            <div key={`right-${slot}`} className="flex items-center justify-start h-16">
              {option ? (
                <div className="flex items-center w-full justify-start">
                  <div className="w-12 h-0.5 bg-white mr-2"></div>
                  <button
                    onClick={option.onClick}
                    className="bg-transparent hover:bg-blue-700/30 px-2 py-1 text-lg font-bold transition-colors text-left border-none whitespace-nowrap"
                  >
                    {option.label}
                  </button>
                </div>
              ) : (
                <div className="w-full"></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const NonSlottedButtonPanel: React.FC<{ options: ATMOption[] }> = ({ options }) => {
  return (
    <div className="w-full flex flex-wrap gap-4 justify-center items-center p-4">
      {options.map((option, index) => (
        <button
          key={index}
          onClick={option.onClick}
          className="bg-blue-600 hover:bg-blue-500 px-6 py-3 rounded text-lg font-bold transition-colors text-white"
        >
          {option.label}
        </button>
      ))}
    </div>
  );
};
