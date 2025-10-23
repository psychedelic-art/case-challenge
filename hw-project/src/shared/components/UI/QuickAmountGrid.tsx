'use client';

import { ATMOption } from '../ATM3D/ATMButtonPanel';

interface QuickAmountGridProps {
  amounts: number[];
  onAmountClick: (amount: number) => void;
  onCancel: () => void;
}

export const QuickAmountGrid = ({ amounts, onAmountClick, onCancel }: QuickAmountGridProps) => {
  const options: ATMOption[] = [
    ...amounts.slice(0, 3).map((amount, idx) => ({
      label: `$${amount}`,
      onClick: () => onAmountClick(amount),
      position: 'left' as const,
      slot: (idx + 1) as 1 | 2 | 3,
    })),
    ...amounts.slice(3, 6).map((amount, idx) => ({
      label: `$${amount}`,
      onClick: () => onAmountClick(amount),
      position: 'right' as const,
      slot: (idx + 1) as 1 | 2 | 3,
    })),
    {
      label: 'Cancel',
      onClick: onCancel,
      position: 'right' as const,
      slot: 4 as const,
    },
  ];

  return options;
};
