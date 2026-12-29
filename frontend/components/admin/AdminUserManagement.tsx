
import React, { useState } from 'react';
import { Course, User, UserData } from '../../types';

type CombinedUser = User & Partial<Omit<UserData, 'userId'>>;

interface AdminUserManagementProps {
    users: CombinedUser[];
    courses: Course[];
    onDeleteUser?: (userId: string) => void;
}

const formatLastActive = (isoDateString?: string): string => {
    if (!isoDateString) return 'N/A';
    const lastLogin = new Date(isoDateString);
    const now = new Date();
    const diffMs = now.getTime() - lastLogin.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffHours < 1) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
    if (diffDays < 1) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

// User Detail Modal
const UserDetailModal: React.FC<{ user: CombinedUser, courses: Course[], onClose: () => void }> = ({ user, courses, onClose }) => {
    const totalSkillsCompleted = Object.values(user.completedSkills || {}).flat().length;
    const courseProgress = Object.entries(user.completedSkills || {})
        .filter(([, skillIds]) => skillIds.length > 0)
        .map(([courseId, skillIds]) => {
            const course = courses.find(item => item.id === courseId);
            const completedSkills = course?.skills.filter(skill => skillIds.includes(skill.id)) || [];
            return {
                id: courseId,
                title: course?.title || 'Unavailable course',
                isComplete: Boolean(course && course.skills.length > 0
                    && course.skills.every(skill => skillIds.includes(skill.id))),
                lessons: completedSkills.flatMap(skill => skill.lessons.slice(0, 1)),
                unavailableSkills: skillIds.filter(id => !completedSkills.some(skill => skill.id === id)).length,
            };
        });
    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in" onClick={onClose}>
            <div role="dialog" aria-modal="true" aria-label={"Details for " + user.username} className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto mx-4 p-0" onClick={e => e.stopPropagation()}>
                {/* Header */}
                <div className="bg-gradient-to-r from-gray-800 to-gray-900 p-6 text-white">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 bg-white/10 rounded-xl flex items-center justify-center text-2xl font-black border-2 border-white/20">
                            {user.username.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 className="text-xl font-bold">{user.firstName || ''} {user.lastName || ''}</h3>
                            <p className="text-gray-300 text-sm">@{user.username}</p>
                        </div>
                    </div>
                </div>
                {/* Body */}
                <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <DetailItem label="Email" value={user.email || 'N/A'} icon="fa-envelope" />
                        <DetailItem label="Mobile" value={user.mobile || 'N/A'} icon="fa-phone" />
                        <DetailItem label="Gender" value={user.gender || 'N/A'} icon="fa-user" />
                        <DetailItem label="Role" value={user.isAdmin ? 'Admin' : 'Student'} icon="fa-shield-alt" />
                        <DetailItem label="Level" value={String(user.level || 1)} icon="fa-layer-group" />
                        <DetailItem label="Total XP" value={String(user.points || 0)} icon="fa-bolt" />
                        <DetailItem label="Streak" value={`${user.streak || 0} days`} icon="fa-fire" />
                        <DetailItem label="Skills Done" value={String(totalSkillsCompleted)} icon="fa-check-circle" />
                    </div>

                    <section aria-label="Course and lesson completion" className="space-y-3 border-t border-gray-100 pt-4">
                        <h4 className="font-bold text-gray-800">Course and lesson completion</h4>
                        {courseProgress.length === 0 ? (
                            <p className="text-sm text-gray-500">No courses or lessons completed yet.</p>
                        ) : (
                            <ul className="space-y-3">
                                {courseProgress.map(course => (
                                    <li key={course.id} className="rounded-xl border border-gray-200 p-3">
                                        <h5 className="font-semibold text-gray-800">{course.title}</h5>
                                        <p className="mb-2 text-sm text-gray-500">
                                            {course.isComplete ? 'Course completed' : 'Course in progress'}
                                        </p>
                                        {course.lessons.length > 0 && (
                                            <>
                                                <p className="text-sm font-medium text-gray-700">Completed lessons</p>
                                                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-600">
                                                    {course.lessons.map(lesson => <li key={lesson.id}>{lesson.title}</li>)}
                                                </ul>
                                            </>
                                        )}
                                        {course.unavailableSkills > 0 && (
                                            <p className="mt-2 text-sm text-gray-500">
                                                {course.unavailableSkills} completed {course.unavailableSkills === 1 ? 'skill has' : 'skills have'} unavailable lesson details.
                                            </p>
                                        )}
                                    </li>
                                ))}
                            </ul>
                        )}
                    </section>
                    <div className="text-right pt-4 border-t border-gray-100">
                        <button onClick={onClose} className="bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold px-6 py-2 rounded-lg transition-colors">Close</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const DetailItem: React.FC<{ label: string, value: string, icon: string }> = ({ label, value, icon }) => (
    <div className="bg-gray-50 p-3 rounded-xl">
        <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider flex items-center gap-1.5 mb-1">
            <i className={`fas ${icon} text-gray-300`}></i> {label}
        </p>
        <p className="font-semibold text-gray-800 truncate">{value}</p>
    </div>
);

const AdminUserManagement: React.FC<AdminUserManagementProps> = ({ users, courses, onDeleteUser }) => {
    const [viewingUser, setViewingUser] = useState<CombinedUser | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    const filteredUsers = users.filter(u =>
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.email || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.firstName || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.lastName || '').toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleDeleteUser = (user: CombinedUser) => {
        if (user.isAdmin) {
            alert("Cannot delete admin users.");
            return;
        }
        if (window.confirm(`Are you sure you want to delete user "${user.username}"? This action cannot be undone.`)) {
            onDeleteUser?.(user.id);
        }
    };

    return (
        <div>
            {viewingUser && <UserDetailModal user={viewingUser} courses={courses} onClose={() => setViewingUser(null)} />}

            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">User Management</h3>
                <div className="flex items-center gap-3">
                    <div className="relative">
                        <i className="fas fa-search absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm"></i>
                        <input
                            type="text"
                            placeholder="Search users..."
                            value={searchQuery}
                            onChange={e => setSearchQuery(e.target.value)}
                            className="pl-9 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-gray-400 w-48"
                        />
                    </div>
                </div>
            </div>
            <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-3 font-semibold">Name</th>
                            <th className="p-3 font-semibold">Email</th>
                            <th className="p-3 font-semibold">Role</th>
                            <th className="p-3 font-semibold">Level</th>
                            <th className="p-3 font-semibold">XP</th>
                            <th className="p-3 font-semibold">Last Active</th>
                            <th className="p-3 font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {filteredUsers.map(user => (
                            <tr key={user.id} className="hover:bg-gray-50">
                                <td className="p-3 font-medium text-gray-800">
                                    <div className="flex items-center gap-2">
                                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 font-bold text-xs">
                                            {user.username.charAt(0).toUpperCase()}
                                        </div>
                                        <div>
                                            <p className="font-medium text-gray-800">{user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.username}</p>
                                            <p className="text-xs text-gray-400">@{user.username}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-3 text-gray-600">{user.email || 'N/A'}</td>
                                <td className="p-3">
                                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${user.isAdmin ? 'bg-gray-800 text-white' : 'bg-gray-100 text-gray-800'}`}>
                                        {user.isAdmin ? 'admin' : 'student'}
                                    </span>
                                </td>
                                <td className="p-3 text-gray-600">{user.level || 1}</td>
                                <td className="p-3 text-gray-600">{user.points || 0}</td>
                                <td className="p-3 text-gray-600">{formatLastActive(user.lastLogin)}</td>
                                <td className="p-3">
                                    <div className="flex items-center gap-3 text-gray-500">
                                        <button onClick={() => setViewingUser(user)} className="hover:text-blue-600 transition-colors" title="View Details"><i className="fas fa-eye"></i></button>
                                        {!user.isAdmin && (
                                            <button onClick={() => handleDeleteUser(user)} className="hover:text-red-600 transition-colors" title="Delete User"><i className="fas fa-trash"></i></button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {filteredUsers.length === 0 && (
                            <tr>
                                <td colSpan={7} className="text-center p-8 text-gray-400">
                                    {searchQuery ? 'No users match your search.' : 'No users found.'}
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default AdminUserManagement;