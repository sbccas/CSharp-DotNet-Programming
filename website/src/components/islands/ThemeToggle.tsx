import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { gated } from '../../lib/hydration';

export const THEME_KEY = 'csdn-lab:theme';
type Theme = 'light' | 'dark';

function ThemeToggle() {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
  }, []);

  const next: Theme = theme === 'dark' ? 'light' : 'dark';
  const toggle = () => {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      /* storage unavailable: theme still applies for this page */
    }
    setTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="inline-flex size-10 items-center justify-center rounded-chip border border-line text-ink hover:bg-surface-2"
      aria-label={theme ? `Switch to ${next} theme` : 'Toggle colour theme'}
      title={theme ? `Switch to ${next} theme` : 'Toggle colour theme'}
      data-theme-toggle
    >
      {theme === 'dark' ? <Sun aria-hidden="true" className="size-5" /> : <Moon aria-hidden="true" className="size-5" />}
    </button>
  );
}

export default gated(ThemeToggle);
