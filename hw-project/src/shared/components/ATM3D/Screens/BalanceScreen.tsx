'use client';

import { useMemo } from 'react';
import { ATMScreenWrapper, ATMOption } from '../ATMScreenWrapper';

interface BalanceScreenProps {
  balance: number;
  cardType: string;
  onBack: () => void;
}

export const BalanceScreen: React.FC<BalanceScreenProps> = ({ balance, cardType, onBack }) => {
  const options: ATMOption[] = useMemo(() => [
    { label: 'Back', onClick: onBack, position: 'right', slot: 4 },
  ], [onBack]);

  return (
    <ATMScreenWrapper options={options}>
      <div className="flex flex-col items-center justify-center text-white">
        <h2 className="text-5xl font-bold mb-8">Balance</h2>

        <div className="atm-balance-card mb-8">
          <p className="text-2xl opacity-75 mb-3 text-center">Current Balance</p>
          <p className="text-6xl font-bold text-center">${balance.toFixed(2)}</p>
        </div>

        <div>
          <p className="text-xl opacity-75">Card: <span className="font-semibold uppercase text-2xl">{cardType}</span></p>
        </div>
      </div>
    </ATMScreenWrapper>
  );
};
