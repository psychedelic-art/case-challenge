'use client';

interface ErrorMessageProps {
  message?: string;
  className?: string;
}

export const ErrorMessage = ({ message, className = '' }: ErrorMessageProps) => {
  if (!message) return null;

  return (
    <p className={`text-red-300 text-lg ${className}`}>
      {message}
    </p>
  );
};
