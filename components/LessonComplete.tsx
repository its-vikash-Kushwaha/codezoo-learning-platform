
import React, { useEffect } from 'react';
import { RatMascot } from '../constants';
import { SoundManager } from '../utils/sound';

interface LessonCompleteProps {
  score: number;
  totalQuestions: number;
  onContinue: () => void;
  soundEnabled: boolean;
}

const LessonComplete: React.FC<LessonCompleteProps> = ({ score, totalQuestions, onContinue, soundEnabled }) => {
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  
  useEffect(() => {
      if (soundEnabled && percentage >= 60) {
          SoundManager.playLessonComplete();
      }
  }, [percentage, soundEnabled]);

  // Determine emotion and message based on performance
  let emotion: 'excited' | 'happy' | 'neutral' | 'sad' = 'happy';
  let title = "Lesson Complete!";
  let message = "You're getting better every day.";
  
  if (percentage === 100) {
      emotion = 'excited';
      title = "Perfect Score!";
      message = "You are a coding wizard! 🧙‍♂️";
  } else if (percentage >= 80) {
      emotion = 'happy';
      title = "Great Job!";
      message = "You're doing amazing!";
  } else if (percentage >= 60) {
      emotion = 'happy';
      title = "Good Effort!";
      message = "Keep practicing to improve.";
  } else {
      emotion = 'sad';
      title = "Don't Give Up!";
      message = "Mistakes help you learn. Try again!";
  }

  return (
    <div className="text-center bg-white dark:bg-slate-800 p-12 rounded-[2.5rem] shadow-2xl flex flex-col items-center max-w-md mx-auto border-2 border-slate-100 dark:border-slate-700 animate-fade-in mt-10 transition-colors">
      <div className="mb-6 relative">
          <div className={`absolute inset-0 blur-2xl opacity-40 rounded-full ${percentage >= 60 ? 'bg-amber-200' : 'bg-slate-200 dark:bg-slate-700'}`}></div>
          <RatMascot className="w-48 h-48 relative z-10 animate-bounce-slow" emotion={emotion} />
      </div>
      
      <h2 className="text-4xl font-black text-slate-800 dark:text-white mb-3 tracking-tight">{title}</h2>
      <p className="text-slate-500 dark:text-slate-400 mb-10 font-bold text-lg">{message}</p>

      <div className="flex items-center justify-center gap-5 mb-10 w-full">
          <div className="flex-1 bg-green-50 dark:bg-green-900/20 px-4 py-4 rounded-3xl border-2 border-green-100 dark:border-green-800">
               <p className="text-xs text-green-400 font-black uppercase tracking-wider mb-1">Score</p>
               <p className="text-3xl font-black text-green-600 dark:text-green-400">{score} / {totalQuestions}</p>
          </div>
          <div className="flex-1 bg-emerald-50 dark:bg-emerald-900/20 px-4 py-4 rounded-3xl border-2 border-emerald-100 dark:border-emerald-800">
               <p className="text-xs text-emerald-400 font-black uppercase tracking-wider mb-1">Accuracy</p>
               <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400">{percentage}%</p>
          </div>
      </div>

      <button
        onClick={onContinue}
        className="w-full bg-green-500 hover:bg-green-400 text-white font-black py-5 px-8 rounded-2xl border-b-[6px] border-green-700 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wider text-lg shadow-xl shadow-green-200 dark:shadow-none"
      >
        Continue
      </button>
    </div>
  );
};

export default LessonComplete;
