'use client';

import { ATMProvider } from '@/shared/context/ATMContext';
import { ATMApp } from './ATMApp';

export const HomePage = () => (
  <ATMProvider>
    <ATMApp />
  </ATMProvider>
);

export { ATMApp };
