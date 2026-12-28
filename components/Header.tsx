
import React, { useState, useRef, useEffect } from 'react';
import { User } from '../types';

interface HeaderProps {
    user: User;
    onLogout: () => void;
    onNavigate: (view: string) => void;
    activeView: string;
    darkMode: boolean;
    toggleDarkMode: () => void;
    soundEnabled: boolean;
    toggleSound: () => void;
}

const NavLink: React.FC<{ label: string, view: string, activeView: string, onNavigate: (view: string) => void }> = ({ label, view, activeView, onNavigate }) => {
    const isActive = activeView === view;
    return (
        <button
            onClick={() => onNavigate(view)}
            aria-current={isActive ? 'page' : undefined}
            className={`px-5 py-2.5 rounded-xl text-sm font-extrabold transition-all uppercase tracking-wide ${isActive ? 'bg-green-100 text-green-600 border-2 border-green-200 dark:bg-green-900/30 dark:border-green-800 dark:text-green-400' : 'text-slate-400 hover:bg-slate-50 hover:text-slate-600 border-2 border-transparent dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200'}`}
        >
            {label}
        </button>
    );
};


const Header: React.FC<HeaderProps> = ({ user, onLogout, onNavigate, activeView, darkMode, toggleDarkMode, soundEnabled, toggleSound }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleNavigation = (view: string) => {
        onNavigate(view);
        setIsMenuOpen(false);
    };

    const handleLogout = () => {
        onLogout();
        setIsMenuOpen(false);
    }

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white dark:bg-slate-900 border-b-2 border-slate-200 dark:border-slate-800 transition-colors duration-300">
            <div className="max-w-6xl mx-auto flex h-20 items-center justify-between gap-2 px-4">
                <div className="flex items-center gap-8">
                    <button type="button" aria-label="CodeZoo home" className="text-2xl font-black text-green-500 flex items-center gap-2 tracking-tight cursor-pointer hover:text-green-400 transition-colors" onClick={() => onNavigate('learn')}>
                        <i className="fas fa-paw"></i>CodeZoo
                    </button>
                    <nav aria-label="Learner navigation" className="hidden md:flex items-center gap-2">
                        <NavLink label="Learn" view="learn" activeView={activeView} onNavigate={onNavigate} />
                        <NavLink label="Practice" view="practice" activeView={activeView === 'visual' ? 'practice' : activeView} onNavigate={onNavigate} />
                        <NavLink label="Games" view="games" activeView={activeView} onNavigate={onNavigate} />
                        <NavLink label="Leaderboard" view="leaderboard" activeView={activeView} onNavigate={onNavigate} />
                    </nav>
                </div>
                <div className="flex items-center space-x-4 text-sm">
                    <div className="relative" ref={menuRef}>
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            aria-expanded={isMenuOpen}
                            aria-label="Account menu"
                            className="flex items-center gap-3 px-2 py-1 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                        >
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center text-green-600 dark:text-green-400 font-bold border-2 border-green-200 dark:border-green-800">
                                {user.username.charAt(0).toUpperCase()}
                            </div>
                            <i className={`fas fa-chevron-down text-slate-300 transition-transform ${isMenuOpen ? 'rotate-180' : ''}`}></i>
                        </button>

                        <div className={`absolute right-0 mt-3 w-60 bg-white dark:bg-slate-800 rounded-2xl shadow-2xl border-2 border-slate-100 dark:border-slate-700 py-3 transform origin-top-right transition-all duration-200 ${isMenuOpen ? 'opacity-100 visible scale-100' : 'opacity-0 invisible scale-95'}`}>
                            <div className="px-5 py-3 border-b border-slate-50 dark:border-slate-700 mb-2">
                                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Signed in as</p>
                                <p className="font-bold text-slate-800 dark:text-white truncate text-lg">{user.username}</p>
                            </div>

                            <button onClick={() => handleNavigation('profile')} className="w-full text-left px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-3">
                                <i className="fas fa-user-circle text-lg text-slate-400"></i> Profile
                            </button>

                            {/* Sound Effects Toggle Option */}
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleSound();
                                }}
                                className="w-full px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between cursor-pointer group"
                            >
                                <div className="flex items-center gap-3">
                                    <i className={`${soundEnabled ? 'fas fa-volume-up' : 'fas fa-volume-mute'} text-lg text-slate-400 group-hover:text-green-500 transition-colors w-[18px]`}></i>
                                    <span>Sound Effects</span>
                                </div>
                                <div className={`relative w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${soundEnabled ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-600'}`}>
                                    <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow transition-transform duration-200 ease-in-out ${soundEnabled ? 'translate-x-5' : 'translate-x-0'}`}></div>
                                </div>
                            </div>

                            {/* Dark Mode Toggle Option */}
                            <div
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleDarkMode();
                                }}
                                className="w-full px-5 py-3 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-between cursor-pointer group"
                            >
                                <div className="flex items-center gap-3">
                                    <i className={`${darkMode ? 'fas' : 'far'} fa-moon text-lg text-slate-400 group-hover:text-green-500 transition-colors w-[18px]`}></i>
                                    <span>Dark Mode</span>
                                </div>
                                <div className={`relative w-11 h-6 rounded-full transition-colors duration-200 ease-in-out ${darkMode ? 'bg-green-500' : 'bg-slate-200 dark:bg-slate-600'}`}>
                                    <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full shadow transition-transform duration-200 ease-in-out ${darkMode ? 'translate-x-5' : 'translate-x-0'}`}></div>
                                </div>
                            </div>

                            <button onClick={handleLogout} className="w-full text-left px-5 py-3 text-sm font-bold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 flex items-center gap-3">
                                <i className="fas fa-sign-out-alt text-lg"></i> Logout
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    );
}

export default Header;