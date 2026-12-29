import React from 'react';
import { Skill, SkillStatus } from '../types';

interface CastleNodeProps {
  skill: Skill;
  status: SkillStatus;
  onStartLesson: () => void;
}

const CastleNode: React.FC<CastleNodeProps> = ({ skill, status, onStartLesson }) => {
  const isLocked = status === 'locked';

  const statusConfig = {
    locked: {
      bgColor: 'bg-slate-200',
      borderColor: 'border-slate-300',
      iconColor: 'text-slate-400',
      cursor: 'cursor-not-allowed',
    },
    active: {
      bgColor: 'bg-green-600',
      borderColor: 'border-green-800',
      iconColor: 'text-white',
      cursor: 'cursor-pointer',
    },
    completed: {
      bgColor: 'bg-yellow-400',
      borderColor: 'border-yellow-600',
      iconColor: 'text-white',
      cursor: 'cursor-pointer',
    },
  };

  const config = statusConfig[status];

  return (
    <div className="relative w-36 h-36 flex justify-center items-center">
      <button
        onClick={isLocked ? undefined : onStartLesson}
        disabled={isLocked}
        className={`group relative flex flex-col items-center justify-center w-32 h-28 rounded-3xl border-b-[8px] transition-all duration-200 ${config.borderColor} ${config.bgColor} ${config.cursor} active:border-b-0 active:translate-y-1 hover:brightness-105 shadow-lg`}
        aria-label={`${skill.title}${isLocked ? ' (Locked)' : ''}`}
      >
        <div className={`flex items-center justify-center ${config.iconColor}`}>
          <i className="fas fa-chess-rook text-5xl drop-shadow-sm"></i>
        </div>
        {isLocked && (
          <div className="absolute inset-0 bg-white/40 rounded-3xl flex items-center justify-center">
            <i className="fas fa-lock text-3xl text-slate-400"></i>
          </div>
        )}
        
         <div className="absolute top-full mt-4 w-max px-4 py-2 bg-slate-800 text-white rounded-2xl text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 shadow-xl pointer-events-none">
            <h3 className="text-sm font-bold">{skill.title}</h3>
            <p className="text-xs text-slate-300 font-bold uppercase tracking-wider">Checkpoint</p>
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 rotate-45"></div>
        </div>
      </button>
    </div>
  );
};

export default CastleNode;