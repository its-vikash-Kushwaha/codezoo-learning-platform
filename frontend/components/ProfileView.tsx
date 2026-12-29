import React from 'react';
import { UserData } from '../types';
import { ACHIEVEMENTS } from '../constants';

interface ProfileViewProps {
    userData: UserData;
}

const ProfileView: React.FC<ProfileViewProps> = ({ userData }) => {
    return (
        <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-6 text-gray-800 dark:text-white">My Profile</h2>
            
            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg mb-6 border border-gray-200 dark:border-slate-700 shadow-sm transition-colors">
                <h3 className="text-xl font-bold mb-4 text-gray-700 dark:text-slate-200">Stats</h3>
                <div className="grid grid-cols-2 gap-4 text-center">
                    <div>
                        <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{userData.points}</p>
                        <p className="text-gray-500 dark:text-slate-400">Total XP</p>
                    </div>
                     <div>
                        <p className="text-3xl font-bold text-orange-500 dark:text-orange-400">{userData.streak}</p>
                        <p className="text-gray-500 dark:text-slate-400">Day Streak</p>
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800 p-6 rounded-lg border border-gray-200 dark:border-slate-700 shadow-sm transition-colors">
                <h3 className="text-xl font-bold mb-4 text-gray-700 dark:text-slate-200">Achievements</h3>
                <div className="space-y-4">
                    {ACHIEVEMENTS.map(ach => {
                        const isUnlocked = userData.unlockedAchievements.includes(ach.id);
                        return (
                            <div key={ach.id} className={`flex items-center p-4 rounded-lg transition-opacity ${isUnlocked ? 'opacity-100 bg-gray-50 dark:bg-slate-700' : 'opacity-40 bg-gray-100 dark:bg-slate-900'}`}>
                                <div className={`w-12 h-12 flex items-center justify-center rounded-full mr-4 ${isUnlocked ? 'bg-yellow-400' : 'bg-gray-300 dark:bg-slate-600'}`}>
                                    <i className={`${ach.icon} text-2xl text-white`}></i>
                                </div>
                                <div>
                                    <h4 className="font-bold text-gray-800 dark:text-white">{ach.title}</h4>
                                    <p className="text-sm text-gray-500 dark:text-slate-400">{ach.description}</p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default ProfileView;