import React from 'react';
import { Trophy } from './Icons';
import { GameState } from '../types';

interface ScoreboardProps {
  state: GameState;
}

const Scoreboard: React.FC<ScoreboardProps> = ({ state }) => {
  return (
    <div className="grid grid-cols-3 gap-4 w-full max-w-lg mx-auto mb-6">
      <div className="bg-gray-800/60 p-3 rounded-lg border border-gray-700 text-center">
        <p className="text-xs text-gray-400 uppercase">Round</p>
        <p className="text-xl font-bold text-white">{state.round}</p>
      </div>
      <div className="bg-gray-800/60 p-3 rounded-lg border border-gray-700 text-center">
        <p className="text-xs text-gray-400 uppercase">Wins</p>
        <p className="text-xl font-bold text-green-400">{state.wins}</p>
      </div>
       <div className="bg-gray-800/60 p-3 rounded-lg border border-gray-700 text-center">
        <p className="text-xs text-gray-400 uppercase">Losses</p>
        <p className="text-xl font-bold text-red-400">{state.losses}</p>
      </div>
    </div>
  );
};

export default Scoreboard;
