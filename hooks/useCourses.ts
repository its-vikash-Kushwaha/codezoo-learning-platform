import { useEffect, useState } from 'react';
import { Course } from '../types';
import { INITIAL_COURSES } from '../constants';

const COURSES_URL = 'http://localhost:3001/api/courses';
const LOCAL_COURSES_KEY = 'custom_courses';

const readLocalCourses = (): Course[] => {
    try {
        const courses = JSON.parse(localStorage.getItem(LOCAL_COURSES_KEY) || '[]');
        return Array.isArray(courses) ? courses : [];
    } catch {
        return [];
    }
};

async function requestCourses(path = '', options: RequestInit = {}) {
    const response = await fetch(COURSES_URL + path, { credentials: 'include', ...options });
    if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.message || 'Could not reach the course catalog.');
    }
    if (response.status !== 204) return response.json();
}

const useCourses = () => {
    const [customCourses, setCustomCourses] = useState<Course[]>([]);
    const [localCourseCount, setLocalCourseCount] = useState(() => readLocalCourses().length);
    const [courseLoadError, setCourseLoadError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        requestCourses('', { signal: controller.signal })
            .then((courses: Course[]) => {
                // A course saved while the initial request was in flight takes precedence.
                setCustomCourses(current => [...courses.filter(course => !current.some(saved => saved.id === course.id)), ...current]);
            })
            .catch(() => {
                if (!controller.signal.aborted) setCourseLoadError('Shared courses could not be loaded. Refresh to retry.');
            });
        return () => controller.abort();
    }, []);

    const saveCourse = async (course: Course, method: 'POST' | 'PUT') => {
        const saved: Course = await requestCourses(method === 'POST' ? '' : '/' + encodeURIComponent(course.id), {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(course),
        });

        setCustomCourses(current => {
            if (current.some(item => item.id === saved.id)) return current.map(item => item.id === saved.id ? saved : item);
            return [...current, saved];
        });
    };

    const importLocalCourses = async () => {
        for (const course of readLocalCourses()) {
            await saveCourse(course, 'POST');
            const remaining = readLocalCourses().filter(item => item.id !== course.id);
            localStorage.setItem(LOCAL_COURSES_KEY, JSON.stringify(remaining));
            setLocalCourseCount(remaining.length);
        }
    };

    const deleteCourse = async (courseId: string) => {
        await requestCourses('/' + encodeURIComponent(courseId), { method: 'DELETE' });
        setCustomCourses(current => current.filter(item => item.id !== courseId));
    };

    return {
        courses: [...INITIAL_COURSES, ...customCourses],
        addCourse: (course: Course) => saveCourse(course, 'POST'),
        updateCourse: (course: Course) => saveCourse(course, 'PUT'),
        deleteCourse,
        importLocalCourses,
        localCourseCount,
        courseLoadError,
    };
};

export default useCourses;
