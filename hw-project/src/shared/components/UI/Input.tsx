'use client';

import { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input = ({ label, error, className = '', ...props }: InputProps) => {
  const baseClasses = 'w-full px-6 py-4 rounded bg-blue-800 text-white text-2xl border border-blue-600 focus:outline-none focus:border-blue-400';
  const classes = `${baseClasses} ${className}`;

  return (
    <div className="w-full">
      {label && <label className="block mb-3 text-2xl text-white">{label}</label>}
      <input className={classes} {...props} />
      {error && <p className="mt-2 text-red-300 text-lg">{error}</p>}
    </div>
  );
};
