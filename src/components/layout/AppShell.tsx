import type { ReactNode } from 'react';
import { BookOpen, Camera, FileText, Home, User } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type { NavSection } from '../../types/ayurveda';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  strings: AppStrings;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  strings,
  children,
}: AppShellProps) {
  const navItems: Array<{
    id: NavSection;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: strings.nav.home, Icon: Home },
    { id: 'scan', label: strings.nav.scan, Icon: Camera },
    { id: 'results', label: strings.nav.results, Icon: FileText },
    { id: 'learn', label: strings.nav.learn, Icon: BookOpen },
    { id: 'profile', label: strings.nav.profile, Icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F6F1] text-[#1C261F]">
      {/* Mobile compact header (<= 52px) */}
      <header className="md:hidden sticky top-0 z-30 h-13 bg-[#F8F6F1]/95 backdrop-blur-md border-b border-[#E2DFD5] px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-semibold tracking-tight text-[#1C261F] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#265338]"
        >
          {strings.brandName}
        </button>
        <span className="text-xs font-medium text-[#526056] truncate max-w-[160px]">
          {navItems.find((item) => item.id === activeSection)?.label}
        </span>
      </header>

      {/* Desktop 3-zone top bar */}
      <header className="hidden md:block sticky top-0 z-30 bg-[#F8F6F1]/95 backdrop-blur-md border-b border-[#E2DFD5]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl font-semibold tracking-tight text-[#1C261F] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#265338]"
          >
            {strings.brandName}
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-7">
            {navItems.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#265338] ${
                    isActive
                      ? 'text-[#265338] border-[#265338]'
                      : 'text-[#526056] border-transparent hover:text-[#1C261F] hover:border-[#C9D3C9]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('scan')}
              className="px-4 py-2 text-sm font-medium text-white bg-[#265338] hover:bg-[#1D402B] rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#265338]"
            >
              {strings.home.primaryCta}
            </button>
          </div>
        </div>
      </header>

      {/* Main scrollable content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile bottom tab navigation (<= 64px) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F8F6F1]/95 backdrop-blur-md border-t border-[#E2DFD5] pb-safe"
      >
        <div className="grid grid-cols-5 h-15 items-center">
          {navItems.map(({ id, label, Icon }) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#265338] ${
                  isActive ? 'text-[#265338]' : 'text-[#5B685F]'
                }`}
              >
                <Icon className="w-5 h-5" strokeWidth={isActive ? 2.25 : 1.75} />
                <span className={`text-[11px] leading-tight whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
