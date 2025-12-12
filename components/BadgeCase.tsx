import React from 'react';
import { Badge } from '../types';
import { XCircle } from './Icons';

interface BadgeCaseProps {
  badges: Badge[];
  isOpen: boolean;
  onClose: () => void;
}

const BadgeCase: React.FC<BadgeCaseProps> = ({ badges, isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 w-full max-w-2xl shadow-2xl animate-fade-in relative max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
        >
          <XCircle className="w-8 h-8" />
        </button>

        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600 mb-8 flex items-center gap-3">
            <span>🏆</span> Badge Case
            <span className="text-sm font-normal text-gray-400 ml-auto bg-gray-800 px-3 py-1 rounded-full border border-gray-700">
                {badges.length} Collected
            </span>
        </h2>

        {badges.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-gray-800 rounded-xl">
            <p className="text-gray-500 text-lg">No badges yet.</p>
            <p className="text-gray-600 text-sm mt-2">Win games to fill your case!</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6">
            {badges.map((badge, index) => (
              <div key={index} className="flex flex-col items-center p-4 bg-gray-800/50 rounded-xl border border-gray-700/50 hover:bg-gray-800 transition-all hover:scale-105 group">
                <div className={`w-16 h-16 rounded-full flex items-center justify-center text-3xl mb-3 ${badge.color} shadow-lg group-hover:shadow-[0_0_15px_rgba(255,255,255,0.2)] transition-shadow`}>
                  {badge.icon}
                </div>
                <h3 className="text-sm font-bold text-gray-200 text-center">{badge.name}</h3>
                <p className="text-[10px] text-gray-400 text-center mt-1 leading-tight">{badge.description}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default BadgeCase;