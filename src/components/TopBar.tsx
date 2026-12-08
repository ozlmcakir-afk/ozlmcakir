import { User } from 'firebase/auth';
import { BookOpen, CalendarDays, ClipboardCheck, Gamepad2, LogIn, LogOut, Wrench } from 'lucide-react';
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
  icon: typeof BookOpen;
  activeCls: string;
}[] = [
  {
    id: 'daily',
    label: 'Günlük Plan',
    icon: BookOpen,
    activeCls: 'bg-[#16A34A] text-white shadow-sm',
  },
  {
    id: 'weekly',
    label: 'Haftalık Program',
    icon: CalendarDays,
    activeCls: 'bg-[#2563EB] text-white shadow-sm',
  },
  {
    id: 'games',
    label: 'Ders Oyunları',
    icon: Gamepad2,
    activeCls: 'bg-[#EA580C] text-white shadow-sm',
  },
  {
    id: 'performance',
    label: 'Öğrenci Performansı',
    icon: ClipboardCheck,
    activeCls: 'bg-[#9333EA] text-white shadow-sm',
  },
  {
    id: 'tools',
    label: 'Sınıf Araçları',
    icon: Wrench,
    activeCls: 'bg-[#0D9488] text-white shadow-sm',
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
    <header className="sticky top-0 z-30 border-b border-[#E5E0D5] bg-white/95 backdrop-blur-sm">
      <div className="h-1.5 w-full bg-gradient-to-r from-[#E11D48] via-[#F59E0B] via-[#16A34A] to-[#2563EB]" />
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('daily')}
          className="shrink-0 whitespace-nowrap text-left font-display text-lg font-bold tracking-tight text-[#1C1B18] transition-colors hover:text-[#16A34A] focus:outline-none sm:text-xl"
        >
          3-A Öğretmen Ajandası
        </button>

        {/* Zone 2: Navigation */}
        <nav
          aria-label="Ana gezinme"
          className="flex min-w-0 items-center gap-1 overflow-x-auto sm:gap-2"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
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
            <div className="flex items-center gap-3 whitespace-nowrap">
              <span className="hidden text-sm font-medium text-[#524E46] lg:inline">
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E5E0D5] bg-[#FAF8F3] px-3 py-1.5 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#F3F0E8]"
              >
                <LogOut className="h-4 w-4 text-[#524E46]" />
                <span>Çıkış Yap</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#2563EB] bg-[#EFF6FF] px-3.5 py-1.5 text-sm font-semibold text-[#1E40AF] transition-colors hover:bg-[#DBEAFE]"
            >
              <LogIn className="h-4 w-4 shrink-0" />
              <span>Google ile Giriş</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
