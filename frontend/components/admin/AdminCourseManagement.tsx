import React from 'react';
import { Course } from '../../types';

interface AdminCourseManagementProps {
    courses: Course[];
    onNavigateToCreator: () => void;
    onEditCourse: (course: Course) => void;
    onDeleteCourse: (courseId: string) => void;
    onViewCourse: (course: Course) => void;
}

const AdminCourseManagement: React.FC<AdminCourseManagementProps> = ({ courses, onNavigateToCreator, onEditCourse, onDeleteCourse, onViewCourse }) => {
    
    const handleDelete = (courseId: string, courseTitle: string) => {
        if (window.confirm(`Are you sure you want to delete the course "${courseTitle}"? This action cannot be undone.`)) {
            onDeleteCourse(courseId);
        }
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold text-gray-800">Course Management</h3>
                <button onClick={onNavigateToCreator} className="bg-gray-800 text-white font-bold py-2 px-4 rounded-lg hover:bg-gray-900 transition-colors flex items-center gap-2 text-sm">
                    <i className="fas fa-plus"></i> Create Course
                </button>
            </div>
            <div className="bg-white rounded-lg overflow-hidden border border-gray-200">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-500 uppercase tracking-wider">
                        <tr>
                            <th className="p-3 font-semibold">Course Title</th>
                            <th className="p-3 font-semibold">Skills</th>
                            <th className="p-3 font-semibold">Lessons</th>
                            <th className="p-3 font-semibold">Status</th>
                            <th className="p-3 font-semibold">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {courses.map(course => (
                            <CourseRow 
                                key={course.id} 
                                course={course}
                                onView={onViewCourse}
                                onEdit={onEditCourse}
                                onDelete={handleDelete}
                            />
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const CourseRow: React.FC<{course: Course, onView: (c: Course) => void, onEdit: (c: Course) => void, onDelete: (id: string, title: string) => void}> = 
({ course, onView, onEdit, onDelete }) => {
    const isCustom = course.id.startsWith('custom-');
    const totalLessons = course.skills.reduce((sum, skill) => sum + skill.lessons.length, 0);

    return (
        <tr className="hover:bg-gray-50">
            <td className="p-3 font-medium text-gray-800">{course.title}</td>
            <td className="p-3 text-gray-600">{course.skills.length}</td>
            <td className="p-3 text-gray-600">{totalLessons}</td>
            <td className="p-3">
                <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                    Published
                </span>
            </td>
            <td className="p-3">
                <div className="flex items-center gap-3 text-gray-500">
                    <button onClick={() => onView(course)} className="hover:text-blue-600"><i className="fas fa-eye"></i></button>
                    {isCustom ? (
                        <>
                            <button onClick={() => onEdit(course)} className="hover:text-green-600"><i className="fas fa-pencil-alt"></i></button>
                            <button onClick={() => onDelete(course.id, course.title)} className="hover:text-red-600"><i className="fas fa-trash"></i></button>
                        </>
                    ) : (
                         <div className="w-12"></div> // Placeholder for alignment
                    )}
                </div>
            </td>
        </tr>
    );
};

export default AdminCourseManagement;