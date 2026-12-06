import type { ReactNode } from 'react';
import { BookOpen, Camera, FileText, Flag, Home, LogIn, LogOut, User } from 'lucide-react';
import type { AppStrings } from '../../i18n/translations';
import type { NavSection } from '../../types/ayurveda';

interface AppShellProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
  strings: AppStrings;
  isGuest?: boolean;
  hideNavForOnboarding?: boolean;
  onSignInClick?: () => void;
  onSignOutClick?: () => void;
  children: ReactNode;
}

export function AppShell({
  activeSection,
  onNavigate,
  strings,
  isGuest = false,
  hideNavForOnboarding = false,
  onSignInClick,
  onSignOutClick,
  children,
}: AppShellProps) {
  const fullNavItems: Array<{
    id: NavSection;
    label: string;
    Icon: typeof Home;
  }> = [
    { id: 'home', label: strings.nav.home, Icon: Home },
    { id: 'scan', label: strings.nav.scan, Icon: Camera },
    { id: 'results', label: strings.nav.results, Icon: FileText },
    { id: 'learn', label: strings.nav.learn, Icon: BookOpen },
    { id: 'profile', label: strings.nav.profile, Icon: User },
    { id: 'report_issue', label: strings.nav.reportIssue, Icon: Flag },
  ];

  // Guests cannot access private Profile saving, but can access Landing (home), Samples (scan), Results, Learn, Report Issue
  const navItems = isGuest
    ? fullNavItems.filter((item) => item.id !== 'profile')
    : fullNavItems;

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-[#FFFFFF] via-[#FDF2F8] to-[#F7DFEC] text-[#1F1219]">
      {/* Mobile compact header */}
      <header className="md:hidden sticky top-0 z-30 h-13 bg-gradient-to-r from-white/95 via-[#FFF6FA]/95 to-[#FCEBF4]/95 backdrop-blur-md border-b border-[#EBC7DB] px-4 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-lg font-semibold tracking-tight bg-gradient-to-r from-[#5A0736] via-[#830E50] to-[#A21464] bg-clip-text text-transparent whitespace-nowrap shrink-0 transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A21464]"
        >
          {strings.brandName}
        </button>
        {isGuest && onSignInClick ? (
          <button
            type="button"
            onClick={onSignInClick}
            className="min-h-[34px] px-3 py-1 bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{strings.landing.signInCta}</span>
          </button>
        ) : (
          <span className="text-xs font-medium text-[#634B59] truncate max-w-[160px]">
            {navItems.find((item) => item.id === activeSection)?.label}
          </span>
        )}
      </header>

      {/* Desktop 3-zone top bar */}
      <header className="hidden md:block sticky top-0 z-30 bg-gradient-to-r from-white/95 via-[#FFF6FA]/95 to-[#FCEBF4]/95 backdrop-blur-md border-b border-[#EBC7DB]">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-xl font-semibold tracking-tight bg-gradient-to-r from-[#5A0736] via-[#830E50] to-[#A21464] bg-clip-text text-transparent whitespace-nowrap shrink-0 cursor-pointer transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A21464]"
          >
            {strings.brandName}
          </button>

          {!hideNavForOnboarding && (
            <nav aria-label="Primary navigation" className="flex items-center gap-4 lg:gap-6">
              {navItems.map((item) => {
                const isActive = activeSection === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onNavigate(item.id)}
                    className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-all duration-200 border-b-2 cursor-pointer hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A21464] ${
                      isActive
                        ? 'text-[#830E50] border-[#830E50]'
                        : 'text-[#634B59] border-transparent hover:text-[#5A0736] hover:border-[#D89EC0]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </nav>
          )}

          <div className="flex items-center gap-2.5 shrink-0">
            {isGuest && onSignInClick ? (
              <button
                type="button"
                onClick={onSignInClick}
                className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] rounded-xl shadow-sm shadow-[#830E50]/20 inline-flex items-center gap-2 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{strings.landing.signInCta}</span>
              </button>
            ) : !hideNavForOnboarding ? (
              <>
                <button
                  type="button"
                  onClick={() => onNavigate('scan')}
                  className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-[#6D0B42] via-[#830E50] to-[#A21464] hover:from-[#570834] hover:via-[#6D0B42] hover:to-[#8C1056] rounded-xl shadow-sm shadow-[#830E50]/20 transition-all duration-200 hover:scale-[1.03] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A21464]"
                >
                  {strings.home.primaryCta}
                </button>
                {onSignOutClick && (
                  <button
                    type="button"
                    onClick={onSignOutClick}
                    aria-label={strings.profile.signOutBtn}
                    title={strings.profile.signOutBtn}
                    className="p-2 text-[#634B59] hover:text-[#881337] bg-white hover:bg-[#FFF1F2] border border-[#EBC7DB] rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                )}
              </>
            ) : null}
          </div>
        </div>
      </header>

      {/* Main scrollable content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-5 md:pt-8 pb-24 md:pb-12">
        {children}
      </main>

      {/* Mobile bottom tab navigation */}
      {!hideNavForOnboarding && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-gradient-to-r from-white/95 via-[#FFF6FA]/95 to-[#FCEBF4]/95 backdrop-blur-md border-t border-[#EBC7DB] pb-safe"
        >
          <div className={`grid ${isGuest ? 'grid-cols-5' : 'grid-cols-6'} h-15 items-center`}>
            {navItems.map(({ id, label, Icon }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onNavigate(id)}
                  className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 transition-all duration-200 hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#A21464] ${
                    isActive ? 'text-[#830E50]' : 'text-[#634B59]'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
                  <span
                    className={`text-[10px] sm:text-[11px] leading-[1.15] text-center px-0.5 ${
                      isActive ? 'font-semibold' : 'font-medium'
                    }`}
                  >
                    {label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
