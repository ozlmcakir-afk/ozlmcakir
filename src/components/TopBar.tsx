import { User } from 'firebase/auth';
import {
  Archive,
  BookOpen,
  CalendarDays,
  ClipboardCheck,
  Gamepad2,
  LogIn,
  LogOut,
  Wrench,
} from 'lucide-react';
import { ActiveTab } from '../types/agenda';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: {
  id: ActiveTab;
  label: string;
  mobileLabel: string;
  icon: typeof BookOpen;
  activeCls: string;
  mobileActiveText: string;
}[] = [
  {
    id: 'daily',
    label: 'Günlük Plan',
    mobileLabel: 'Günlük',
    icon: BookOpen,
    activeCls: 'bg-[#16A34A] text-white shadow-sm',
    mobileActiveText: 'text-[#16A34A]',
  },
  {
    id: 'weekly',
    label: 'Haftalık Program',
    mobileLabel: 'Program',
    icon: CalendarDays,
    activeCls: 'bg-[#2563EB] text-white shadow-sm',
    mobileActiveText: 'text-[#2563EB]',
  },
  {
    id: 'games',
    label: 'Ders Oyunları',
    mobileLabel: 'Oyunlar',
    icon: Gamepad2,
    activeCls: 'bg-[#EA580C] text-white shadow-sm',
    mobileActiveText: 'text-[#EA580C]',
  },
  {
    id: 'performance',
    label: 'Öğrenci Performansı',
    mobileLabel: 'Yoklama',
    icon: ClipboardCheck,
    activeCls: 'bg-[#9333EA] text-white shadow-sm',
    mobileActiveText: 'text-[#9333EA]',
  },
  {
    id: 'tools',
    label: 'Sınıf Araçları',
    mobileLabel: 'Araçlar',
    icon: Wrench,
    activeCls: 'bg-[#0D9488] text-white shadow-sm',
    mobileActiveText: 'text-[#0D9488]',
  },
  {
    id: 'archive',
    label: 'Geçmiş Kayıtlar',
    mobileLabel: 'Kayıtlar',
    icon: Archive,
    activeCls: 'bg-[#0284C7] text-white shadow-sm',
    mobileActiveText: 'text-[#0284C7]',
  },
];

export function TopBar({
  activeTab,
  onSelectTab,
  user,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-white/95 backdrop-blur-sm">
        <div className="h-1 w-full bg-gradient-to-r from-[#E11D48] via-[#F59E0B] via-[#16A34A] to-[#2563EB] sm:h-1.5" />
        <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-3 px-4 py-2.5 sm:gap-5 sm:px-6 sm:py-3">
          {/* Zone 1: Brand */}
          <button
            type="button"
            onClick={() => onSelectTab('daily')}
            className="min-w-0 truncate whitespace-nowrap text-left font-display text-base font-bold tracking-tight text-[#1C1B18] transition-colors hover:text-[#16A34A] focus:outline-none sm:text-xl"
          >
            3-A Öğretmen Ajandası
          </button>

          {/* Zone 2: Desktop / Tablet Navigation */}
          <nav
            aria-label="Ana gezinme"
            className="hidden min-w-0 items-center gap-1 overflow-x-auto md:flex lg:gap-1.5"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-xs font-semibold transition-colors xl:px-3 xl:text-sm ${
                    isActive
                      ? item.activeCls
                      : 'text-[#524E46] hover:bg-[#F3F0E8] hover:text-[#1C1B18]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Account Action */}
          <div className="flex shrink-0 items-center">
            {user ? (
              <div className="flex items-center gap-2.5 whitespace-nowrap">
                <span className="hidden max-w-[160px] truncate text-xs font-medium text-[#524E46] xl:inline">
                  {user.displayName || user.email}
                </span>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-1.5 text-xs font-semibold text-[#1C1B18] transition-colors hover:bg-[#F3F0E8] sm:text-sm"
                >
                  <LogOut className="h-4 w-4 shrink-0 text-[#524E46]" />
                  <span>Çıkış</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#2563EB] bg-[#EFF6FF] px-3 py-1.5 text-xs font-semibold text-[#1E40AF] transition-colors hover:bg-[#DBEAFE] sm:px-3.5 sm:text-sm"
              >
                <LogIn className="h-4 w-4 shrink-0" />
                <span>Google ile Giriş</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Fixed Bottom Tab Bar (< md) */}
      <nav
        aria-label="Mobil alt gezinme"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-6 border-t border-[#E5E0D5] bg-white/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex min-h-[56px] flex-col items-center justify-center gap-0.5 px-1 py-1.5 transition-colors ${
                isActive ? `${item.mobileActiveText} font-bold` : 'text-[#524E46] font-medium'
              }`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="max-w-full truncate text-[10px] leading-tight">
                {item.mobileLabel}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
