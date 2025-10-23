'use client';

import { useState } from 'react';
import { ATMScreenWrapper } from '../ATMScreenWrapper';
import { NumPad } from '../../UI/NumPad';
import { ErrorMessage } from '../../UI/ErrorMessage';

interface PINEntryScreenProps {
  onPINSubmit: (pin: string) => void;
  error?: string;
}

export const PINEntryScreen: React.FC<PINEntryScreenProps> = ({ onPINSubmit, error }) => {
  const [pin, setPin] = useState('');

  const handleNumberClick = (num: string) => {
    if (pin.length < 6) {
      setPin(pin + num);
    }
  };

  const handleClear = () => {
    setPin('');
  };

  const handleSubmit = () => {
    if (pin.length >= 4) {
      onPINSubmit(pin);
    }
  };

  return (
    <ATMScreenWrapper options={[]}>
      <div className="w-full h-full flex flex-col items-center justify-center p-8 text-white">
        <h2 className="text-4xl font-bold mb-6">Welcome to the ATM</h2>
        <p className="text-2xl mb-4">Enter PIN</p>
        <div className="atm-pin-display mb-6">
          {pin.split('').map((_, i) => (
            <span key={i}>•</span>
          ))}
          {pin.length === 0 && <span className="opacity-50">____</span>}
        </div>

        <ErrorMessage message={error} className="mb-4" />

        <div className="mb-4">
          <NumPad
            onNumberClick={handleNumberClick}
            onClear={handleClear}
            onSubmit={handleSubmit}
            canSubmit={pin.length >= 4}
          />
        </div>

        <p className="text-xl opacity-75 mt-4">Test card: 4532015112830366</p>
        <p className="text-xl opacity-75">Test PIN: 1234</p>
      </div>
    </ATMScreenWrapper>
  );
};
