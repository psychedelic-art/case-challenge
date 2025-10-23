'use client';

interface LoadingSpinnerProps {
  message?: string;
}

export const LoadingSpinner = ({ message = 'Loading...' }: LoadingSpinnerProps) => {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <p className="text-2xl">{message}</p>
    </div>
  );
};
