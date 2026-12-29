
import React, { useRef, useState } from 'react';
import { RatMascot } from '../constants';

type AuthField = 'firstName' | 'lastName' | 'email' | 'mobile' | 'gender' | 'username' | 'password' | 'confirmPassword';
type AuthFieldErrors = Partial<Record<AuthField, string>>;

interface LoginViewProps {
    onLogin: (user: string, pass: string) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string };
    onRegister: (user: string, pass: string, details?: any) => Promise<{ success: boolean; message: string }> | { success: boolean; message: string };
    onGoogleLogin: () => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin, onRegister, onGoogleLogin }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<AuthFieldErrors>({});
    const submitting = useRef(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    // New Registration Fields
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [mobile, setMobile] = useState('');
    const [gender, setGender] = useState('Select Gender');
    const [confirmPassword, setConfirmPassword] = useState('');

    const fieldProps = (field: AuthField) => ({
        name: field,
        required: true,
        'aria-invalid': fieldErrors[field] ? true : undefined,
        'aria-describedby': fieldErrors[field] ? `auth-${field}-error` : undefined,
        onInput: () => {
            setFieldErrors(previous => ({ ...previous, [field]: undefined }));
            setError('');
        },
    });

    const fieldMessage = (field: AuthField) => fieldErrors[field] && (
        <p id={`auth-${field}-error`} className="mt-1.5 text-sm font-medium text-rose-700 dark:text-rose-300">
            {fieldErrors[field]}
        </p>
    );

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting.current) return;
        setError('');

        const fields: AuthFieldErrors = {};
        const form = event.currentTarget;
        if (!isLoginView) {
            const emailField = form.elements.namedItem('email') as HTMLInputElement | null;
            if (!firstName.trim()) fields.firstName = 'Enter your first name.';
            if (!lastName.trim()) fields.lastName = 'Enter your last name.';
            if (!email || emailField?.validity.typeMismatch) fields.email = 'Enter a valid email address.';
            if (!mobile.trim()) fields.mobile = 'Enter your mobile number.';
            if (gender === 'Select Gender') fields.gender = 'Choose an option.';
        }
        if (!username.trim()) fields.username = 'Enter your username.';
        if (!password) fields.password = 'Enter your password.';
        else if (!isLoginView && password.length < 4) fields.password = 'Use at least 4 characters.';
        if (!isLoginView && (!confirmPassword || password !== confirmPassword)) {
            fields.confirmPassword = 'Re-enter the same password.';
        }
        setFieldErrors(fields);
        const firstInvalid = Object.keys(fields)[0];
        if (firstInvalid) {
            const field = form.elements.namedItem(firstInvalid);
            if (field instanceof HTMLElement) field.focus();
            return;
        }

        submitting.current = true;
        setIsSubmitting(true);
        try {
            const result = isLoginView
                ? await onLogin(username.trim(), password)
                : await onRegister(username.trim(), password, { firstName, lastName, email, mobile, gender });
            if (!result.success) setError(result.message);
        } catch {
            setError('Couldn’t reach CodeZoo. Try again.');
        } finally {
            submitting.current = false;
            setIsSubmitting(false);
        }
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError('');
        setFieldErrors({});
        setShowPassword(false);
        // Reset fields
        setUsername('');
        setPassword('');
        setConfirmPassword('');
        setFirstName('');
        setLastName('');
        setEmail('');
        setMobile('');
        setGender('Select Gender');
    }

    return (
        <div className="cz-auth-shell">
            <div className={`w-full ${isLoginView ? 'max-w-md' : 'max-w-2xl'} transition-all duration-300`}>
                <div className="flex flex-col items-center mb-6">
                    <RatMascot className="w-20 h-20 mb-2" emotion="happy" />
                    <h1 className="text-3xl font-black text-emerald-900 dark:text-emerald-300 text-center tracking-tight">
                        CodeZoo
                    </h1>
                </div>

                <div className="cz-card p-5 sm:p-8">
                    <h2 className="text-3xl font-bold text-center text-slate-800 dark:text-white mb-6">{isLoginView ? 'Welcome back' : 'Create your account'}</h2>

                    <form noValidate onSubmit={handleSubmit} aria-busy={isSubmitting} className="space-y-4">

                        {!isLoginView && (
                            <>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="auth-firstName" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">First Name</label>
                                        <input
                                            type="text"
                                            placeholder="John"
                                            id="auth-firstName" {...fieldProps('firstName')} autoComplete="given-name" value={firstName}
                                            onChange={(e) => setFirstName(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                        />
                                            {fieldMessage('firstName')}
                                    </div>
                                    <div>
                                        <label htmlFor="auth-lastName" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Last Name</label>
                                        <input
                                            type="text"
                                            placeholder="Doe"
                                            id="auth-lastName" {...fieldProps('lastName')} autoComplete="family-name" value={lastName}
                                            onChange={(e) => setLastName(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                        />
                                            {fieldMessage('lastName')}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="auth-email" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Email</label>
                                        <input
                                            type="email"
                                            placeholder="john@example.com"
                                            id="auth-email" {...fieldProps('email')} autoComplete="email" value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                        />
                                            {fieldMessage('email')}
                                    </div>
                                    <div>
                                        <label htmlFor="auth-mobile" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Mobile</label>
                                        <input
                                            type="tel"
                                            placeholder="123-456-7890"
                                            id="auth-mobile" {...fieldProps('mobile')} autoComplete="tel" value={mobile}
                                            onChange={(e) => setMobile(e.target.value)}
                                            className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                        />
                                            {fieldMessage('mobile')}
                                    </div>
                                </div>

                                <div>
                                    <label htmlFor="auth-gender" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Gender</label>
                                    <select
                                        id="auth-gender" {...fieldProps('gender')} autoComplete="sex" value={gender}
                                        onChange={(e) => setGender(e.target.value)}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                    >
                                        <option disabled>Select Gender</option>
                                        <option>Male</option>
                                        <option>Female</option>
                                        <option>Non-binary</option>
                                        <option>Prefer not to say</option>
                                    </select>
                                        {fieldMessage('gender')}
                                </div>
                            </>
                        )}

                        <div>
                            <label htmlFor="auth-username" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Username</label>
                            <input
                                type="text"
                                placeholder="Choose a username"
                                id="auth-username" {...fieldProps('username')} autoComplete="username" value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                            />
                                {fieldMessage('username')}
                        </div>

                        <div className={!isLoginView ? "grid grid-cols-1 md:grid-cols-2 gap-4" : ""}>
                            <div>
                                <label htmlFor="auth-password" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Password</label>
                                <input
                                    type={showPassword ? 'text' : 'password'}
                                    placeholder="Enter password"
                                    id="auth-password" {...fieldProps('password')} autoComplete={isLoginView ? 'current-password' : 'new-password'} value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                />
                                    {fieldMessage('password')}
                            </div>

                            {!isLoginView && (
                                <div>
                                    <label htmlFor="auth-confirmPassword" className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase mb-1 ml-1">Confirm Password</label>
                                    <input
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="Confirm password"
                                        id="auth-confirmPassword" {...fieldProps('confirmPassword')} autoComplete="new-password" value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-700 border-2 border-slate-200 dark:border-slate-600 rounded-xl text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-0 focus:border-green-500 focus:bg-white dark:focus:bg-slate-600 transition-all font-semibold"
                                    />
                                        {fieldMessage('confirmPassword')}
                                </div>
                            )}
                        </div>

                        <button type="button" aria-pressed={showPassword} className="text-sm font-semibold text-emerald-800 dark:text-emerald-300" onClick={() => setShowPassword(value => !value)}>
                            {showPassword ? 'Hide password' : 'Show password'}
                        </button>

                        {error && <div role="alert" className="bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-300 p-3 rounded-xl text-sm font-bold flex items-center gap-2 border border-rose-200 dark:border-rose-800"><i className="fas fa-exclamation-circle"></i>{error}</div>}

                        <button
                            type="submit"
                            disabled={isSubmitting} className="cz-primary w-full"
                        >
                            {isSubmitting ? (isLoginView ? 'Logging in…' : 'Creating account…') : isLoginView ? 'Log in' : 'Create account'}
                        </button>
                    </form>

                    {/* ── Google OAuth Button ── */}
                    <div className="mt-6 flex items-center gap-3">
                        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">or</span>
                        <div className="flex-1 h-px bg-slate-200 dark:bg-slate-700" />
                    </div>
                    <button
                        type="button"
                        onClick={onGoogleLogin}
                        disabled={isSubmitting}
                        className="w-full flex items-center justify-center gap-3 bg-white dark:bg-slate-700 hover:bg-slate-50 dark:hover:bg-slate-600 text-slate-700 dark:text-white font-bold py-3 px-4 rounded-xl border-2 border-slate-200 dark:border-slate-600 hover:border-slate-300 dark:hover:border-slate-500 shadow-sm transition-all mt-4"
                    >
                        {/* Google logo SVG */}
                        <svg className="w-5 h-5" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05" />
                            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
                        </svg>
                        Continue with Google
                    </button>

                    <div className="mt-6 text-center border-t border-slate-100 dark:border-slate-700 pt-6">
                        <p className="text-slate-400 font-medium">
                            {isLoginView ? "Don't have an account?" : 'Already have an account?'}
                        </p>
                        <button
                            onClick={toggleView}
                            disabled={isSubmitting}
                            className="font-bold text-green-500 hover:text-green-400 mt-2 uppercase tracking-wide text-sm"
                        >
                            {isLoginView ? 'Create Account' : 'Log In'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginView;