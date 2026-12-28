
import React from 'react';
import { Course, User, UserData, Skill } from '../types';
import { ACHIEVEMENTS, RatMascot } from '../constants';

const OverallProgressCard: React.FC<{userData: UserData}> = ({ userData }) => {
    const progressPercent = Math.min(100, Math.round((userData.points / Math.max(1, userData.xpToNextLevel)) * 100));
    return (
        <div className="cz-card p-5 sm:p-6">
            <div className="flex justify-between items-center mb-6">
                <h3 className="font-bold text-xl text-slate-800 dark:text-white">Your Progress</h3>
                <span className="bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold px-4 py-1.5 rounded-full text-sm uppercase tracking-wide shadow-md shadow-green-200 dark:shadow-none">Level {userData.level}</span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-5 mb-6 border border-slate-200 dark:border-slate-600 p-1">
                <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-full rounded-full transition-all duration-500 shadow-sm" style={{width: `${progressPercent}%`}}></div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-2xl border border-slate-100 dark:border-slate-600">
                    <p className="font-black text-2xl text-green-500">{userData.points}</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">XP</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-2xl border border-slate-100 dark:border-slate-600">
                    <p className="font-black text-2xl text-orange-500">{userData.streak}</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Streak</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-2xl border border-slate-100 dark:border-slate-600">
                    <p className="font-black text-2xl text-slate-700 dark:text-slate-200">{userData.badges}</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Badges</p>
                </div>
                <div className="p-3 bg-slate-50 dark:bg-slate-700/50 rounded-2xl border border-slate-100 dark:border-slate-600">
                    <p className="font-black text-2xl text-slate-700 dark:text-slate-200">#{userData.rank}</p>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">Rank</p>
                </div>
            </div>
        </div>
    );
};

const TodaysGoalsCard: React.FC<{userData: UserData, nextSkill?: Skill}> = ({ userData, nextSkill }) => {
    const goals: { title: string, current: number, total: number }[] = [];

    // Goal 1: Complete next lesson
    if (nextSkill) {
        goals.push({
            title: `Complete: ${nextSkill.title}`,
            current: 0,
            total: 1,
        });
    } else {
         goals.push({
            title: 'Finish all courses!',
            current: 1, 
            total: 1,
        });
    }

    // Goal 2: Reach next level
    goals.push({
        title: `Reach Level ${userData.level + 1}`,
        current: userData.points,
        total: userData.xpToNextLevel,
    });

    // Goal 3: Maintain streak
    const today = new Date().toISOString().split('T')[0];
    const streakMaintained = userData.lastLogin === today;
    goals.push({
        title: `Maintain ${userData.streak}-day streak`,
        current: streakMaintained ? 1 : 0,
        total: 1
    });

    return (
        <div className="cz-card p-5 sm:p-6">
            <h3 className="font-bold text-xl text-slate-800 dark:text-white mb-6">Today's Goals</h3>
            <ul className="space-y-6">
                {goals.map(goal => (
                     <li key={goal.title}>
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-bold text-slate-700 dark:text-slate-200">{goal.title}</span>
                            <span className="text-sm font-bold text-slate-400">{goal.current}/{goal.total}</span>
                        </div>
                        <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 border border-slate-200 dark:border-slate-600">
                            <div className="bg-green-500 h-full rounded-full transition-all duration-500 shadow-sm" style={{width: `${Math.min(100, (goal.current / Math.max(1, goal.total)) * 100)}%`}}></div>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

const RecentAchievementsCard: React.FC<{userData: UserData}> = ({ userData }) => {
    const unlocked = ACHIEVEMENTS.filter(ach => userData.unlockedAchievements.includes(ach.id)).slice(-3); // Get last 3
    return (
        <div className="cz-card p-5 sm:p-6">
            <h3 className="font-bold text-xl text-slate-800 dark:text-white mb-6">Achievements</h3>
             <ul className="space-y-4">
                {unlocked.map(ach => (
                    <li key={ach.id} className="flex items-center gap-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-700/50 border border-slate-100 dark:border-slate-600">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center bg-yellow-100 text-yellow-500 border-2 border-yellow-200 dark:bg-yellow-900/30 dark:border-yellow-700`}>
                           <i className={`${ach.icon} text-xl`}></i>
                        </div>
                        <div>
                            <p className="font-bold text-slate-800 dark:text-slate-200 text-sm">{ach.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium line-clamp-1">{ach.description}</p>
                        </div>
                    </li>
                ))}
                 {unlocked.length === 0 && (
                    <div className="text-center py-8">
                        <div className="inline-block p-4 rounded-full bg-slate-50 dark:bg-slate-700 text-slate-300 dark:text-slate-500 mb-3 border-2 border-slate-100 dark:border-slate-600">
                            <i className="fas fa-trophy text-3xl"></i>
                        </div>
                        <p className="text-sm font-bold text-slate-400">Complete lessons to earn badges!</p>
                    </div>
                 )}
            </ul>
        </div>
    );
}

const CourseCard: React.FC<{course: Course, progress: number, onViewCourse: (course: Course) => void}> = ({ course, progress, onViewCourse }) => {
    
    // Default to Green for everything unless specifically requested otherwise in future.
    // We can keep slight variance based on "color" prop if we want, but map them to the new palette.
    
    const theme = {
        bg: 'bg-green-500',
        border: 'border-green-600',
        text: 'text-green-600 dark:text-green-400',
        light: 'bg-green-100 dark:bg-green-900/30',
        iconBg: 'bg-green-500'
    };

    return (
        <div className="bg-white dark:bg-slate-800 p-6 rounded-3xl border-2 border-slate-100 dark:border-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 flex flex-col hover:-translate-y-1 transition-all duration-200">
            <div className="flex items-start gap-5 mb-5">
                <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-green-100 dark:shadow-none ${theme.iconBg}`}>
                    <i className={`fas ${course.icon} text-3xl`}></i>
                </div>
                <div>
                    <h4 className="font-bold text-xl text-slate-800 dark:text-white leading-tight">{course.title}</h4>
                    <p className="text-sm font-semibold text-slate-400 dark:text-slate-400 mt-1 line-clamp-2">{course.description}</p>
                </div>
            </div>
            
            <div className="flex items-center gap-3 text-xs font-extrabold text-slate-400 dark:text-slate-500 mb-4 uppercase tracking-wider">
                <span className={`${theme.light} ${theme.text} px-3 py-1.5 rounded-lg`}>{course.difficulty}</span>
                <span><i className="fas fa-book mr-1.5"></i>{course.lessonsCount} {course.lessonsCount === 1 ? 'lesson' : 'lessons'}</span>
            </div>

            <div className="mb-6">
                <div className="flex justify-between items-center mb-1.5">
                     <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase">Progress</span>
                     <span className={`text-xs font-bold ${theme.text}`}>{progress}%</span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-3 border border-slate-200 dark:border-slate-600 p-0.5">
                    <div className={`${theme.bg} h-full rounded-full transition-all duration-500`} style={{width: `${progress}%`}}></div>
                </div>
            </div>

            <button 
                onClick={() => onViewCourse(course)} 
                className={`mt-auto w-full text-white font-extrabold py-3.5 rounded-xl border-b-[5px] active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wider text-sm shadow-lg ${theme.bg} ${theme.border}`}
            >
                {progress === 100 ? 'Review course' : progress > 0 ? 'View course' : 'Explore course'}
            </button>
        </div>
    );
}


const ContinueLearningCard: React.FC<{
    course?: Course;
    nextSkill?: Skill;
    completedCount: number;
    onStartLesson: (skill: Skill, course: Course) => void;
}> = ({ course, nextSkill, completedCount, onStartLesson }) => (
    <section className="cz-hero">
        <div className="min-w-0">
            <h2 className="text-2xl font-black sm:text-3xl">Continue learning</h2>
            {course && nextSkill ? (
                <>
                    <p className="mt-2 text-sm font-semibold text-emerald-100">{course.title} · {completedCount} of {course.skills.length} skills complete</p>
                    <p className="mt-2 text-xl font-bold">{nextSkill.lessons[0]?.title || nextSkill.title}</p>
                    <button onClick={() => onStartLesson(nextSkill, course)} className="mt-5 inline-flex min-h-11 items-center gap-3 rounded-xl bg-white px-5 py-2.5 font-bold text-emerald-900 hover:bg-emerald-50">
                        {completedCount ? 'Continue lesson' : 'Start first lesson'} <i aria-hidden="true" className="fas fa-arrow-right" />
                    </button>
                </>
            ) : <p className="mt-2 text-emerald-100">Explore the learning tracks below.</p>}
        </div>
        <RatMascot className="h-20 w-20 shrink-0 sm:h-32 sm:w-32" emotion="happy" />
    </section>
);

interface DashboardViewProps {
  user: User;
  userData: UserData;
  courses: Course[];
  onViewCourse: (course: Course) => void;
  onStartLesson: (skill: Skill, course: Course) => void;
  onNavigate: (view: string) => void;
}

const DashboardView: React.FC<DashboardViewProps> = ({ user, userData, courses, onViewCourse, onStartLesson, onNavigate }) => {
    const findNextSkill = () => {
        const inProgress = courses.filter(course => course.skills.some(skill => (userData.completedSkills[course.id] || []).includes(skill.id)));
        for (const course of [...inProgress, ...courses.filter(course => !inProgress.includes(course))]) {
            const completed = userData.completedSkills[course.id] || [];
            const nextSkill = course.skills.find(skill => !completed.includes(skill.id));
            if (nextSkill?.lessons[0]?.questions?.length) return { course, nextSkill };
        }
        return { course: undefined, nextSkill: undefined };
    }

    const { course, nextSkill } = findNextSkill();

    return (
        <div className="space-y-10 animate-fade-in pb-12">
            <div>
                <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">Welcome, {user.username}</h1>
            </div>
            <ContinueLearningCard course={course} nextSkill={nextSkill} completedCount={course ? course.skills.filter(skill => (userData.completedSkills[course.id] || []).includes(skill.id)).length : 0} onStartLesson={onStartLesson} />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <OverallProgressCard userData={userData} />
                <TodaysGoalsCard userData={userData} nextSkill={nextSkill} />
                <RecentAchievementsCard userData={userData} />
            </div>

             <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5">
                <button onClick={() => onNavigate('practice')} className="bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-green-400 hover:text-green-500 dark:hover:border-green-500 dark:hover:text-green-400 hover:-translate-y-1 p-5 rounded-3xl font-bold flex flex-col items-center justify-center gap-3 transition-all shadow-md hover:shadow-xl dark:shadow-slate-900/50 h-32 group">
                    <i className="fas fa-terminal text-3xl group-hover:scale-110 transition-transform"></i>
                    <span className="text-sm uppercase tracking-wide">Practice</span>
                </button>
                 <button onClick={() => onNavigate('visual')} className="bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-emerald-400 hover:text-emerald-500 dark:hover:border-emerald-500 dark:hover:text-emerald-400 hover:-translate-y-1 p-5 rounded-3xl font-bold flex flex-col items-center justify-center gap-3 transition-all shadow-md hover:shadow-xl dark:shadow-slate-900/50 h-32 group">
                    <i className="fas fa-puzzle-piece text-3xl group-hover:scale-110 transition-transform"></i>
                    <span className="text-sm uppercase tracking-wide">Visual coding</span>
                </button>
                 <button onClick={() => onNavigate('leaderboard')} className="bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-amber-400 hover:text-amber-500 dark:hover:border-amber-500 dark:hover:text-amber-400 hover:-translate-y-1 p-5 rounded-3xl font-bold flex flex-col items-center justify-center gap-3 transition-all shadow-md hover:shadow-xl dark:shadow-slate-900/50 h-32 group">
                    <i className="fas fa-trophy text-3xl group-hover:scale-110 transition-transform"></i>
                    <span className="text-sm uppercase tracking-wide">Leaderboard</span>
                </button>
                 <button onClick={() => onNavigate('profile')} className="bg-white dark:bg-slate-800 border-2 border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-green-400 hover:text-green-500 dark:hover:border-green-500 dark:hover:text-green-400 hover:-translate-y-1 p-5 rounded-3xl font-bold flex flex-col items-center justify-center gap-3 transition-all shadow-md hover:shadow-xl dark:shadow-slate-900/50 h-32 group">
                    <i className="fas fa-user-astronaut text-3xl group-hover:scale-110 transition-transform"></i>
                    <span className="text-sm uppercase tracking-wide">Profile</span>
                </button>
            </div>
            
            <div>
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-2xl font-black text-slate-700 dark:text-slate-200">Learning Tracks</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                       {courses.map(course => {
                           const completedCount = userData.completedSkills[course.id]?.length || 0;
                           const progress = course.skills.length > 0 ? Math.round((completedCount / course.skills.length) * 100) : 0;
                           return <CourseCard key={course.id} course={course} progress={progress} onViewCourse={onViewCourse} />
                       })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DashboardView;
