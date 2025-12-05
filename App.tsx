import React, { useState, useCallback } from 'react';
import { Board } from './components/Board';
import { Player, WinnerResult } from './types';
import { Fireworks } from './components/Fireworks';
import { RefreshCw, Trophy, MinusCircle, Users } from 'lucide-react';

// Define winning combinations outside component to avoid recreation
const WINNING_COMBINATIONS = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

const App: React.FC = () => {
  const [squares, setSquares] = useState<Player[]>(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState<boolean>(true);

  const calculateWinner = useCallback((currentSquares: Player[]): WinnerResult => {
    for (let i = 0; i < WINNING_COMBINATIONS.length; i++) {
      const [a, b, c] = WINNING_COMBINATIONS[i];
      if (currentSquares[a] && currentSquares[a] === currentSquares[b] && currentSquares[a] === currentSquares[c]) {
        return { winner: currentSquares[a], line: WINNING_COMBINATIONS[i], isDraw: false };
      }
    }
    
    const isDraw = currentSquares.every((square) => square !== null);
    return { winner: null, line: null, isDraw };
  }, []);

  const result = calculateWinner(squares);
  const { winner, line: winningLine, isDraw } = result;

  const handleClick = (i: number) => {
    if (winner || squares[i]) {
      return;
    }

    const nextSquares = squares.slice();
    nextSquares[i] = xIsNext ? 'X' : 'O';
    setSquares(nextSquares);
    setXIsNext(!xIsNext);
  };

  const handleReset = () => {
    setSquares(Array(9).fill(null));
    setXIsNext(true);
  };

  const getStatusMessage = () => {
    if (winner) {
      return (
        <div className="flex items-center gap-2 text-green-600 animate-bounce">
          <Trophy className="w-6 h-6" />
          <span>Winner: {winner}</span>
        </div>
      );
    }
    if (isDraw) {
      return (
        <div className="flex items-center gap-2 text-slate-500">
          <MinusCircle className="w-6 h-6" />
          <span>It's a Draw!</span>
        </div>
      );
    }
    return (
      <div className="flex items-center gap-2 text-slate-700">
        <Users className="w-6 h-6" />
        <span>Next Player: <span className={`font-bold ${xIsNext ? 'text-indigo-600' : 'text-rose-500'}`}>{xIsNext ? 'X' : 'O'}</span></span>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-200 flex flex-col items-center justify-center p-4">
      {winner && <Fireworks />}
      <div className="max-w-md w-full bg-white rounded-3xl shadow-xl overflow-hidden border border-slate-100 relative z-10">
        
        {/* Header */}
        <div className="p-6 bg-white border-b border-slate-100 flex flex-col items-center">
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">Tic Tac Toe</h1>
          <p className="text-sm text-slate-500">Classic 2-Player Game</p>
        </div>

        {/* Game Board Container */}
        <div className="p-6 sm:p-8 flex justify-center bg-slate-50/50">
          <Board
            squares={squares}
            onClick={handleClick}
            winningLine={winningLine}
            gameEnded={!!winner || isDraw}
          />
        </div>

        {/* Status & Controls */}
        <div className="p-6 bg-white border-t border-slate-100 flex flex-col items-center gap-6">
          <div className="text-xl font-semibold bg-slate-50 px-6 py-3 rounded-full border border-slate-200 shadow-sm">
            {getStatusMessage()}
          </div>

          <button
            onClick={handleReset}
            className="flex items-center gap-2 px-8 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 hover:shadow-lg transform active:scale-95 transition-all duration-200 font-medium"
          >
            <RefreshCw className="w-5 h-5" />
            Reset Game
          </button>
        </div>

      </div>

      <p className="mt-8 text-slate-400 text-sm font-medium relative z-10">
        Simple. Clean. Classic.
      </p>
    </div>
  );
};

export default App;
