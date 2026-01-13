
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-neutral-900 border border-neutral-800 rounded-lg shadow-lg ${className}`}>
      {children}
    </div>
  );
};

export default Card;
