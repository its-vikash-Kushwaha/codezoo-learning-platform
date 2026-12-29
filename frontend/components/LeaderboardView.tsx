
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface LeaderboardEntry {
    id: string;
    username: string;
    points: number;
    level: number;
    streak: number;
}

interface LeaderboardViewProps {
    currentUser: User;
}

const API_URL = 'http://localhost:3001/api';

const LeaderboardView: React.FC<LeaderboardViewProps> = ({ currentUser }) => {
    const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchLeaderboard = async () => {
            setIsLoading(true);
            setError(null);
            try {
                const res = await fetch(`${API_URL}/leaderboard`);
                if (!res.ok) throw new Error('Failed to fetch leaderboard');
                const data = await res.json();
                setLeaderboard(data);
            } catch (e) {
                console.error("Failed to fetch leaderboard:", e);
                setError("Could not load leaderboard. Is the server running?");
            } finally {
                setIsLoading(false);
            }
        };
        fetchLeaderboard();
    }, []);

    const getRankDisplay = (index: number) => {
        if (index === 0) return <div className="w-10 h-10 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center"><i className="fas fa-crown text-yellow-400 text-lg"></i></div>;
        if (index === 1) return <div className="w-10 h-10 bg-slate-100 dark:bg-slate-700 rounded-xl flex items-center justify-center"><i className="fas fa-medal text-slate-400 text-lg"></i></div>;
        if (index === 2) return <div className="w-10 h-10 bg-amber-50 dark:bg-amber-900/20 rounded-xl flex items-center justify-center"><i className="fas fa-medal text-amber-600 text-lg"></i></div>;
        return <div className="w-10 h-10 bg-slate-50 dark:bg-slate-700/50 rounded-xl flex items-center justify-center font-black text-slate-400 dark:text-slate-500">{index + 1}</div>;
    };

    if (isLoading) {
        return (
            <div className="max-w-2xl mx-auto text-center py-16">
                <i className="fas fa-circle-notch fa-spin text-4xl text-green-500 mb-4"></i>
                <p className="text-slate-500 dark:text-slate-400 font-semibold">Loading leaderboard...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="max-w-2xl mx-auto text-center py-16">
                <div className="bg-rose-50 dark:bg-rose-900/20 p-6 rounded-2xl border-2 border-rose-100 dark:border-rose-800">
                    <i className="fas fa-exclamation-triangle text-3xl text-rose-400 mb-3"></i>
                    <p className="text-rose-600 dark:text-rose-400 font-semibold">{error}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto animate-fade-in">
            <div className="text-center mb-8">
                <h2 className="text-3xl font-black text-slate-800 dark:text-white tracking-tight">Leaderboard</h2>
                <p className="text-slate-400 font-semibold mt-1">See who's leading the pack!</p>
            </div>

            {/* Top 3 Podium */}
            {leaderboard.length >= 3 && (
                <div className="flex justify-center items-end gap-4 mb-10">
                    {/* 2nd Place */}
                    <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center text-2xl font-black text-slate-500 dark:text-slate-400 border-4 border-slate-300 dark:border-slate-600">
                            {leaderboard[1].username.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-bold text-sm text-slate-600 dark:text-slate-300 mt-2">{leaderboard[1].username}</p>
                        <p className="text-xs font-bold text-slate-400">{leaderboard[1].points} XP</p>
                        <div className="mt-2 bg-slate-200 dark:bg-slate-700 rounded-t-xl w-20 h-16 flex items-center justify-center">
                            <span className="text-2xl font-black text-slate-400 dark:text-slate-500">2</span>
                        </div>
                    </div>
                    {/* 1st Place */}
                    <div className="flex flex-col items-center">
                        <i className="fas fa-crown text-yellow-400 text-xl mb-1"></i>
                        <div className="w-20 h-20 bg-yellow-100 dark:bg-yellow-900/30 rounded-full flex items-center justify-center text-3xl font-black text-yellow-600 dark:text-yellow-400 border-4 border-yellow-300 dark:border-yellow-700">
                            {leaderboard[0].username.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-bold text-sm text-slate-600 dark:text-slate-300 mt-2">{leaderboard[0].username}</p>
                        <p className="text-xs font-bold text-green-500">{leaderboard[0].points} XP</p>
                        <div className="mt-2 bg-yellow-400 dark:bg-yellow-600 rounded-t-xl w-20 h-24 flex items-center justify-center">
                            <span className="text-3xl font-black text-white">1</span>
                        </div>
                    </div>
                    {/* 3rd Place */}
                    <div className="flex flex-col items-center">
                        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/20 rounded-full flex items-center justify-center text-2xl font-black text-amber-600 dark:text-amber-400 border-4 border-amber-200 dark:border-amber-800">
                            {leaderboard[2].username.charAt(0).toUpperCase()}
                        </div>
                        <p className="font-bold text-sm text-slate-600 dark:text-slate-300 mt-2">{leaderboard[2].username}</p>
                        <p className="text-xs font-bold text-slate-400">{leaderboard[2].points} XP</p>
                        <div className="mt-2 bg-amber-200 dark:bg-amber-800 rounded-t-xl w-20 h-12 flex items-center justify-center">
                            <span className="text-2xl font-black text-amber-700 dark:text-amber-300">3</span>
                        </div>
                    </div>
                </div>
            )}

            {/* Full List */}
            <div className="space-y-3 bg-white dark:bg-slate-800 p-5 rounded-3xl border-2 border-slate-100 dark:border-slate-700 shadow-lg shadow-slate-200/50 dark:shadow-slate-900/50 transition-colors">
                {leaderboard.map((user, index) => (
                    <div key={user.id} className={`flex items-center p-4 rounded-2xl transition-all duration-200 ${user.username === currentUser.username ? 'bg-green-50 border-2 border-green-300 dark:bg-green-900/20 dark:border-green-700 shadow-md' : 'bg-slate-50 dark:bg-slate-700/50 border-2 border-transparent hover:border-slate-200 dark:hover:border-slate-600'}`}>
                        {getRankDisplay(index)}
                        <div className="flex-grow ml-4">
                            <span className="font-bold text-lg text-slate-700 dark:text-slate-200">{user.username}</span>
                            {user.username === currentUser.username && <span className="ml-2 text-xs font-black text-green-500 uppercase bg-green-50 dark:bg-green-900/30 px-2 py-0.5 rounded-full">You</span>}
                        </div>
                        <div className="flex items-center gap-4">
                            <div className="text-right">
                                <span className="font-black text-green-500">{user.points}</span>
                                <span className="text-xs text-slate-400 font-bold ml-1">XP</span>
                            </div>
                            {user.streak > 0 && (
                                <div className="flex items-center gap-1 text-orange-500">
                                    <i className="fas fa-fire text-sm"></i>
                                    <span className="font-bold text-sm">{user.streak}</span>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
                {leaderboard.length === 0 && (
                    <div className="text-center py-12">
                        <i className="fas fa-trophy text-4xl text-slate-200 dark:text-slate-700 mb-4"></i>
                        <p className="text-slate-400 font-bold">No students on the leaderboard yet!</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default LeaderboardView;