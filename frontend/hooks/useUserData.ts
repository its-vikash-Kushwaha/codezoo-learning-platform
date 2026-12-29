
import { useState, useEffect, useCallback } from 'react';
import { UserData } from '../types';
import { ACHIEVEMENTS } from '../constants';

const API_URL = 'http://localhost:3001/api';

const useUserData = (userId: string | undefined) => {
    const [storedData, setUserData] = useState<UserData | null>(null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [loadAttempt, setLoadAttempt] = useState(0);
    const userData = storedData?.userId === userId ? storedData : null;

    const retry = () => {
        setLoadError(null);
        setLoadAttempt(attempt => attempt + 1);
    };

    const checkAndUnlockAchievements = (currentData: UserData): UserData => {
        let changed = false;
        const newlyUnlocked = [...currentData.unlockedAchievements];
        
        ACHIEVEMENTS.forEach(ach => {
            if (!newlyUnlocked.includes(ach.id) && ach.check(currentData)) {
                newlyUnlocked.push(ach.id);
                changed = true;
            }
        });
        
        if (changed) {
            return { ...currentData, unlockedAchievements: newlyUnlocked };
        }
        return currentData;
    };
    
    // Save to Server
    const saveData = useCallback(async (data: UserData) => {
         if (!userId) return;
         const finalData = checkAndUnlockAchievements(data);
         setUserData(finalData); // Optimistic update

         try {
             await fetch(`${API_URL}/progress`, {
                 method: 'POST',
                 headers: { 'Content-Type': 'application/json' },
                 body: JSON.stringify(finalData)
             });
         } catch (e) {
             console.error("Failed to save progress", e);
         }
    }, [userId]);


    useEffect(() => {
        setLoadError(null);
        setUserData(null);
        if (!userId) return;

        const controller = new AbortController();
        async function fetchProgress() {
            try {
                const response = await fetch(`${API_URL}/progress/${userId}`, { signal: controller.signal });
                if (!response.ok) throw new Error('Progress could not be loaded');
                const data: UserData = await response.json();
                if (!controller.signal.aborted) setUserData(data);
            } catch {
                if (!controller.signal.aborted) setLoadError(userId ?? null);
            }
        }

        void fetchProgress();
        return () => controller.abort();
    }, [userId, loadAttempt]);

    const addPoints = (points: number) => {
        if (!userData) return;
        const updatedData = { ...userData, points: userData.points + points };
        saveData(updatedData);
    };

    const completeSkill = (skillId: string, courseId: string) => {
        if (!userData) return;
        const courseProgress = userData.completedSkills[courseId] || [];
        if (!courseProgress.includes(skillId)) {
            const updatedProgress = {
                ...userData.completedSkills,
                [courseId]: [...courseProgress, skillId]
            };
            const updatedData = { ...userData, completedSkills: updatedProgress, points: userData.points + 50 };
            saveData(updatedData);
        }
    };

    return {
        progress: userData ? { ...userData, addPoints, completeSkill } : null,
        hasLoadError: Boolean(userId && loadError === userId),
        retry,
    };
};

export default useUserData;
