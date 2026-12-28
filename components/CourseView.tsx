
import React, { useState, useEffect } from 'react';
import { Course, Skill, UserData } from '../types';
import SkillNode from './SkillNode';
import CastleNode from './CastleNode';
import Confetti from './Confetti';
import { SoundManager } from '../utils/sound';

interface SkillTreeViewProps {
  course: Course;
  onStartLesson: (skill: Skill, course: Course) => void;
  userData?: UserData;
  onBack: () => void;
  viewMode?: 'student' | 'admin';
  soundEnabled: boolean;
}

const SkillTreeView: React.FC<SkillTreeViewProps> = ({ course, onStartLesson, userData, onBack, viewMode = 'student', soundEnabled }) => {
  const [showConfetti, setShowConfetti] = useState(false);

  // Calculate completion status
  const completedSkills = userData?.completedSkills[course.id] || [];
  const isCourseCompleted = course.skills.length > 0 && course.skills.every(skill => completedSkills.includes(skill.id));

  useEffect(() => {
    // Only show confetti if the course is completed and we are in student mode
    if (isCourseCompleted && viewMode === 'student') {
        const storageKey = `celebrated_${course.id}`;
        // Check session storage to avoid showing it every single time they navigate back
        if (!sessionStorage.getItem(storageKey)) {
            setShowConfetti(true);
            if (soundEnabled) SoundManager.playCourseComplete();
            sessionStorage.setItem(storageKey, 'true');
            
            // Auto-hide confetti after 5 seconds
            const timer = setTimeout(() => {
                setShowConfetti(false);
            }, 5000);
            return () => clearTimeout(timer);
        }
    }
  }, [isCourseCompleted, course.id, viewMode, soundEnabled]);

  const getSkillStatus = (skillIndex: number) => {
    if (viewMode === 'admin') {
      return 'active';
    }

    if (!userData) return 'locked';
    
    // We already have completedSkills derived above, but logic requires ordered check
    const skillId = course.skills[skillIndex].id;
    
    if (completedSkills.includes(skillId)) {
      return 'completed';
    }
    if (skillIndex === 0 || completedSkills.includes(course.skills[skillIndex - 1].id)) {
      return 'active';
    }
    return 'locked';
  };

  return (
    <div className="max-w-2xl mx-auto pb-12">
       {showConfetti && <Confetti />}
       
       <button onClick={onBack} className="mb-6 text-slate-400 hover:text-green-500 font-extrabold flex items-center transition-colors uppercase tracking-wide text-sm">
        <i className="fas fa-arrow-left mr-2"></i> Back to Dashboard
      </button>

      <div className={`text-center mb-10 p-8 rounded-[2rem] ${isCourseCompleted ? 'bg-amber-100 border-2 border-amber-300 dark:bg-amber-900/40 dark:border-amber-700' : 'bg-green-500 text-white shadow-xl shadow-green-200 dark:shadow-none border-b-[6px] border-green-700'}`}>
        <h2 className={`text-3xl font-black tracking-tight ${isCourseCompleted ? 'text-amber-800 dark:text-amber-100' : 'text-white'}`}>{course.title}</h2>
        <p className={`mt-3 font-semibold text-lg ${isCourseCompleted ? 'text-amber-700 dark:text-amber-200' : 'text-green-100'}`}>{course.description}</p>
        
        {isCourseCompleted && (
            <div className="mt-6 inline-flex items-center gap-3 bg-white dark:bg-slate-800 text-amber-600 dark:text-amber-400 px-8 py-3 rounded-2xl font-black shadow-md animate-bounce">
                <i className="fas fa-trophy text-amber-500 text-2xl"></i>
                <span className="uppercase tracking-wider">Course Mastered!</span>
            </div>
        )}
      </div>

      <ol className="relative isolate flex flex-col items-center pt-4 pb-12">
        {/* Sinuous Path Background */}
        <li aria-hidden="true" className="absolute top-12 bottom-12 left-1/2 -translate-x-1/2 w-2 bg-slate-200 dark:bg-slate-700 rounded-full -z-10"></li>
        
        {course.skills.map((skill, index) => {
           const status = getSkillStatus(index);
           const isMilestone = skill.isMilestone;
           
           const NodeComponent = isMilestone ? CastleNode : SkillNode;
            
           return (
            <li key={skill.id} className={`relative w-full flex my-3 ${index % 2 === 0 ? 'justify-start' : 'justify-end'}`}>
                 <div className={`w-1/2 flex flex-col items-center px-1 ${index % 2 === 0 ? 'sm:pr-10' : 'sm:pl-10'}`}>
                    <NodeComponent
                        skill={skill}
                        status={status}
                        onStartLesson={() => onStartLesson(skill, course)}
                    />
                    <p className="text-center text-sm font-bold text-slate-800 dark:text-slate-100">{skill.title}</p>
                    <p className="mt-1 max-w-full text-center text-xs text-slate-600 dark:text-slate-300">
                        {status === 'locked' ? 'Unlock by completing ' + (course.skills[index - 1]?.title || 'the prerequisite')
                            : status === 'completed' ? 'Completed' : 'Available'}
                    </p>
                 </div>
            </li>
           )
        })}
      </ol>
    </div>
  );
};

export default SkillTreeView;
