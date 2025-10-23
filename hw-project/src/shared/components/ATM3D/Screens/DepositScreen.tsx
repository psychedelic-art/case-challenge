'use client';

import { useState, useMemo } from 'react';
import { ATMScreenWrapper, ATMOption } from '../ATMScreenWrapper';
import { Input } from '../../UI/Input';
import { Button } from '../../UI/Button';
import { ErrorMessage } from '../../UI/ErrorMessage';

interface DepositScreenProps {
  onDeposit: (amount: number) => void;
  onCancel: () => void;
  error?: string;
}

const QUICK_AMOUNTS = [50, 100, 200, 500, 1000, 2000];

export const DepositScreen: React.FC<DepositScreenProps> = ({ onDeposit, onCancel, error }) => {
  const [amount, setAmount] = useState('');

  const handleQuickAmount = (value: number) => {
    onDeposit(value);
  };

  const handleCustomDeposit = () => {
    const value = parseInt(amount);
    if (!isNaN(value) && value > 0) {
      onDeposit(value);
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
        <h2 className="text-5xl font-bold mb-8">Deposit</h2>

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
          variant="primary"
          size="lg"
          onClick={handleCustomDeposit}
          disabled={!amount || parseInt(amount) <= 0}
          className="mb-4"
        >
          Deposit
        </Button>

        <ErrorMessage message={error} />
      </div>
    </ATMScreenWrapper>
  );
};
