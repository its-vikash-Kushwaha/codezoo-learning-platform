import React from 'react';
import { Skill, SkillStatus } from '../types';

interface SkillNodeProps {
  skill: Skill;
  status: SkillStatus;
  onStartLesson: () => void;
}

const SkillNode: React.FC<SkillNodeProps> = ({ skill, status, onStartLesson }) => {
  const isLocked = status === 'locked';
  
  const Icon = skill.icon || (() => <i className="fas fa-code w-8 h-8"></i>);

  const statusConfig = {
    locked: {
      bgColor: 'bg-slate-200 dark:bg-slate-700',
      textColor: 'text-slate-400 dark:text-slate-500',
      borderColor: 'border-slate-300 dark:border-slate-600',
      iconColor: 'text-slate-400 dark:text-slate-500',
      cursor: 'cursor-not-allowed',
      transform: '',
      ring: '',
    },
    active: {
      bgColor: 'bg-green-500',
      textColor: 'text-white',
      borderColor: 'border-green-700',
      iconColor: 'text-white',
      cursor: 'cursor-pointer',
      transform: 'active:translate-y-1 active:border-b-0 hover:brightness-110',
      ring: 'ring-8 ring-green-100 dark:ring-green-900/30',
    },
    completed: {
      bgColor: 'bg-yellow-400',
      textColor: 'text-white',
      borderColor: 'border-yellow-600',
      iconColor: 'text-white',
      cursor: 'cursor-pointer',
      transform: 'active:translate-y-1 active:border-b-0 hover:brightness-105',
      ring: '',
    },
  };

  const config = statusConfig[status];
  
  return (
    <div className="relative w-28 h-28 flex justify-center items-center">
      <button
        onClick={isLocked ? undefined : onStartLesson}
        disabled={isLocked}
        className={`group relative flex items-center justify-center w-24 h-24 rounded-full border-b-[8px] transition-all duration-200 ${config.borderColor} ${config.bgColor} ${config.cursor} ${config.transform} ${config.ring}`}
        aria-label={`${skill.title}${isLocked ? ' (Locked)' : ''}`}
      >
        <div className={`flex items-center justify-center ${config.iconColor}`}>
            <Icon className="w-10 h-10"/>
        </div>
        {isLocked && (
           <div className="absolute inset-0 bg-slate-200/50 dark:bg-slate-800/50 rounded-full flex items-center justify-center">
              <i className="fas fa-lock text-2xl text-slate-400 dark:text-slate-500"></i>
           </div>
        )}
        
        {/* Tooltip */}
        <div className="absolute top-full mt-4 w-max px-4 py-3 bg-slate-800 dark:bg-slate-700 text-white rounded-2xl text-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-20 shadow-xl pointer-events-none">
            <h3 className="text-sm font-bold">{skill.title}</h3>
            <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-slate-800 dark:bg-slate-700 rotate-45"></div>
        </div>
        
        {/* Crown for completed */}
        {status === 'completed' && (
            <div className="absolute -top-2 -right-2 bg-white dark:bg-slate-800 rounded-full w-9 h-9 flex items-center justify-center shadow-md border-2 border-yellow-100 dark:border-yellow-800 animate-bounce-slow">
                <i className="fas fa-crown text-yellow-500 text-base"></i>
            </div>
        )}
      </button>
    </div>
  );
};

export default SkillNode;