import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label="Toggle Bright / Dark mode"
      title={theme === 'light' ? 'Switch to dark mode' : 'Switch to bright mode'}
      className="flex items-center justify-center gap-1.5 p-2 2xl:px-3 2xl:py-1.5 text-xs font-semibold rounded-xl border border-[var(--border-primary)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-[var(--accent)] transition-colors shadow-2xs cursor-pointer shrink-0"
    >
      {theme === 'light' ? (
        <>
          <Moon className="w-3.5 h-3.5 text-[var(--text-primary)]" />
          <span className="hidden 2xl:inline">Dark</span>
        </>
      ) : (
        <>
          <Sun className="w-3.5 h-3.5 text-[var(--text-primary)]" />
          <span className="hidden 2xl:inline">Light</span>
        </>
      )}
    </button>
  );
};

