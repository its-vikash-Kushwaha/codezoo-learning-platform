
import React, { useState, useEffect } from 'react';
import useAuth from './hooks/useAuth';
import LoginView from './components/LoginView';
import CompleteProfileView from './components/CompleteProfileView';
import SkillTreeView from './components/CourseView';
import LessonView from './components/LessonView';
import Header from './components/Header';
import LeaderboardView from './components/LeaderboardView';
import ProfileView from './components/ProfileView';
import AdminView from './components/AdminView';
import DashboardView from './components/DashboardView';
import PracticeView from './components/PracticeView';
import GamesView from './components/GamesView';
import BottomNav from './components/BottomNav';
import VisualCodingView from './components/VisualCodingView';
import { Skill, Course } from './types';
import useUserData from './hooks/useUserData';
import useCourses from './hooks/useCourses';
import { RatMascot } from './constants';

const App: React.FC = () => {
  const { users, currentUser, pendingGoogleUser, login, loginWithGoogle, completeGoogleProfile, register, logout } = useAuth();
  const [activeView, setActiveView] = useState('learn');
  const [activeSkill, setActiveSkill] = useState<Skill | null>(null);
  const [activeCourse, setActiveCourse] = useState<Course | null>(null);
  const [viewingCourse, setViewingCourse] = useState<Course | null>(null);

  // Dark Mode State
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('theme');
      if (storedTheme) {
        return storedTheme === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  // Sound Effect State
  const [soundEnabled, setSoundEnabled] = useState(() => {
    if (typeof window !== 'undefined') {
      const storedSound = localStorage.getItem('soundEnabled');
      return storedSound !== 'false'; // Default to true
    }
    return true;
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const toggleDarkMode = () => setDarkMode(!darkMode);

  const toggleSound = () => {
    const newState = !soundEnabled;
    setSoundEnabled(newState);
    localStorage.setItem('soundEnabled', String(newState));
  };

  const { progress: userData, hasLoadError, retry } = useUserData(currentUser?.isAdmin ? undefined : currentUser?.id);
  const { courses, addCourse, updateCourse, deleteCourse, importLocalCourses, localCourseCount, courseLoadError } = useCourses();

  const handleStartLesson = (skill: Skill, course: Course) => {
    setActiveSkill(skill);
    setActiveCourse(course);
  };

  const handleViewCourse = (course: Course) => {
    setViewingCourse(course);
  }

  const handleBackToDashboard = () => {
    setViewingCourse(null);
    setActiveView('learn');
  }

  const handleLessonComplete = () => {
    if (activeSkill && activeCourse && userData) {
      userData.completeSkill(activeSkill.id, activeCourse.id);
      setActiveSkill(null);
      setActiveCourse(null);
    }
  };

  const handleExitLesson = () => {
    setActiveSkill(null);
    setActiveCourse(null);
  };

  const handleNavigate = (view: string) => {
    setViewingCourse(null);
    setActiveSkill(null);
    setActiveCourse(null);
    setActiveView(view);
  }

  // 1. Brand-new Google user needs to pick a username & password first
  if (pendingGoogleUser) {
    return (
      <CompleteProfileView
        pendingUser={pendingGoogleUser}
        onComplete={completeGoogleProfile}
        onCancel={() => window.location.reload()}
      />
    );
  }

  // 2. Not logged in at all — show the login page
  if (!currentUser) {
    return <LoginView onLogin={login} onRegister={register} onGoogleLogin={loginWithGoogle} />;
  }

  // --- Role-based Rendering ---
  // If the user is an admin, render the dedicated AdminView and nothing else.
  if (currentUser.isAdmin) {
    return (
      <AdminView
        user={currentUser}
        onLogout={logout}
        courses={courses}
        onAddCourse={addCourse}
        onUpdateCourse={updateCourse}
        onDeleteCourse={deleteCourse}
        onImportLocalCourses={importLocalCourses}
        localCourseCount={localCourseCount}
        courseLoadError={courseLoadError}
        users={users}
      />
    );
  }

  if (!userData) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-5 dark:bg-slate-900">
        <section className="cz-card w-full max-w-sm p-8 text-center" aria-live="polite">
          <RatMascot className="mx-auto mb-4 h-20 w-20" emotion={hasLoadError ? 'neutral' : 'happy'} />
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            {hasLoadError ? 'We couldn’t load your progress' : 'Loading your progress…'}
          </h1>
          {hasLoadError && <button className="cz-primary mt-5" onClick={retry}>Try again</button>}
          <button className="mx-auto mt-4 block text-sm font-semibold text-slate-600 dark:text-slate-300" onClick={logout}>Log out</button>
        </section>
      </main>
    );
  }

  // --- Regular User View Rendering ---
  const renderActiveView = () => {
    if (activeSkill && activeCourse) {
      return (
        <LessonView
          skill={activeSkill}
          course={activeCourse}
          onLessonComplete={handleLessonComplete}
          onExit={handleExitLesson}
          addPoints={userData.addPoints}
          soundEnabled={soundEnabled}
        />
      );
    }

    if (viewingCourse) {
      return (
        <SkillTreeView
          course={viewingCourse}
          onStartLesson={handleStartLesson}
          userData={userData}
          onBack={handleBackToDashboard}
          soundEnabled={soundEnabled}
        />
      )
    }

    switch (activeView) {
      case 'learn':
        return (
          <DashboardView
            user={currentUser}
            userData={userData}
            courses={courses}
            onViewCourse={handleViewCourse}
            onStartLesson={handleStartLesson}
            onNavigate={handleNavigate}
          />
        );
      case 'games':
        return <GamesView />;
      case 'practice':
        return <PracticeView onOpenVisualCoding={() => handleNavigate('visual')} />;
      case 'visual':
        return <VisualCodingView onBack={handleBackToDashboard} />;
      case 'leaderboard':
        return <LeaderboardView currentUser={currentUser} />;
      case 'profile':
        return <ProfileView userData={userData} />;
      default:
        return <DashboardView user={currentUser} userData={userData} courses={courses} onViewCourse={handleViewCourse} onStartLesson={handleStartLesson} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-slate-900 text-gray-800 dark:text-gray-100 font-sans transition-colors duration-300">
      <Header
        user={currentUser}
        onLogout={logout}
        onNavigate={handleNavigate}
        activeView={activeView}
        darkMode={darkMode}
        toggleDarkMode={toggleDarkMode}
        soundEnabled={soundEnabled}
        toggleSound={toggleSound}
      />
      <main className={`w-full flex-grow mt-20 ${activeView === 'practice' || activeView === 'visual' || activeView === 'games'
        ? 'p-0'
        : 'max-w-6xl mx-auto p-4 md:p-8 cz-main-space'
        }`}>
        {courseLoadError && <p role="status" className="mb-4 text-sm">{courseLoadError}</p>}
        {renderActiveView()}
      </main>
      {!activeSkill && <BottomNav activeView={activeView === 'visual' ? 'practice' : activeView} onNavigate={handleNavigate} />}
    </div>
  );
};

export default App;
