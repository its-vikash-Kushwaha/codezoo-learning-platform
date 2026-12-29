
import React, { useState, useEffect } from 'react';
import { Course, User, UserData } from '@/types';
import AdminOverview from '@/components/admin/AdminOverview';
import AdminUserManagement from '@/components/admin/AdminUserManagement';
import AdminCourseManagement from '@/components/admin/AdminCourseManagement';
import LessonCreatorView from '@/components/admin/LessonCreatorView';
import SkillTreeView from '@/components/CourseView';

interface AdminViewProps {
    user: User;
    onLogout: () => void;
    courses: Course[];
    onAddCourse: (course: Course) => Promise<void>;
    onUpdateCourse: (course: Course) => Promise<void>;
    onDeleteCourse: (courseId: string) => Promise<void>;
    onImportLocalCourses: () => Promise<void>;
    localCourseCount: number;
    courseLoadError: string;
    users: User[];
}

type CombinedUser = User & Partial<Omit<UserData, 'userId'>>;

const API_URL = 'http://localhost:3001/api';

const AdminView: React.FC<AdminViewProps> = ({ user, onLogout, courses, onAddCourse, onUpdateCourse, onDeleteCourse, onImportLocalCourses, localCourseCount, courseLoadError, users }) => {
    const [view, setView] = useState<'dashboard' | 'lessonCreator' | 'courseViewer'>('dashboard');
    const [editingCourse, setEditingCourse] = useState<Course | null>(null);
    const [viewingCourse, setViewingCourse] = useState<Course | null>(null);
    const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'courses' | 'analytics'>('overview');
    const [combinedUsers, setCombinedUsers] = useState<CombinedUser[]>([]);

    const [isImporting, setIsImporting] = useState(false);
    const [courseMessage, setCourseMessage] = useState('');

    useEffect(() => {
        fetchCombinedUsers();
    }, [users]);

    const fetchCombinedUsers = async () => {
        try {
            const res = await fetch(`${API_URL}/users`);
            if (res.ok) {
                const data = await res.json();
                setCombinedUsers(data);
            }
        } catch (e) {
            // Fallback to basic user data
            const allUsersData: CombinedUser[] = users.map(u => {
                const userDataString = localStorage.getItem(`userData_${u.id}`);
                const userData: UserData | null = userDataString ? JSON.parse(userDataString) : null;
                return { ...u, ...userData };
            });
            setCombinedUsers(allUsersData);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        try {
            const res = await fetch(`${API_URL}/users/${userId}`, {
                method: 'DELETE',
            });
            const data = await res.json();
            if (data.success) {
                // Remove user from local state
                setCombinedUsers(prev => prev.filter(u => u.id !== userId));
            } else {
                alert(data.message || 'Failed to delete user.');
            }
        } catch (e) {
            alert('Server error. Could not delete user.');
        }
    };

    const handleNavigateToCreator = () => {
        setEditingCourse(null);
        setView('lessonCreator');
    };

    const handleEditCourse = (course: Course) => {
        setEditingCourse(course);
        setView('lessonCreator');
    }

    const handleViewCourse = (course: Course) => {
        setViewingCourse(course);
        setView('courseViewer');
    };

    const handleBackToDashboard = () => {
        setEditingCourse(null);
        setViewingCourse(null);
        setView('dashboard');
    };

    const handleSaveCourse = async (course: Course) => {
        await (editingCourse ? onUpdateCourse(course) : onAddCourse(course));
        handleBackToDashboard();
    };

    const handleImportCourses = async () => {
        setIsImporting(true);
        setCourseMessage('');
        try {
            await onImportLocalCourses();
            setCourseMessage('Courses imported and available to learners.');
        } catch (error) {
            setCourseMessage(error instanceof Error ? error.message : 'Course import failed.');
        } finally {
            setIsImporting(false);
        }
    };

    const handleDeleteCourse = async (courseId: string) => {
        setCourseMessage('');
        try {
            await onDeleteCourse(courseId);
        } catch (error) {
            setCourseMessage(error instanceof Error ? error.message : 'Could not delete the course.');
        }
    };

    const TabButton: React.FC<{ tabName: typeof activeTab, label: string, icon: string }> = ({ tabName, label, icon }) => (
        <button
            onClick={() => setActiveTab(tabName)}
            className={`px-4 py-2 font-semibold rounded-md transition-colors text-sm flex items-center gap-2 ${activeTab === tabName ? 'bg-gray-100 text-gray-900' : 'text-gray-500 hover:text-gray-900'}`}
        >
            <i className={`fas ${icon}`}></i>
            {label}
        </button>
    );

    const renderDashboardContent = () => {
        switch (activeTab) {
            case 'overview':
                return <AdminOverview onNavigateToCreator={handleNavigateToCreator} users={combinedUsers} courses={courses} onNavigateToTab={setActiveTab} />;
            case 'users':
                return <AdminUserManagement courses={courses} users={combinedUsers} onDeleteUser={handleDeleteUser} />;
            case 'courses':
                return (
                    <AdminCourseManagement
                        courses={courses}
                        onNavigateToCreator={handleNavigateToCreator}
                        onEditCourse={handleEditCourse}
                        onDeleteCourse={handleDeleteCourse}
                        onViewCourse={handleViewCourse}
                    />
                );
            case 'analytics':
                return (
                    <div className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><i className="fas fa-users text-blue-500"></i> User Growth</h3>
                                <div className="text-center py-8">
                                    <p className="text-4xl font-black text-gray-800">{combinedUsers.length}</p>
                                    <p className="text-sm text-gray-500 mt-1">Total registered users</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3 text-center">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="font-bold text-gray-700">{combinedUsers.filter(u => !u.isAdmin).length}</p>
                                        <p className="text-xs text-gray-500">Students</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="font-bold text-gray-700">{combinedUsers.filter(u => u.isAdmin).length}</p>
                                        <p className="text-xs text-gray-500">Admins</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                                <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><i className="fas fa-chart-bar text-green-500"></i> Engagement Stats</h3>
                                <div className="space-y-4 mt-4">
                                    {(() => {
                                        const students = combinedUsers.filter(u => !u.isAdmin);
                                        const avgXP = students.length > 0 ? Math.round(students.reduce((sum, u) => sum + (u.points || 0), 0) / students.length) : 0;
                                        const avgLevel = students.length > 0 ? (students.reduce((sum, u) => sum + (u.level || 1), 0) / students.length).toFixed(1) : '0';
                                        const avgStreak = students.length > 0 ? (students.reduce((sum, u) => sum + (u.streak || 0), 0) / students.length).toFixed(1) : '0';
                                        return (
                                            <>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600 font-medium">Avg. XP per student</span>
                                                    <span className="font-bold text-gray-800">{avgXP}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600 font-medium">Avg. Level</span>
                                                    <span className="font-bold text-gray-800">{avgLevel}</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600 font-medium">Avg. Streak</span>
                                                    <span className="font-bold text-gray-800">{avgStreak} days</span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-gray-600 font-medium">Total Courses</span>
                                                    <span className="font-bold text-gray-800">{courses.length}</span>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>
                        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                            <h3 className="font-bold text-gray-800 mb-4 flex items-center gap-2"><i className="fas fa-trophy text-yellow-500"></i> Top Performers</h3>
                            <div className="divide-y divide-gray-100">
                                {combinedUsers
                                    .filter(u => !u.isAdmin)
                                    .sort((a, b) => (b.points || 0) - (a.points || 0))
                                    .slice(0, 5)
                                    .map((u, idx) => (
                                        <div key={u.id} className="flex items-center gap-4 py-3">
                                            <span className="w-8 text-center font-bold text-gray-400">{idx + 1}</span>
                                            <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500 text-xs">
                                                {u.username.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-800">{u.username}</p>
                                                <p className="text-xs text-gray-400">Level {u.level || 1}</p>
                                            </div>
                                            <span className="font-bold text-green-600">{u.points || 0} XP</span>
                                        </div>
                                    ))
                                }
                                {combinedUsers.filter(u => !u.isAdmin).length === 0 && (
                                    <p className="text-gray-400 text-sm text-center py-6">No students yet.</p>
                                )}
                            </div>
                        </div>
                    </div>
                );
            default:
                return <AdminOverview onNavigateToCreator={handleNavigateToCreator} users={combinedUsers} courses={courses} onNavigateToTab={setActiveTab} />;
        }
    };

    if (view === 'lessonCreator') {
        return <LessonCreatorView onSaveCourse={handleSaveCourse} onBack={handleBackToDashboard} initialCourse={editingCourse || undefined} />;
    }

    const renderContent = () => {
        if (view === 'courseViewer' && viewingCourse) {
            return (
                <SkillTreeView
                    course={viewingCourse}
                    onStartLesson={() => alert("Admin preview: Lessons cannot be started from this view.")}
                    onBack={handleBackToDashboard}
                    viewMode="admin"
                    soundEnabled={false}
                />
            )
        }

        // Default: Dashboard view
        return (
            <>
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl font-bold">Admin Dashboard</h2>
                        <p className="text-gray-500">Welcome back, {user.username}.</p>
                    </div>
                </div>

                {localCourseCount > 0 && (
                    <div className="mb-4 flex flex-wrap items-center gap-3">
                        <span>{localCourseCount} browser-saved {localCourseCount === 1 ? 'course' : 'courses'}</span>
                        <button type="button" onClick={handleImportCourses} disabled={isImporting} className="rounded-lg bg-gray-800 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
                            {isImporting ? 'Importing…' : 'Import browser-saved courses'}
                        </button>
                    </div>
                )}
                {(courseMessage || courseLoadError) && <p role="status" className="mb-4 text-sm">{courseMessage || courseLoadError}</p>}

                <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
                    <div className="p-4 border-b border-gray-200">
                        <nav className="flex space-x-2">
                            <TabButton tabName="overview" label="Overview" icon="fa-th-large" />
                            <TabButton tabName="users" label="Users" icon="fa-users" />
                            <TabButton tabName="courses" label="Courses" icon="fa-book-open" />
                            <TabButton tabName="analytics" label="Analytics" icon="fa-chart-line" />
                        </nav>
                    </div>
                    <div className="p-6">
                        {renderDashboardContent()}
                    </div>
                </div>
            </>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 text-gray-800 font-sans">
            <header className="bg-white border-b border-gray-200">
                <div className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <i className="fas fa-paw text-2xl text-green-500"></i>
                        <h1 className="text-xl font-bold text-gray-800">CodeZoo <span className="text-xs bg-gray-800 text-white px-2 py-0.5 rounded-full ml-1 font-semibold">Admin</span></h1>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="font-semibold text-sm hidden sm:block">{user.username}</span>
                        <button onClick={onLogout} className="text-sm font-semibold text-gray-600 hover:text-red-600 flex items-center gap-2 transition-colors">
                            <i className="fas fa-sign-out-alt"></i> Logout
                        </button>
                    </div>
                </div>
            </header>

            <main className="max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {renderContent()}
            </main>
        </div>
    );
};

export default AdminView;