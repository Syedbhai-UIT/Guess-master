import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  GameState, 
  GameStatus, 
  GameSettings, 
  Difficulty, 
  AICommentary,
  GuessRecord,
  Badge
} from './types';
import { DEFAULT_SETTINGS, DIFFICULTY_SETTINGS } from './constants';
import { generateGameCommentary } from './services/geminiService';
import AIHost from './components/AIHost';
import Scoreboard from './components/Scoreboard';
import Settings from './components/Settings';
import BadgeCase from './components/BadgeCase';
import { BadgeCard } from './components/BadgeCard';
import Confetti from './components/Confetti';
import { 
  ArrowUp, 
  ArrowDown, 
  CheckCircle, 
  RefreshCw, 
  SettingsIcon, 
  Trophy,
  XCircle,
  Award
} from './components/Icons';

const App: React.FC = () => {
  // Game Configuration State
  const [settings, setSettings] = useState<GameSettings>(DEFAULT_SETTINGS);
  const [showSettings, setShowSettings] = useState(false);
  const [showBadgeCase, setShowBadgeCase] = useState(false);
  const [showResultOverlay, setShowResultOverlay] = useState(false);

  // Core Game State
  const [gameState, setGameState] = useState<GameState>({
    targetNumber: 0,
    attemptsLeft: DEFAULT_SETTINGS.maxAttempts,
    status: GameStatus.IDLE,
    history: [],
    score: 0,
    round: 1,
    wins: 0,
    losses: 0,
    badgeCollection: [],
  });

  // UI State
  const [inputValue, setInputValue] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // AI State
  const [aiCommentary, setAICommentary] = useState<AICommentary>({
    text: "Welcome, human. Prepare to lose.",
    mood: "neutral"
  });
  const [aiLoading, setAiLoading] = useState(false);

  // Initialize a new game round
  const startNewGame = useCallback((newSettings: GameSettings = settings) => {
    const target = Math.floor(Math.random() * (newSettings.max - newSettings.min + 1)) + newSettings.min;
    
    setGameState(prev => ({
      ...prev,
      targetNumber: target,
      attemptsLeft: newSettings.maxAttempts,
      status: GameStatus.PLAYING,
      history: [],
      earnedBadge: undefined,
      // badgeCollection is intentionally NOT reset to persist badges
    }));
    
    setInputValue('');
    setAiLoading(true);
    setShowResultOverlay(false);
    
    // Initial greeting
    setTimeout(() => {
        setAICommentary({
            text: `I've picked a number between ${newSettings.min} and ${newSettings.max}. I've got a good feeling about this one!`,
            mood: 'happy'
        });
        setAiLoading(false);
    }, 800);

    setTimeout(() => {
        if(inputRef.current) inputRef.current.focus();
    }, 100);
  }, [settings]);

  // Handle first load
  useEffect(() => {
    startNewGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleDifficultyChange = (diff: Difficulty) => {
    const newSettings = DIFFICULTY_SETTINGS[diff];
    setSettings(newSettings);
    setShowSettings(false);
    
    // Reset rounds and scores on difficulty change, but keep badges!
    setGameState(prev => ({
        ...prev,
        round: 1,
        wins: 0,
        losses: 0,
        score: 0,
        targetNumber: prev.targetNumber // temporary, will be reset by startNewGame
    }));
    
    startNewGame(newSettings);
  };

  const calculateBadge = (attemptsUsed: number, maxAttempts: number): Badge => {
    // If it's a first guess win
    if (attemptsUsed === 1) return { id: '1', name: 'First Guess', description: 'One shot, one kill!', icon: '🔮', color: 'bg-purple-600' };
    
    if (attemptsUsed <= maxAttempts * 0.3) return { id: '2', name: 'Sniper', description: 'Amazing precision!', icon: '🎯', color: 'bg-red-600' };
    if (attemptsUsed === maxAttempts) return { id: '3', name: 'Clutch God', description: 'Just in time!', icon: '⚡', color: 'bg-yellow-600' };
    if (attemptsUsed <= maxAttempts * 0.6) return { id: '4', name: 'Pro Gamer', description: 'Solid performance.', icon: '🎮', color: 'bg-indigo-600' };
    return { id: '5', name: 'Survivor', description: 'You made it!', icon: '🛡️', color: 'bg-green-600' };
  };

  const handleGuess = async (e?: React.FormEvent) => {
    e?.preventDefault();
    
    if (gameState.status !== GameStatus.PLAYING || isProcessing) return;

    const guess = parseInt(inputValue);
    if (isNaN(guess)) return;

    // Validate range
    if (guess < settings.min || guess > settings.max) {
      setAICommentary({ text: `Check the range! ${settings.min} to ${settings.max}.`, mood: 'sarcastic' });
      return;
    }

    setIsProcessing(true);
    
    const isCorrect = guess === gameState.targetNumber;
    const newAttemptsLeft = gameState.attemptsLeft - 1;
    let newStatus = GameStatus.PLAYING;
    let feedback: 'high' | 'low' | 'correct' = 'correct';
    let badge: Badge | undefined;

    if (isCorrect) {
      newStatus = GameStatus.WON;
      feedback = 'correct';
      const attemptsUsed = settings.maxAttempts - newAttemptsLeft;
      const candidateBadge = calculateBadge(attemptsUsed, settings.maxAttempts);
      
      // Only award badge if not already collected
      setGameState(prev => {
        const hasBadge = prev.badgeCollection.some(b => b.id === candidateBadge.id);
        badge = hasBadge ? undefined : { ...candidateBadge, timestamp: Date.now() };
        
        return {
            ...prev,
            attemptsLeft: newAttemptsLeft,
            status: newStatus,
            history: [{ value: guess, feedback, timestamp: Date.now() }, ...prev.history],
            wins: prev.wins + 1,
            round: prev.round + 1,
            earnedBadge: badge,
            badgeCollection: badge ? [...prev.badgeCollection, badge] : prev.badgeCollection
        };
      });
      setShowResultOverlay(true);

    } else if (guess > gameState.targetNumber) {
        feedback = 'high';
        if (newAttemptsLeft === 0) {
            newStatus = GameStatus.LOST;
            setGameState(prev => ({
                ...prev,
                attemptsLeft: newAttemptsLeft,
                status: newStatus,
                history: [{ value: guess, feedback, timestamp: Date.now() }, ...prev.history],
                losses: prev.losses + 1,
                round: prev.round + 1
            }));
            setShowResultOverlay(true);
        } else {
            setGameState(prev => ({
                ...prev,
                attemptsLeft: newAttemptsLeft,
                status: newStatus,
                history: [{ value: guess, feedback, timestamp: Date.now() }, ...prev.history],
            }));
        }
    } else {
        feedback = 'low';
        if (newAttemptsLeft === 0) {
             newStatus = GameStatus.LOST;
             setGameState(prev => ({
                ...prev,
                attemptsLeft: newAttemptsLeft,
                status: newStatus,
                history: [{ value: guess, feedback, timestamp: Date.now() }, ...prev.history],
                losses: prev.losses + 1,
                round: prev.round + 1
            }));
            setShowResultOverlay(true);
        } else {
             setGameState(prev => ({
                ...prev,
                attemptsLeft: newAttemptsLeft,
                status: newStatus,
                history: [{ value: guess, feedback, timestamp: Date.now() }, ...prev.history],
            }));
        }
    }
    
    setInputValue('');

    // Trigger AI Reaction
    setAiLoading(true);
    const commentary = await generateGameCommentary(
      guess,
      gameState.targetNumber,
      newAttemptsLeft,
      newStatus,
      settings.min,
      settings.max
    );
    setAICommentary(commentary);
    setAiLoading(false);
    setIsProcessing(false);
    
    // Focus logic is handled by the render state (if input is present)
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-indigo-950 flex flex-col items-center justify-start py-8 px-4 font-sans text-white relative">
      
      {/* Settings Modal */}
      {showSettings && (
        <Settings 
          currentDifficulty={settings.difficulty} 
          onSelectDifficulty={handleDifficultyChange}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Badge Case Modal */}
      <BadgeCase 
        badges={gameState.badgeCollection}
        isOpen={showBadgeCase}
        onClose={() => setShowBadgeCase(false)}
      />

      {/* Header */}
      <header className="w-full max-w-2xl flex justify-between items-center mb-8 animate-fade-in z-40">
        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-purple-400">
          GuessMaster
        </h1>
        <div className="flex items-center space-x-2">
            <button 
                onClick={() => setShowBadgeCase(true)}
                className="p-2 rounded-full hover:bg-white/10 transition-colors relative"
                title="Badge Case"
            >
                <Award className="w-6 h-6 text-yellow-400" />
                {gameState.badgeCollection.length > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 flex items-center justify-center rounded-full">
                        {gameState.badgeCollection.length}
                    </span>
                )}
            </button>
            <button 
            onClick={() => setShowSettings(true)}
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            title="Settings"
            >
            <SettingsIcon className="w-6 h-6 text-gray-400" />
            </button>
        </div>
      </header>

      {/* AI Host Area */}
      <AIHost commentary={aiCommentary} isLoading={aiLoading} />

      {/* Scoreboard */}
      <Scoreboard state={gameState} />

      {/* Main Game Area */}
      <main className="w-full max-w-lg relative z-10">
        <div className="bg-gray-800 border border-gray-700 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>

            {/* Range and Attempts Info */}
            <div className="flex justify-between items-center mb-8 text-sm font-medium text-gray-400">
                <span>Range: <span className="text-white">{settings.min} - {settings.max}</span></span>
                <span>Attempts: <span className={`${gameState.attemptsLeft <= 2 ? 'text-red-400 animate-pulse' : 'text-white'}`}>{gameState.attemptsLeft}</span>/{settings.maxAttempts}</span>
            </div>

            {/* Status Messages overlay when game ends - Dismissible */}
            {gameState.status !== GameStatus.PLAYING && showResultOverlay && (
                 <div className="absolute inset-0 bg-gray-900/95 backdrop-blur-md flex flex-col items-center justify-center z-20 animate-fade-in text-center p-6 overflow-hidden">
                    <button 
                        onClick={() => setShowResultOverlay(false)}
                        className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white transition-colors z-30"
                        title="View Board"
                    >
                        <XCircle className="w-8 h-8" />
                    </button>

                    {gameState.status === GameStatus.WON ? (
                         <div className="flex flex-col items-center relative z-10 w-full">
                             <Confetti />
                             <h2 className="text-4xl font-extrabold text-white mb-2 animate-bounce-short drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">Victory!</h2>
                             <p className="text-gray-300 mb-8">You found <span className="text-indigo-400 font-bold text-xl">{gameState.targetNumber}</span>.</p>
                             
                             {gameState.earnedBadge ? (
                                <BadgeCard badge={gameState.earnedBadge} />
                             ) : (
                                <div className="mb-8 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
                                   <p className="text-indigo-300">Great win! Check your badge case.</p>
                                </div>
                             )}
                         </div>
                    ) : (
                        <div className="flex flex-col items-center relative z-10">
                             <XCircle className="w-16 h-16 text-red-500 mb-4" />
                             <h2 className="text-3xl font-bold text-white mb-2">Game Over</h2>
                             <p className="text-gray-300 mb-6">The number was <span className="text-indigo-400 font-bold">{gameState.targetNumber}</span>.</p>
                        </div>
                    )}
                    
                    <button 
                        onClick={() => startNewGame()}
                        className="relative z-10 flex items-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-8 rounded-full transition-all transform hover:scale-105 shadow-lg ring-4 ring-indigo-500/20"
                    >
                        <RefreshCw className="w-5 h-5" />
                        <span>Play Again</span>
                    </button>
                 </div>
            )}

            {/* Input Form or Next Round Button */}
            {gameState.status === GameStatus.PLAYING ? (
                <form onSubmit={handleGuess} className="flex flex-col items-center w-full mb-8">
                    <div className="relative w-full mb-4 group">
                        <input
                            ref={inputRef}
                            type="number"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="0"
                            disabled={isProcessing}
                            className="w-full bg-gray-900 text-white text-center text-5xl font-bold py-6 rounded-2xl border-2 border-gray-700 focus:border-indigo-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 transition-all disabled:opacity-50 placeholder-gray-700"
                            autoFocus
                        />
                    </div>
                    
                    <button
                        type="submit"
                        disabled={!inputValue || isProcessing}
                        className="w-full bg-white text-gray-900 font-extrabold py-4 rounded-xl text-lg hover:bg-indigo-50 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                    >
                        GUESS
                    </button>
                </form>
            ) : (
                <div className="w-full mb-8 flex flex-col items-center justify-center py-6">
                    <p className="text-gray-400 mb-4 text-center">Round Over</p>
                     <button
                        onClick={() => startNewGame()}
                        className="w-full bg-indigo-600 text-white font-extrabold py-4 rounded-xl text-lg hover:bg-indigo-700 active:scale-95 transition-all shadow-lg flex items-center justify-center gap-2"
                    >
                        <RefreshCw className="w-6 h-6" />
                        START NEXT ROUND
                    </button>
                </div>
            )}

            {/* History Feed */}
            <div className="border-t border-gray-700 pt-4">
                <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">History</h3>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                    {gameState.history.length === 0 && (
                        <p className="text-center text-gray-600 text-sm italic py-4">Make your first guess...</p>
                    )}
                    {gameState.history.map((record, index) => (
                        <div key={record.timestamp} className="flex items-center justify-between bg-gray-900/50 p-3 rounded-lg animate-slide-up" style={{ animationDelay: `${index * 50}ms` }}>
                            <span className="text-lg font-bold text-gray-300">#{gameState.history.length - index}</span>
                            <span className="text-2xl font-mono text-white">{record.value}</span>
                            <div className="flex items-center space-x-2 w-24 justify-end">
                                {record.feedback === 'high' && (
                                    <>
                                        <span className="text-sm font-bold text-red-400">Too High</span>
                                        <ArrowDown className="w-5 h-5 text-red-400" />
                                    </>
                                )}
                                {record.feedback === 'low' && (
                                    <>
                                        <span className="text-sm font-bold text-blue-400">Too Low</span>
                                        <ArrowUp className="w-5 h-5 text-blue-400" />
                                    </>
                                )}
                                {record.feedback === 'correct' && (
                                    <>
                                        <span className="text-sm font-bold text-green-400">Match</span>
                                        <CheckCircle className="w-5 h-5 text-green-400" />
                                    </>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </main>
      
      <footer className="mt-12 text-center text-gray-600 text-sm">
        <p>Powered by React & Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;