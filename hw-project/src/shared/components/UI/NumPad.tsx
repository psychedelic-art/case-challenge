'use client';

import { Button } from './Button';

interface NumPadProps {
  onNumberClick: (num: string) => void;
  onClear: () => void;
  onSubmit: () => void;
  canSubmit: boolean;
}

const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export const NumPad = ({ onNumberClick, onClear, onSubmit, canSubmit }: NumPadProps) => {
  return (
    <div className="grid grid-cols-3 gap-3">
      {numbers.map((num) => (
        <Button
          key={num}
          variant="primary"
          onClick={() => onNumberClick(num.toString())}
        >
          {num}
        </Button>
      ))}
      <Button variant="danger" size="sm" onClick={onClear}>
        Clear
      </Button>
      <Button variant="primary" onClick={() => onNumberClick('0')}>
        0
      </Button>
      <Button variant="success" size="sm" onClick={onSubmit} disabled={!canSubmit}>
        Enter
      </Button>
    </div>
  );
};
