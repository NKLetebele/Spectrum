import { useMemo } from 'react';
import type { Gradient } from '@/lib/gradient-utils';

interface HeaderProps {
  gradients: Gradient[];
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const Header = ({ gradients, searchQuery, onSearchChange }: HeaderProps) => {
  const randomGradient = useMemo(() => {
    if (gradients.length === 0) return 'linear-gradient(90deg, #ff6a00, #ee0979)';
    const idx = Math.floor(Math.random() * gradients.length);
    return gradients[idx].css;
  }, [gradients]);

  return (
    <header className="glass">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center w-full">
          {/* Left: logo + title */}
          <div className="flex items-center gap-3">
            <div className="flex flex-col">
              <h1 className="text-2xl md:text-3xl font-bold text-black tracking-tight">
                SPECTRUM
              </h1>
              <div
                className="w-20 h-2 rounded-sm moving-gradient"
                style={{ background: randomGradient }}
                aria-hidden
              />
            </div>
          </div>

          {/* Center: search bar */}
          <div className="flex-1 flex justify-center">
            <div className="w-full max-w-lg">
              <input
                type="text"
                placeholder="Search gradients by name..."
                value={searchQuery}
                onChange={e => onSearchChange(e.target.value)}
                className="w-full rounded-full px-5 py-2.5 text-sm bg-card border border-border shadow-[inset_0_1px_3px_rgba(0,0,0,0.06)] focus:outline-none focus:ring-2 focus:ring-ring/20 transition-all duration-300 placeholder:text-muted-foreground/60"
              />
            </div>
          </div>

          {/* Right: info or empty placeholder to balance layout */}
          <div className="w-40 text-right text-sm text-muted-foreground hidden md:block">
            Showing {gradients.length} curated gradients
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
