
import React, { useState } from 'react';
import { RatMascot } from '../constants';
import { PendingGoogleUser } from '../hooks/useAuth';

interface CompleteProfileViewProps {
    pendingUser: PendingGoogleUser;
    onComplete: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
    onCancel: () => void;
}

const CompleteProfileView: React.FC<CompleteProfileViewProps> = ({ pendingUser, onComplete, onCancel }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!username.trim()) {
            setError('Please choose a username.');
            return;
        }
        if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
            setError('Username must be 3–20 characters and can only contain letters, numbers, and underscores.');
            return;
        }
        if (!password) {
            setError('Please set a password.');
            return;
        }
        if (password.length < 4) {
            setError('Password must be at least 4 characters.');
            return;
        }
        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        const result = await onComplete(username, password);
        setLoading(false);

        if (!result.success) {
            setError(result.message);
        }
    };

    return (
        <div className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-green-400 via-emerald-500 to-teal-600 p-4 overflow-y-auto py-10">
            <div className="w-full max-w-md">
                {/* Logo */}
                <div className="flex flex-col items-center mb-6">
                    <RatMascot className="w-24 h-24 mb-2 drop-shadow-lg" emotion="happy" />
                    <h1 className="text-4xl font-black text-white text-center flex items-center justify-center gap-3 drop-shadow-lg tracking-tighter transform -rotate-2">
                        CodeZoo
                    </h1>
                </div>

                {/* Card */}
                <div className="bg-white dark:bg-slate-800 p-8 rounded-[2rem] shadow-2xl border-b-8 border-green-800/20 transition-colors">

                    {/* Google badge */}
                    <div className="flex items-center justify-center gap-3 mb-5 bg-slate-50 dark:bg-slate-700 rounded-2xl p-3 border border-slate-200 dark:border-slate-600">
                        <svg className="w-6 h-6 flex-shrink-0" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        <div className="text-left">
                            <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Signed in with Google as</p>
                            <p className="text-sm font-bold text-slate-700 dark:text-white truncate">{pendingUser.firstName} {pendingUser.lastName} · {pendingUser.email}</p>
                        </div>
                    </div>

                    <h2 className="text-2xl font-bold text-center text-slate-800 dark:text-white mb-1">Almost there! 🎉</h2>
                    <p className="text-center text-slate-500 dark:text-slate-400 text-sm mb-6">
                        Choose a username and set a password to complete your CodeZoo account.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Username */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">
                                Username
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold text-sm">@</span>
                                <input
                                    id="google-complete-username"
                                    type="text"
                                    placeholder="e.g. cool_coder99"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    maxLength={20}
                                    autoFocus
                                    className="w-full pl-8 pr-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                />
                            </div>
                            <p className="text-xs text-slate-400 mt-1 ml-1">3–20 characters · letters, numbers, underscores only</p>
                        </div>

                        {/* Password */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">
                                Password
                            </label>
                            <div className="relative">
                                <input
                                    id="google-complete-password"
                                    type={showPass ? 'text' : 'password'}
                                    placeholder="Choose a strong password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 pr-12 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPass(!showPass)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                                    tabIndex={-1}
                                >
                                    <i className={`fas ${showPass ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div>
                            <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">
                                Confirm Password
                            </label>
                            <input
                                id="google-complete-confirm-password"
                                type={showPass ? 'text' : 'password'}
                                placeholder="Re-enter your password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                            />
                        </div>

                        {/* Password strength hint */}
                        {password.length > 0 && (
                            <div className="flex gap-1.5 items-center">
                                {[1, 2, 3, 4].map((bar) => (
                                    <div
                                        key={bar}
                                        className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${password.length >= bar * 3
                                                ? password.length >= 10
                                                    ? 'bg-green-500'
                                                    : password.length >= 7
                                                        ? 'bg-yellow-400'
                                                        : 'bg-orange-400'
                                                : 'bg-slate-200 dark:bg-slate-600'
                                            }`}
                                    />
                                ))}
                                <span className="text-xs font-bold text-slate-400 ml-1 w-12">
                                    {password.length >= 10 ? 'Strong' : password.length >= 7 ? 'Good' : password.length >= 4 ? 'Weak' : 'Too short'}
                                </span>
                            </div>
                        )}

                        {/* Error */}
                        {error && (
                            <div className="bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 p-3 rounded-xl text-sm font-bold flex items-center gap-2 border border-rose-200 dark:border-rose-800">
                                <i className="fas fa-exclamation-circle"></i>
                                {error}
                            </div>
                        )}

                        {/* Submit */}
                        <button
                            id="google-complete-submit"
                            type="submit"
                            disabled={loading}
                            className="w-full bg-green-500 hover:bg-green-400 disabled:bg-green-300 disabled:cursor-not-allowed text-white font-extrabold py-4 rounded-xl border-b-[6px] border-green-700 active:border-b-0 active:translate-y-1 transition-all uppercase tracking-wider text-lg mt-4 shadow-lg shadow-green-200 dark:shadow-none flex items-center justify-center gap-2"
                        >
                            {loading ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i>
                                    Creating Account…
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-rocket"></i>
                                    Launch into CodeZoo!
                                </>
                            )}
                        </button>
                    </form>

                    {/* Cancel */}
                    <div className="mt-5 text-center border-t border-slate-100 dark:border-slate-700 pt-5">
                        <p className="text-slate-400 text-sm font-medium mb-2">Changed your mind?</p>
                        <button
                            onClick={onCancel}
                            className="font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-sm uppercase tracking-wide transition-colors"
                        >
                            ← Back to Login
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default CompleteProfileView;
