
import React from 'react';

interface BottomNavProps {
    activeView: string;
    onNavigate: (view: string) => void;
}

const BottomNav: React.FC<BottomNavProps> = ({ activeView, onNavigate }) => {
    const navItems = [
        { view: 'learn', label: 'Learn', icon: 'fa-home' },
        { view: 'practice', label: 'Practice', icon: 'fa-terminal' },
        { view: 'games', label: 'Games', icon: 'fa-gamepad' },
        { view: 'leaderboard', label: 'Leaderboard', icon: 'fa-trophy' },
        { view: 'profile', label: 'Profile', icon: 'fa-user' },
    ];

    return (
        <nav aria-label="Learner navigation" className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-t-2 border-slate-100 dark:border-slate-800 md:hidden transition-colors duration-300">
            <div className="flex justify-around items-center py-2">
                {navItems.map(item => {
                    const isActive = activeView === item.view;
                    return (
                        <button
                            key={item.view}
                            aria-label={item.label} aria-current={isActive ? 'page' : undefined}
                            onClick={() => onNavigate(item.view)}
                            className={`flex flex-col items-center justify-center px-1 py-1.5 min-h-11 rounded-xl transition-all duration-200 min-w-[56px] ${isActive
                                ? 'text-green-500'
                                : 'text-slate-600 dark:text-slate-300 active:text-slate-700'
                                }`}
                        >
                            <div className={`relative ${isActive ? 'scale-110' : ''} transition-transform duration-200`}>
                                <i className={`fas ${item.icon} text-xl`}></i>
                                {isActive && (
                                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-500"></div>
                                )}
                            </div>
                            <span className={`text-[10px] font-bold mt-1 uppercase tracking-wider ${isActive ? 'text-green-600 dark:text-green-400' : ''}`}>
                                {item.label}
                            </span>
                        </button>
                    );
                })}
            </div>
            {/* Safe area for devices with home indicator */}
            <div className="cz-safe-bottom bg-white dark:bg-slate-900"></div>
        </nav>
    );
};

export default BottomNav;
