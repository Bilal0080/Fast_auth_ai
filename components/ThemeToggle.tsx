import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="fixed bottom-6 right-6 p-3 rounded-full bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 shadow-lg border border-slate-200 dark:border-slate-700 hover:scale-110 active:scale-95 transition-all duration-200 z-50 group"
      aria-label="Toggle Dark Mode"
    >
      {theme === 'light' ? (
        <Moon size={20} className="group-hover:text-fastapi transition-colors" />
      ) : (
        <Sun size={20} className="group-hover:text-yellow-400 transition-colors" />
      )}
    </button>
  );
};

export default ThemeToggle;