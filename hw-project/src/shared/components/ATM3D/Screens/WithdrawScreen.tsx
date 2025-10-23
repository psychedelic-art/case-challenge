'use client';

import { useState, useMemo } from 'react';
import { ATMScreenWrapper, ATMOption } from '../ATMScreenWrapper';
import { Input } from '../../UI/Input';
import { Button } from '../../UI/Button';
import { ErrorMessage } from '../../UI/ErrorMessage';

interface WithdrawScreenProps {
  onWithdraw: (amount: number) => void;
  onCancel: () => void;
  error?: string;
}

const QUICK_AMOUNTS = [20, 40, 60, 100, 200, 500];

export const WithdrawScreen: React.FC<WithdrawScreenProps> = ({ onWithdraw, onCancel, error }) => {
  const [amount, setAmount] = useState('');

  const handleQuickAmount = (value: number) => {
    onWithdraw(value);
  };

  const handleCustomWithdraw = () => {
    const value = parseInt(amount);
    if (!isNaN(value) && value > 0) {
      onWithdraw(value);
    }
  };

  const options: ATMOption[] = useMemo(() => [
    ...QUICK_AMOUNTS.slice(0, 3).map((amt, idx) => ({
      label: `$${amt}`,
      onClick: () => handleQuickAmount(amt),
      position: 'left' as const,
      slot: (idx + 1) as 1 | 2 | 3,
    })),
    ...QUICK_AMOUNTS.slice(3, 6).map((amt, idx) => ({
      label: `$${amt}`,
      onClick: () => handleQuickAmount(amt),
      position: 'right' as const,
      slot: (idx + 1) as 1 | 2 | 3,
    })),
    { label: 'Cancel', onClick: onCancel, position: 'right' as const, slot: 4 as const },
  ], [onCancel]);

  return (
    <ATMScreenWrapper options={options}>
      <div className="flex flex-col items-center justify-center text-white">
        <h2 className="text-5xl font-bold mb-8">Withdraw</h2>

        <div className="mb-6 w-full max-w-md">
          <Input
            type="number"
            label="Custom Amount:"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Enter amount"
          />
        </div>

        <Button
          variant="success"
          size="lg"
          onClick={handleCustomWithdraw}
          disabled={!amount || parseInt(amount) <= 0}
          className="mb-4"
        >
          Withdraw
        </Button>

        <ErrorMessage message={error} />
      </div>
    </ATMScreenWrapper>
  );
};
