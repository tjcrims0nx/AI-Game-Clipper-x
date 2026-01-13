
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, error, className = '', id, ...props }) => {
  const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;

  return (
    <div className="w-full">
      {label && (
        <label htmlFor={inputId} className="block text-sm font-medium text-neutral-300 mb-2">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={`block w-full bg-neutral-800 border ${
          error ? 'border-red-500' : 'border-neutral-700'
        } rounded-md shadow-sm focus:ring-purple-500 focus:border-purple-500 sm:text-sm placeholder-neutral-500 px-3 py-2 transition-colors ${className}`}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-400">{error}</p>}
    </div>
  );
};

export default Input;
