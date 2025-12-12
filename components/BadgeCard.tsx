import React from 'react';
import { Badge } from '../types';

export const BadgeCard: React.FC<{ badge: Badge }> = ({ badge }) => (
    <div className="flex flex-col items-center animate-zigzag mb-6 relative">
        <div className="mb-6 bg-yellow-500/20 text-yellow-300 px-4 py-1 rounded-full text-xs font-bold uppercase tracking-[0.2em] border border-yellow-500/50 animate-pulse">
            Achievement Unlocked
        </div>
        
        <div className={`w-32 h-32 rounded-full flex items-center justify-center text-7xl mb-4 ${badge.color} shadow-[0_0_40px_rgba(255,255,255,0.3)] border-4 border-white/20 transform hover:scale-110 transition-transform duration-300 relative z-10`}>
            {badge.icon}
        </div>
        
        <div className="text-center relative z-10">
            <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-yellow-100 to-yellow-200 uppercase tracking-widest drop-shadow-sm mb-2">
                {badge.name}
            </h3>
            <p className="text-indigo-200 text-base font-medium px-4 py-2 bg-gray-900/50 rounded-lg backdrop-blur-sm border border-indigo-500/30">
                {badge.description}
            </p>
        </div>
    </div>
);