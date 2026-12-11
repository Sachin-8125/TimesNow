import { useTheme } from '../context/ThemeContext';
import { MoonIcon, SunIcon } from './dashboard/DashboardIcons';

export function ThemeToggle({ className = '' }) {
  const { isLight, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-pressed={isLight}
      aria-label={
        isLight
          ? 'Switch to Night Edition dark theme'
          : 'Switch to Morning Light theme'
      }
      title={
        isLight
          ? 'Switch to Night Edition (Dark)'
          : 'Switch to Morning Broadsheet (Light)'
      }
      className={`min-h-[38px] sm:min-h-[40px] inline-flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 border border-hairline-strong bg-carbon hover:bg-graphite hover:border-cyan/60 font-label text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] sm:tracking-[0.12em] text-ivory whitespace-nowrap transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan ${className}`}
    >
      {isLight ? (
        <MoonIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-cyan" />
      ) : (
        <SunIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber" />
      )}
      <span className="hidden sm:inline">{isLight ? 'Night' : 'Light'}</span>
    </button>
  );
}
