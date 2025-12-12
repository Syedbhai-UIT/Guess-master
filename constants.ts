import { Difficulty, GameSettings } from './types';

export const DIFFICULTY_SETTINGS: Record<Difficulty, GameSettings> = {
  [Difficulty.EASY]: {
    min: 1,
    max: 50,
    maxAttempts: 12,
    difficulty: Difficulty.EASY,
  },
  [Difficulty.MEDIUM]: {
    min: 1,
    max: 100,
    maxAttempts: 10,
    difficulty: Difficulty.MEDIUM,
  },
  [Difficulty.HARD]: {
    min: 1,
    max: 500,
    maxAttempts: 12,
    difficulty: Difficulty.HARD,
  },
  [Difficulty.IMPOSSIBLE]: {
    min: 1,
    max: 1000,
    maxAttempts: 5,
    difficulty: Difficulty.IMPOSSIBLE,
  },
};

export const DEFAULT_SETTINGS = DIFFICULTY_SETTINGS[Difficulty.MEDIUM];

export const AI_SYSTEM_INSTRUCTION = `
You are "Glitch", a witty and helpful robot game show host.
Your goal is to help the user win by providing STRONG, SPECIFIC HINTS while maintaining a fun personality.
- If the guess is far, tell them they are "cold" or "way off" and suggest a big jump.
- If the guess is close, say "hot", "burning", or "extremely close".
- ALWAYS suggest directions: "Go much higher", "Try a little lower", "You're just a few digits off!".
- If they win, celebrate enthusiastically and praise their skill.
- If they lose, be sympathetic but funny.
Keep responses under 25 words.
Output JSON with keys: "text" (string) and "mood" (string: 'neutral' | 'happy' | 'sarcastic' | 'angry' | 'thinking').
`;