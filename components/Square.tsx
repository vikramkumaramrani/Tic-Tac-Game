import React from 'react';
import { Player } from '../types';

interface SquareProps {
  value: Player;
  onClick: () => void;
  isWinningSquare: boolean;
  disabled: boolean;
}

export const Square: React.FC<SquareProps> = ({ value, onClick, isWinningSquare, disabled }) => {
  return (
    <button
      className={`
        h-24 w-24 sm:h-32 sm:w-32 
        border-2 rounded-xl text-4xl sm:text-6xl font-bold flex items-center justify-center
        transition-all duration-200 ease-in-out shadow-sm
        ${
          isWinningSquare
            ? 'bg-green-100 border-green-500 text-green-600 scale-105 z-10'
            : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
        }
        ${!value && !disabled ? 'hover:shadow-md cursor-pointer' : ''}
        ${disabled && !isWinningSquare ? 'cursor-default' : ''}
      `}
      onClick={onClick}
      disabled={disabled}
      aria-label={value ? `Square occupied by ${value}` : "Empty square"}
    >
      <span
        className={`transform transition-transform duration-300 ${
          value ? 'scale-100 opacity-100' : 'scale-0 opacity-0'
        } ${value === 'X' ? 'text-indigo-600' : 'text-rose-500'}`}
      >
        {value}
      </span>
    </button>
  );
};
