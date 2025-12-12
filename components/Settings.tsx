import React from 'react';
import { Difficulty } from '../types';
import { DIFFICULTY_SETTINGS } from '../constants';

interface SettingsProps {
  currentDifficulty: Difficulty;
  onSelectDifficulty: (diff: Difficulty) => void;
  onClose: () => void;
}

const Settings: React.FC<SettingsProps> = ({ currentDifficulty, onSelectDifficulty, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-md shadow-2xl animate-fade-in">
        <h2 className="text-2xl font-bold text-white mb-6">Game Settings</h2>
        
        <div className="space-y-3 mb-8">
          <p className="text-sm text-gray-400 mb-2">Select Difficulty</p>
          {(Object.keys(DIFFICULTY_SETTINGS) as Difficulty[]).map((diff) => {
            const config = DIFFICULTY_SETTINGS[diff];
            const isSelected = currentDifficulty === diff;
            return (
              <button
                key={diff}
                onClick={() => onSelectDifficulty(diff)}
                className={`w-full flex items-center justify-between p-4 rounded-xl border transition-all duration-200 ${
                  isSelected
                    ? 'bg-indigo-600/20 border-indigo-500 text-white'
                    : 'bg-gray-800/50 border-gray-700 text-gray-400 hover:bg-gray-800 hover:border-gray-600'
                }`}
              >
                <div className="flex flex-col items-start">
                  <span className="font-bold text-sm md:text-base">{diff}</span>
                  <span className="text-xs opacity-70">Range: {config.min}-{config.max} • {config.maxAttempts} Tries</span>
                </div>
                {isSelected && <div className="w-3 h-3 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"></div>}
              </button>
            );
          })}
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 bg-white text-gray-900 font-bold rounded-lg hover:bg-gray-100 transition-colors"
        >
          Apply & Restart
        </button>
      </div>
    </div>
  );
};

export default Settings;
