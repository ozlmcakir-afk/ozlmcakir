import { User } from 'firebase/auth';
import { BookOpen, CalendarDays, ClipboardCheck, Gamepad2, LogIn, LogOut } from 'lucide-react';
import { ActiveTab } from '../types/agenda';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof BookOpen }[] = [
  { id: 'daily', label: 'Günlük Plan', icon: BookOpen },
  { id: 'weekly', label: 'Haftalık Program', icon: CalendarDays },
  { id: 'games', label: 'Ders Oyunları', icon: Gamepad2 },
  { id: 'performance', label: 'Öğrenci Performansı', icon: ClipboardCheck },
];

export function TopBar({
  activeTab,
  onSelectTab,
  user,
  onSignIn,
  onSignOut,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#E4E2DA] bg-[#FFFFFF]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('daily')}
          className="shrink-0 whitespace-nowrap text-left font-display text-lg font-semibold tracking-tight text-[#1C1B18] hover:text-[#166534] focus:outline-none sm:text-xl"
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
                className={`flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#166534] text-white'
                    : 'text-[#5C5850] hover:bg-[#F3F1EB] hover:text-[#1C1B18]'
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
              <span className="hidden text-sm font-medium text-[#5C5850] lg:inline">
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#E4E2DA] bg-[#FAF9F6] px-3 py-1.5 text-sm font-medium text-[#1C1B18] transition-colors hover:bg-[#F3F1EB]"
              >
                <LogOut className="h-4 w-4 text-[#5C5850]" />
                <span>Çıkış Yap</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onSignIn}
              className="flex items-center gap-2 whitespace-nowrap rounded-lg border border-[#166534] bg-[#FFFFFF] px-3.5 py-1.5 text-sm font-medium text-[#166534] transition-colors hover:bg-[#F0FDF4]"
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
