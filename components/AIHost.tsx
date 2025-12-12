import React from 'react';
import { Bot } from './Icons';
import { AICommentary } from '../types';

interface AIHostProps {
  commentary: AICommentary;
  isLoading: boolean;
}

const AIHost: React.FC<AIHostProps> = ({ commentary, isLoading }) => {
  const getMoodColor = (mood: string) => {
    switch (mood) {
      case 'happy': return 'text-green-400';
      case 'angry': return 'text-red-400';
      case 'sarcastic': return 'text-purple-400';
      case 'thinking': return 'text-yellow-400';
      default: return 'text-blue-400';
    }
  };

  return (
    <div className="flex items-start space-x-4 mb-6 animate-fade-in w-full max-w-lg mx-auto bg-gray-800/50 p-4 rounded-xl border border-gray-700/50 backdrop-blur-sm">
      <div className={`p-3 rounded-full bg-gray-800 shadow-lg border border-gray-700 ${isLoading ? 'animate-pulse' : ''}`}>
        <Bot className={`w-8 h-8 ${getMoodColor(commentary.mood)}`} />
      </div>
      <div className="flex-1">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
          Glitch (Host)
        </h3>
        <div className="relative">
            {isLoading ? (
               <div className="flex space-x-1 h-6 items-center">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-75"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce delay-150"></div>
               </div>
            ) : (
                <p className="text-gray-200 text-sm md:text-base leading-relaxed animate-slide-up">
                    "{commentary.text}"
                </p>
            )}
        </div>
      </div>
    </div>
  );
};

export default AIHost;
