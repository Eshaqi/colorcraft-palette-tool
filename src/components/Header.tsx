import { Download, Moon, Sun } from 'lucide-react';
import type { Theme } from '../types/color';
import { ReactNode } from 'react';

interface Props {
  theme: Theme;
  onThemeChange: (t: Theme) => void;
  canInstall: boolean;
  onInstall: () => void;
  children?: ReactNode;
}

export function Header({
  theme,
  onThemeChange,
  canInstall,
  onInstall,
  children,
}: Props) {
  return (
    <header className="flex min-w-0 flex-wrap items-center justify-between gap-y-3 py-3 md:h-19 md:flex-nowrap md:py-0">
      <div className="flex min-w-0 items-center gap-3 font-display text-[22px] font-bold tracking-tight">
        <div
          aria-hidden
          className="grid size-8.5 shrink-0 grid-cols-3 overflow-hidden rounded-[10px]"
        >
          <i style={{ background: '#5B3DF5' }} />
          <i style={{ background: '#F2B51D' }} />
          <i style={{ background: '#14B8A6' }} />
        </div>
        <span className="truncate">ColorCraft</span>
      </div>

      <div className="flex shrink-0 items-center gap-2.5 md:order-3">
        {canInstall && (
          <button
            onClick={onInstall}
            className="hidden h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 font-medium transition-colors hover:bg-soft md:flex"
          >
            <Download size={18} /> Install app
          </button>
        )}
        <div
          role="group"
          aria-label="Theme"
          className="flex rounded-full bg-soft p-1"
        >
          {(['light', 'dark'] as const).map((t) => (
            <button
              key={t}
              onClick={() => onThemeChange(t)}
              aria-pressed={theme === t}
              aria-label={`${t === 'light' ? 'Light' : 'Dark'} theme`}
              className={`grid h-7.5 w-9 place-items-center rounded-full transition-colors ${
                theme === t
                  ? 'bg-surface text-ink shadow-sm'
                  : 'text-muted hover:text-ink'
              }`}
            >
              {t === 'light' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          ))}
        </div>
      </div>

      {children && (
        <div className="order-last w-full min-w-0 md:order-2 md:w-auto">
          {children}
        </div>
      )}
    </header>
  );
}

export default Header;
