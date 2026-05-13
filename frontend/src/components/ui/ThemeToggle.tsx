import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-md hover:bg-surface-3 transition-colors text-text-muted hover:text-white"
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
    >
      {theme === 'dark' ? (
        <Sun className="w-5 h-5 animate-in fade-in spin-in-90 duration-300" />
      ) : (
        <Moon className="w-5 h-5 animate-in fade-in spin-in-90 duration-300" />
      )}
    </button>
  );
};

export default ThemeToggle;
