import React from 'react';
import { Square } from './Square';
import { Player } from '../types';

interface BoardProps {
  squares: Player[];
  onClick: (i: number) => void;
  winningLine: number[] | null;
  gameEnded: boolean;
}

export const Board: React.FC<BoardProps> = ({ squares, onClick, winningLine, gameEnded }) => {
  const renderSquare = (i: number) => {
    const isWinningSquare = winningLine?.includes(i) ?? false;
    return (
      <Square
        key={i}
        value={squares[i]}
        onClick={() => onClick(i)}
        isWinningSquare={isWinningSquare}
        disabled={squares[i] !== null || (gameEnded && !isWinningSquare)}
      />
    );
  };

  return (
    <div className="grid grid-cols-3 gap-3 p-4 bg-slate-100 rounded-2xl shadow-inner">
      {squares.map((_, i) => renderSquare(i))}
    </div>
  );
};
