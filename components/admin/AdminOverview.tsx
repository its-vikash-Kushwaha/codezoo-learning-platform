
import React, { useMemo } from 'react';
import { User, Course, UserData } from '../../types';

// Define a type that combines User and UserData fields
type UserWithData = User & Partial<UserData>;

interface AdminOverviewProps {
    onNavigateToCreator: () => void;
    users: UserWithData[];
    courses: Course[];
    onNavigateToTab: (tab: 'overview' | 'users' | 'courses' | 'analytics') => void;
}

const StatCard: React.FC<{title: string, value: string, change: string, icon: string, color: string}> = ({ title, value, change, icon, color }) => (
    <div className="bg-white p-5 rounded-lg border border-gray-200 flex items-center justify-between shadow-sm">
        <div>
            <p className="text-sm text-gray-500 font-medium">{title}</p>
            <p className="text-2xl font-bold text-gray-800 mt-1">{value}</p>
            {change && <p className="text-xs text-gray-400 mt-1">{change}</p>}
        </div>
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${color}`}>
            <i className={`fas ${icon} text-white text-lg`}></i>
        </div>
    </div>
);

const QuickActionButton: React.FC<{label: string, icon: string, primary?: boolean, onClick?: () => void}> = ({ label, icon, primary, onClick }) => (
     <button onClick={onClick} className={`p-6 rounded-lg border flex flex-col items-center justify-center gap-3 font-semibold transition-all hover:-translate-y-1 shadow-sm ${primary ? 'bg-gray-800 text-white hover:bg-gray-900 border-gray-800' : 'bg-white hover:bg-gray-50 border-gray-200 text-gray-700'}`}>
        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${primary ? 'bg-gray-700' : 'bg-gray-100'}`}>
            <i className={`fas ${icon} ${primary ? 'text-white' : 'text-gray-600'}`}></i>
        </div>
        <span>{label}</span>
    </button>
);


const AdminOverview: React.FC<AdminOverviewProps> = ({ onNavigateToCreator, users, courses, onNavigateToTab }) => {
    const totalUsers = users.length;
    const totalCourses = courses.length;

    // Calculate Active Users (Login in last 30 days)
    const activeUsers = useMemo(() => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        return users.filter(u => {
            if (!u.lastLogin) return false;
            return new Date(u.lastLogin) >= thirtyDaysAgo;
        }).length;
    }, [users]);

    // Calculate Average Progress per Course
    const courseStats = useMemo(() => {
        return courses.map(course => {
            const totalSkills = course.skills.length;
            if (totalSkills === 0) return { title: course.title, avgProgress: 0, completedCount: 0 };

            let totalProgressPercent = 0;
            let studentCount = 0;
            let fullCompletions = 0;

            users.forEach(u => {
                if (u.isAdmin) return; // Exclude admins from stats
                studentCount++;
                
                const userCompletedSkills = u.completedSkills?.[course.id] || [];
                const completedCount = userCompletedSkills.length;
                
                totalProgressPercent += (completedCount / totalSkills);
                
                // Check if course is fully completed (assuming all skills needed)
                const isCompleted = course.skills.every(skill => userCompletedSkills.includes(skill.id));
                if (isCompleted) fullCompletions++;
            });

            const avg = studentCount > 0 ? (totalProgressPercent / studentCount) * 100 : 0;
            return { 
                title: course.title, 
                avgProgress: Math.round(avg), 
                completedCount: fullCompletions 
            };
        });
    }, [courses, users]);

    // Most Popular Skills
    const popularSkills = useMemo(() => {
        const skillCounts: Record<string, number> = {};
        const skillNames: Record<string, string> = {};
        const skillCourses: Record<string, string> = {};

        courses.forEach(c => c.skills.forEach(s => {
            skillNames[s.id] = s.title;
            skillCourses[s.id] = c.title;
        }));

        users.forEach(u => {
            if (u.isAdmin) return;
            const completed = u.completedSkills || {};
            // Explicitly verify type of sid to avoid 'unknown' index error
            Object.values(completed).flat().forEach((sid: any) => {
                if (typeof sid === 'string') {
                    skillCounts[sid] = (skillCounts[sid] || 0) + 1;
                }
            });
        });

        return Object.entries(skillCounts)
            .map(([id, count]) => ({ 
                id, 
                title: skillNames[id] || id, 
                courseTitle: skillCourses[id] || 'Unknown Course',
                count 
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);
    }, [courses, users]);

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard title="Total Users" value={totalUsers.toString()} change="" icon="fa-users" color="bg-blue-500" />
                <StatCard title="Total Courses" value={totalCourses.toString()} change="" icon="fa-book-open" color="bg-green-500" />
                <StatCard title="Active Users (30d)" value={activeUsers.toString()} change={`${Math.round((activeUsers/totalUsers)*100) || 0}% of total`} icon="fa-chart-line" color="bg-purple-500" />
                <StatCard title="Total Completions" value={courseStats.reduce((acc, c) => acc + c.completedCount, 0).toString()} change="Courses finished" icon="fa-trophy" color="bg-yellow-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Course Engagement Column */}
                <div className="lg:col-span-2 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                    <div className="p-5 border-b border-gray-100 flex justify-between items-center">
                        <h3 className="font-bold text-gray-800">Course Engagement</h3>
                        <button onClick={() => onNavigateToTab('courses')} className="text-sm text-purple-600 font-semibold hover:text-purple-700">View All</button>
                    </div>
                    <div className="p-5 space-y-5">
                        {courseStats.map((stat, idx) => (
                            <div key={idx} className="group">
                                <div className="flex justify-between items-center mb-1.5">
                                    <span className="font-semibold text-gray-700 text-sm">{stat.title}</span>
                                    <span className="text-xs font-bold text-gray-500">{stat.avgProgress}% avg. progress</span>
                                </div>
                                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                                    <div className="bg-blue-500 h-full rounded-full" style={{ width: `${stat.avgProgress}%` }}></div>
                                </div>
                            </div>
                        ))}
                        {courseStats.length === 0 && <p className="text-gray-400 text-sm text-center">No courses available.</p>}
                    </div>
                </div>

                {/* Popular Skills Column */}
                <div className="lg:col-span-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                     <div className="p-5 border-b border-gray-100">
                        <h3 className="font-bold text-gray-800">Most Learned Skills</h3>
                    </div>
                    <div className="p-2">
                        {popularSkills.length > 0 ? (
                            <ul className="divide-y divide-gray-50">
                                {popularSkills.map((skill) => (
                                    <li key={skill.id} className="p-3 hover:bg-gray-50 rounded-lg transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-lg bg-green-100 text-green-600 flex items-center justify-center font-bold text-xs">
                                                {skill.count}
                                            </div>
                                            <div className="min-w-0">
                                                <p className="font-bold text-gray-800 text-sm truncate">{skill.title}</p>
                                                <p className="text-xs text-gray-500 truncate">{skill.courseTitle}</p>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <div className="p-4 text-center text-gray-400 text-sm">No skills completed yet.</div>
                        )}
                    </div>
                </div>
            </div>

            <div>
                <h3 className="text-lg font-bold text-gray-800 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <QuickActionButton label="Create New Lesson" icon="fa-plus" primary onClick={onNavigateToCreator} />
                    <QuickActionButton label="Manage Courses" icon="fa-tasks" onClick={() => onNavigateToTab('courses')} />
                    <QuickActionButton label="Manage Users" icon="fa-user-cog" onClick={() => onNavigateToTab('users')} />
                </div>
            </div>
        </div>
    );
};

export default AdminOverview;
