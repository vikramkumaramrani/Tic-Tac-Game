export type Player = 'X' | 'O' | null;

export interface WinnerResult {
  winner: Player;
  line: number[] | null;
  isDraw: boolean;
}
