// Fix: Import React to resolve 'React' namespace error.
import React from 'react';

export type QuestionType = 'multiple-choice' | 'true-false' | 'fill-in-the-blank';

export interface Question {
  id?: string;
  type: QuestionType;
  question: string;
  options: string[]; // For fill-in-the-blank, this might be empty
  correctAnswer: string;
  explanation?: string;
}

export interface Lesson {
  id: string;
  title: string;
  questions?: Question[];
}

export interface Skill {
  id: string;
  title: string;
  description: string;
  lessons: Lesson[];
  isMilestone?: boolean;
  // The following are now optional for admin-created courses
  icon?: React.ComponentType<{ className?: string }>;
  color?: string;
  glowColor?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  icon: string; // Font Awesome class string
  age: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  lessonsCount: number;
  duration: string;
  color: string; // e.g., 'blue', 'purple'
  skills: Skill[];
}

export type SkillStatus = 'locked' | 'active' | 'completed';

// New types for Auth, Achievements, and User Data
export interface User {
    id: string;
    username: string;
    isAdmin: boolean;
    createdAt: number;
    // Extended Profile Details
    firstName?: string;
    lastName?: string;
    email?: string;
    mobile?: string;
    gender?: string;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string; // Font Awesome icon class
    check: (userData: UserData) => boolean;
}

export interface UserData {
    userId: string;
    points: number; // Also used as XP
    level: number;
    xpToNextLevel: number;
    badges: number;
    rank: number;
    completedSkills: { [courseId: string]: string[] };
    unlockedAchievements: string[];
    // For streak, we can store last login date
    lastLogin: string; // ISO date string
    streak: number;
}