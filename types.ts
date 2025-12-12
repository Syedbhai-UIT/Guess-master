export enum GameStatus {
  IDLE = 'IDLE',
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST',
}

export enum Difficulty {
  EASY = 'EASY',
  MEDIUM = 'MEDIUM',
  HARD = 'HARD',
  IMPOSSIBLE = 'IMPOSSIBLE',
}

export interface GameSettings {
  min: number;
  max: number;
  maxAttempts: number;
  difficulty: Difficulty;
}

export interface GuessRecord {
  value: number;
  feedback: 'low' | 'high' | 'correct';
  timestamp: number;
}

export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  timestamp?: number;
}

export interface GameState {
  targetNumber: number;
  attemptsLeft: number;
  status: GameStatus;
  history: GuessRecord[];
  score: number;
  round: number;
  wins: number;
  losses: number;
  earnedBadge?: Badge;
  badgeCollection: Badge[];
}

export interface AICommentary {
  text: string;
  mood: 'neutral' | 'happy' | 'sarcastic' | 'angry' | 'thinking';
}