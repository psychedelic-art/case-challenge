'use client';

import { ATMScreenWrapper, ATMOption } from '../ATMScreenWrapper';

interface DashboardScreenProps {
  userName: string;
  onWithdraw: () => void;
  onBalance: () => void;
  onDeposit: () => void;
  onReEnterPIN: () => void;
  onExit: () => void;
}

export const DashboardScreen: React.FC<DashboardScreenProps> = ({
  userName,
  onWithdraw,
  onBalance,
  onDeposit,
  onReEnterPIN,
  onExit,
}) => {
  const options: ATMOption[] = [
    { label: 'Withdraw', onClick: onWithdraw, position: 'left', slot: 1 },
    { label: 'Deposit', onClick: onDeposit, position: 'left', slot: 2 },
    { label: 'Exit', onClick: onExit, position: 'right', slot: 1 },
    { label: 'Balance', onClick: onBalance, position: 'right', slot: 2 },
    { label: 'Re-Enter PIN', onClick: onReEnterPIN, position: 'right', slot: 3 },
  ];

  return (
    <ATMScreenWrapper options={options}>
      <div className="text-center">
        <h2 className="text-4xl font-bold">Hi {userName}!</h2>
        <p className="text-2xl mt-2">Please make a choice...</p>
      </div>
    </ATMScreenWrapper>
  );
};
